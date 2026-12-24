// Billo the cat: her rules. State lives in cat/state.json; this file changes it, writes the bot's replies and hands
// the current picture of her life to billo.js (her part of the page) and sticker.js.
const fs = require('fs');
const path = require('path');
const { ROOT, ASSETS } = require('./paper');
const X = require('./scene/extras');
const renderBillo = require('./billo');
const { renderSticker } = require('./sticker');
const { avatarSvg } = require('./avatar');

const { OWNER } = renderBillo;
const REPO = process.env.GITHUB_REPOSITORY || 'Zidarc/Zidarc';
const PROFILE = REPO.split('/')[0];
const RAW = `https://raw.githubusercontent.com/${REPO}/main`;
const STATE = path.join(ROOT, 'cat', 'state.json');
const AVATARS = path.join(ROOT, 'cat', 'avatars');
const GOAL = 10; // visits in one (Pakistan) day for a party
const RATE = { n: 5, mins: 10 }; // spam limit: counted visits per person per window
const ACTIONS = {
  feed: { fullness: 30, happiness: 5, emoji: '🐟', past: 'fed' },
  play: { fullness: -5, happiness: 25, emoji: '🧶', past: 'played with' },
  pet: { fullness: 0, happiness: 12, emoji: '🐾', past: 'petted' },
};
// Unlisted: only hinted at in her dialogue. Each turns on a special effect for a few hours.
const SECRETS = {
  catnip: { fullness: 0, happiness: 20, emoji: '🌿', past: 'gave catnip to' },
  laser: { fullness: -3, happiness: 22, emoji: '🔴', past: 'played laser with' },
};
const ALL = { ...ACTIONS, ...SECRETS };
const SPECIAL_HOURS = 6;
const BADGES = {
  og: { icon: '🥇', name: 'OG', desc: 'one of her first 10 friends' },
  streak: { icon: '🔥', name: '7-day streak', desc: 'visited 7 days in a row' },
  owl: { icon: '🦉', name: 'night owl', desc: 'visited while she was asleep' },
  party: { icon: '🎉', name: 'party starter', desc: "the visit that hit the day's goal" },
  secret: { icon: '🔮', name: 'secret finder', desc: 'found a secret command' },
  regular: { icon: '💯', name: 'regular', desc: '50 visits' },
};
// What she loses every 6 hours: full to hungry in about 5 days, full to empty in 8 (happiness in 12).
const DECAY = { hours: 6, fullness: 3, happiness: 2 };
// Ali's commits feed her too: per contribution, capped per refresh.
const CODE_FEED = { per: 2, max: 24 };
const clamp = v => Math.max(0, Math.min(100, Math.round(v)));
const pktDay = d => new Date(new Date(d).getTime() + 5 * 3600000).toISOString().slice(0, 10);
const dayDiff = (a, b) => Math.round((new Date(a) - new Date(b)) / 86400000);
const safeUser = u => /^[A-Za-z0-9-]{1,39}$/.test(u || '');

// Fills in fields added after the first version of state.json.
function norm(st) {
  st.counts ||= {}; st.friends ||= {}; st.recent ||= [];
  st.ids ||= {}; st.joined ||= {}; st.badges ||= {}; st.streaks ||= {}; st.rate ||= {};
  let n = Math.max(0, ...Object.values(st.ids));
  for (const u of Object.keys(st.friends)) if (!st.ids[u]) st.ids[u] = ++n;
  for (const [u, id] of Object.entries(st.ids)) {
    if (id <= 10) (st.badges[u] ||= []).includes('og') || st.badges[u].push('og');
    st.joined[u] ||= st.recent.filter(r => r.user === u).at(-1)?.at || st.updated;
  }
  st.daily ||= { day: null, n: 0 };
  st.code ||= { credited: {}, lastDay: null };
  st.birthday ??= '';
  return st;
}
const load = () => norm(JSON.parse(fs.readFileSync(STATE, 'utf8')));
const save = st => fs.writeFileSync(STATE, JSON.stringify(st, null, 2) + '\n');

// Counted in whole steps, so nothing is lost to rounding however often this runs; `updated` keeps the remainder.
function decay(st, now) {
  const step = DECAY.hours * 3600000, steps = Math.max(0, Math.floor((now - new Date(st.updated)) / step));
  st.fullness = clamp(st.fullness - steps * DECAY.fullness);
  st.happiness = clamp(st.happiness - steps * DECAY.happiness);
  st.updated = new Date(new Date(st.updated).getTime() + steps * step).toISOString();
}

// days: [{ date: 'YYYY-MM-DD', count }] from the contribution calendar. New contributions since the last refresh feed her.
function feedFromCode(st, days, now) {
  const c = st.code;
  let n = 0;
  for (const { date, count } of days.slice(-7)) {
    n += Math.max(0, count - (c.credited[date] || 0));
    c.credited[date] = Math.max(count, c.credited[date] || 0);
    if (count > 0 && (!c.lastDay || date > c.lastDay)) c.lastDay = date;
  }
  for (const d of Object.keys(c.credited)) if (dayDiff(pktDay(now), d) > 10) delete c.credited[d];
  if (n) {
    const gain = Math.min(CODE_FEED.max, n * CODE_FEED.per);
    st.fullness = clamp(st.fullness + gain);
    st.happiness = clamp(st.happiness + Math.min(10, n));
    Object.assign(c, { gained: gain, commits: n, at: now.toISOString() });
  }
}

// Avatars are stored as 10×10 colour grids (see avatar.js); avatar() returns a drawer for one, or null.
function setAvatar(user, av) {
  if (!safeUser(user) || !av) return;
  fs.mkdirSync(AVATARS, { recursive: true });
  fs.writeFileSync(path.join(AVATARS, `${user}.json`), JSON.stringify(av) + '\n');
}
function avatar(user) {
  try {
    const av = JSON.parse(fs.readFileSync(path.join(AVATARS, `${user}.json`), 'utf8'));
    return (x, y, cell) => avatarSvg(av, x, y, cell);
  } catch { return null; }
}

function award(st, user, id, fresh) {
  const list = st.badges[user] ||= [];
  if (!list.includes(id)) { list.push(id); fresh.push(id); }
}

function apply(st, action, user, now) {
  // Spam limit, generous on purpose: the same person counts at most RATE.n times per RATE.mins minutes.
  // Extra visits still get a friendly reply but don't change her stats or the leaderboard.
  const recentVisits = (st.rate[user] || []).filter(t => now - new Date(t) < RATE.mins * 60000);
  for (const u of Object.keys(st.rate)) if (!st.rate[u].some(t => now - new Date(t) < RATE.mins * 60000)) delete st.rate[u];
  if (recentVisits.length >= RATE.n) {
    st.rate[user] = recentVisits;
    return [
      `😽 Billo is still purring from your last ${RATE.n} visits, @${user}! Each person counts up to ${RATE.n} times every ${RATE.mins} minutes, so this one didn't change her stats.`, '',
      'Come back in a few minutes and she\'ll be just as happy to see you. This issue closes itself. ♥',
    ].join('\n');
  }
  st.rate[user] = [...recentVisits, now.toISOString()];
  const a = ALL[action];
  const asleep = mood(st, now) === 'sleepy';
  const today = pktDay(now), fresh = [];
  st.fullness = clamp(st.fullness + a.fullness);
  st.happiness = clamp(st.happiness + a.happiness);
  st.counts[action] = (st.counts[action] || 0) + 1;
  st.friends[user] = (st.friends[user] || 0) + 1;
  if (!st.ids[user]) { st.ids[user] = Math.max(0, ...Object.values(st.ids)) + 1; st.joined[user] = now.toISOString(); }
  st.recent = [{ user, action, at: now.toISOString() }, ...st.recent].slice(0, 6);
  st.lastInteraction = now.toISOString();

  // Streak of days in a row (Pakistan time).
  const sk = st.streaks[user] ||= { day: null, n: 0 };
  if (sk.day !== today) { sk.n = sk.day && dayDiff(today, sk.day) === 1 ? sk.n + 1 : 1; sk.day = today; }
  // The community goal: GOAL visits in a day throws her a party for 24 hours.
  if (st.daily.day !== today) st.daily = { day: today, n: 0 };
  st.daily.n++;
  const partyNow = st.daily.n === GOAL;
  if (partyNow) st.party = new Date(now.getTime() + 86400000).toISOString();
  if (SECRETS[action]) st.special = { kind: action, by: user, until: new Date(now.getTime() + SPECIAL_HOURS * 3600000).toISOString() };

  if (st.ids[user] <= 10) award(st, user, 'og', fresh);
  if (sk.n >= 7) award(st, user, 'streak', fresh);
  if (asleep) award(st, user, 'owl', fresh);
  if (partyNow) award(st, user, 'party', fresh);
  if (SECRETS[action]) award(st, user, 'secret', fresh);
  if (st.friends[user] >= 50) award(st, user, 'regular', fresh);

  const lines = {
    feed: `${a.emoji} *nom nom nom*, thank you @${user}! Billo's belly is now **${st.fullness}%** full. (=^･ω･^=)`,
    play: `${a.emoji} Billo chased the yarn ball all over the ledge. Happiness: **${st.happiness}%**. ฅ^•ﻌ•^ฅ`,
    pet: `${a.emoji} *purrrr~* Billo leans into your hand, @${user}. Happiness: **${st.happiness}%**.`,
    catnip: `${a.emoji} ✧ CATNIP ✧ You found a secret, @${user}! Billo has the zoomies for the next ${SPECIAL_HOURS} hours: go look at the profile.`,
    laser: `${a.emoji} A red dot appears… Billo is OBSESSED. You found a secret, @${user}! The dot stays on the profile for ${SPECIAL_HOURS} hours.`,
  };
  const v = Object.values(st.counts).reduce((x, y) => x + y, 0);
  const sticker = `${RAW}/assets/stickers/${user}.svg`;
  const out = [
    lines[action], '',
    "🔄 **Refresh my profile to see your visit.** It's already live by the time you read this.", '',
    `<img src="${RAW}/assets/reactions/${action}.gif?v=${v}" width="288" alt="Billo reacting" />`, '',
  ];
  if (partyNow) out.push(`🎉 **That was visit ${GOAL} today: you threw Billo a party!** She's wearing a party hat on the profile for 24 hours.`, '');
  else out.push(`Today's goal: **${st.daily.n}/${GOAL}** visits until Billo gets a party 🎉`, '');
  for (const id of fresh) out.push(`🏅 **New badge:** ${BADGES[id].icon} ${BADGES[id].name} (${BADGES[id].desc})`);
  if (fresh.length) out.push('');
  // Stickers only exist for normal logins (bots like "name[bot]" don't get a file).
  if (safeUser(user)) out.push(
    `You're friend **#${st.ids[user]}** of Billo. Here's your sticker:`, '',
    `<img src="${sticker}?v=${v}" width="420" alt="friend of Billo sticker" />`, '',
    'Put it on your own profile README (it updates as you visit):', '',
    '```md', `[![friend of Billo](${sticker})](https://github.com/${PROFILE})`, '```', '',
    'Your photo is hanging over her walk now, and you have a crayon cat of your own.',
  );
  else out.push(`You're friend **#${st.ids[user]}** of Billo.`);
  out.push('', 'This issue closes itself. Thanks for visiting! ♥');
  return out.join('\n');
}

function unknownReply() {
  return 'Billo tilts her head. She knows `feed`, `play` and `pet`… and a couple of secrets she sometimes mumbles about 👀 Try a button on the profile!';
}

function mood(st, now) {
  const pktHour = (now.getUTCHours() + 5) % 24;
  const recent = st.lastInteraction && now - new Date(st.lastInteraction) < 3600000;
  if (!recent && pktHour >= 1 && pktHour < 7) return 'sleepy';
  if (st.fullness < 35) return 'hungry';
  if (st.happiness < 35) return 'bored';
  if (recent || (st.fullness >= 70 && st.happiness >= 70)) return 'happy';
  return 'normal';
}

const active = (until, now) => until && new Date(until) > now;
function weather(st, now) {
  const w = st.weather;
  return w && now - new Date(w.at) < 12 * 3600000 ? { ...w, kind: X.weatherKind(w.code) } : null;
}
function codeNote(st, now) {
  const c = st.code;
  if (!c.lastDay) return null;
  const n = dayDiff(pktDay(now), c.lastDay);
  if (n >= 2) return { text: `i haven't committed anything in ${n} days.`, lines: [`${OWNER}, code pls`, 'no commits...', 'go push something!', 'commits = food'] };
  const fed = c.at && now - new Date(c.at) < 86400000 ? `, so she got ${c.commits} commit${c.commits === 1 ? '' : 's'} for dinner` : '';
  return { fresh: !!fed, text: `i coded ${n === 1 ? 'yesterday' : 'today'}${fed}.`, lines: [`${OWNER} coded today`, 'commits = food', 'good dev.'] };
}

// Everything billo.js needs to draw her.
const info = (st, now) => ({
  st, now, avatar, badges: BADGES, goal: GOAL, mood: mood(st, now), past: a => ALL[a].past,
  today: st.daily.day === pktDay(now) ? st.daily.n : 0,
  weather: weather(st, now), season: X.season(now, st.birthday), code: codeNote(st, now),
  party: active(st.party, now), special: active(st.special?.until, now) ? st.special.kind : null,
});

function writeSticker(st, user) {
  if (!safeUser(user)) return;
  fs.mkdirSync(path.join(ASSETS, 'stickers'), { recursive: true });
  fs.writeFileSync(path.join(ASSETS, 'stickers', `${user}.svg`), renderSticker({
    user, no: st.ids[user], visits: st.friends[user], since: st.joined[user] || st.updated,
    badges: (st.badges[user] || []).filter(b => BADGES[b]), avatar: avatar(user), profile: PROFILE,
  }));
}

function writeAll(st, now) {
  save(st);
  renderBillo(info(st, now));
}

module.exports = { ACTIONS, ALL, info, norm, load, decay, apply, unknownReply, feedFromCode, setAvatar, writeSticker, writeAll };
