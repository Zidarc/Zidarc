// Billo's part of the page: her walk, how she's doing, the buttons, and the people who visit her.
// Everything here is drawn from cat/state.json; the rules live in cat-core.js.
const { stretch, sheet, snip, rub, oval, scribble, measure, clip } = require('./paper');
const S = require('./scene/scenes');
const X = require('./scene/extras');
const K = require('./kitties');
const { renderStage } = require('./scene/stage');
const { heading } = require('./page');

const OWNER = 'Ali';
// She gets a new walk every day and on every visit. Not more often: each new walk adds about 200 KB to the repo's history.
const DAY = 86400000;
const FEELS = { happy: 'happy', normal: 'chilling', hungry: 'hungry', bored: 'bored', sleepy: 'asleep' };
const DID = { feed: 'fed', play: 'played with', pet: 'petted', catnip: 'gave catnip to', laser: 'chased a laser with' };
const day = d => new Date(new Date(d).getTime() + 5 * 3600000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const visits = st => Object.values(st.counts).reduce((a, b) => a + b, 0);

const INTRO = "she's a real pet, sort of. she gets hungry when nobody visits, and my commits feed her too.";
const HOW = 'press a button, then Create on the next page. she reacts in about half a minute.';

// ---------- how she's doing ----------
// In a sentence.
function feeling({ st, mood, party, special }) {
  const now = {
    happy: "she's in a great mood.", normal: "she's alright.", hungry: "she's *hungry*. somebody feed her?",
    bored: "she's *bored*. somebody play with her?", sleepy: "shh, she's asleep.",
  }[mood];
  return [now, party ? "and it's party day: ten friends came by!" : '', special ? `${special === 'catnip' ? 'she found catnip' : 'somebody brought a laser'}, thanks to ${st.special.by}.` : ''].filter(Boolean).join(' ');
}

// And in three bars: [name, crayon, how full in %, the number beside it].
const levels = ({ st, today, goal, party }) => [
  ['fed', 'gold', st.fullness, `${st.fullness}%`],
  ['happy', 'hot', st.happiness, `${st.happiness}%`],
  ['party', 'lilac', party ? 100 : Math.min(100, (today / goal) * 100), party ? "it's on!" : `${today} of ${goal} visits today`],
];
// Boxes drawn by hand and coloured in as far as she is; the colouring happens once, when the page opens. Returns where
// they end. Every bar is coloured in all the way and then cut off, along a stroke of the crayon: that way a new number
// changes a few characters of the file and not the whole drawing, and the repo stays small.
function bars(c, rows, y) {
  const { s, ink, phone, L } = c, x = L + (phone ? 56 : 72), w = phone ? 178 : 510, h = phone ? 16 : 19, gap = phone ? 32 : 36, size = phone ? 18 : 21, end = y + (rows.length - 1) * gap + h;
  let svg = '', defs = '';
  s.from('bars');
  rows.forEach(([name, colour, full, value], i) => {
    const t = y + i * gap, base = t + h - (phone ? 2 : 3), to = Math.round(x + Math.max(12, (w * full) / 100));
    c.say(name, L, base, { size, width: 999, fill: ink.text });
    c.say(phone ? value.replace(' today', '') : value, x + w + (phone ? 14 : 20), base, { size: size - 1, width: 999 });
    s.draw([{ pts: [[x, t], [x + w, t], [x + w, t + h], [x, t + h], [x, t]], c: ink.dim, w: 3 }]);
    if (!full) return;
    const q = sheet(w + 20, h + 20, [78, 61, 64][i], 1.5); // seeds that stay inside the box
    q.draw(scribble([[11, 11], [w + 9, 11], [w + 9, h + 9], [11, h + 9]], 4.6, -1.15, ink[colour], 5.4, 1));
    if (full < 100) defs += `<clipPath id="bar${i}"><path d="M${x - 9} ${t - 9}H${to + 8}L${to - 8} ${t + h + 9}H${x - 9}Z"/></clipPath>`;
    svg += `<g${full < 100 ? ` clip-path="url(#bar${i})"` : ''}><g transform="translate(${x - 10} ${t - 10})">${snip(q, 0, 0, w + 20, h + 20)}</g></g>`;
  });
  c.put(y - 9, end + 9, { svg: `<g class="bar">${svg}</g>`, defs, css: '.bar{--beat:1;animation:bar 1.5s ease-out .4s backwards}@keyframes bar{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}' });
  return end;
}

// ---------- her walk ----------
// Where today's walk starts. The rest of it is luck.
const home = ({ mood, code, season, weather, now }) => season?.id === 'eid' ? 'bazaar' : mood === 'hungry' ? 'aquarium' : mood === 'sleepy' ? 'moon' : ['rain', 'storm'].includes(weather?.kind) ? 'balcony' : code?.fresh && Math.floor(now / DAY) % 3 === 0 ? 'desk' : season?.id === 'winter' && Math.floor(now / DAY) % 3 === 1 ? 'snowfield' : null;

function stageFx(info, light) {
  const { st, now, season, weather, party, special } = info, r = S.rng(Math.floor(now / DAY) * 7 + 3), last = st.recent[0], lines = [...info.code?.lines || []];
  if (last && now - new Date(last.at) < DAY) lines.push(`thx @${last.user}!`, `hi @${last.user}`, `@${last.user} ${info.past(last.action)} me`);
  return { fx: [X.lifeFx(r, light), X.weatherFx(r, weather?.kind, light), X.seasonFx(r, season), party ? X.partyFx(r) : {}, X.specialFx(r, special), { lines }], hat: party ? 'party' : season?.hat || null };
}

// Today's real moon (or the sun, on light paper), in crayon, hung in the sky behind the scenes.
function moon(c, now, x) {
  const s = sheet(110, 110, 91), { ink } = c, [cx, cy, r] = [55, 55, 25];
  if (c.day) {
    s.draw([...scribble(oval(cx, cy, r - 6, r - 6), 5, 0.6, ink.gold, 6, 1), { pts: oval(cx, cy, r - 5, r - 5), c: ink.gold, w: 4 }, ...Array.from({ length: 9 }, (_, i) => { const a = i * 0.698; return { pts: [[cx + Math.cos(a) * 28, cy + Math.sin(a) * 28], [cx + Math.cos(a) * 40, cy + Math.sin(a) * 40]], c: ink.gold, w: 4 }; })]);
  } else {
    const age = ((now - Date.UTC(2000, 0, 6, 18, 14)) / DAY / 29.530588) % 1, k = Math.cos(age * 2 * Math.PI), q = age < 0.5 ? 1 : -1; // k: 1 new, -1 full; lit on the right while it grows
    const rim = Array.from({ length: 17 }, (_, i) => { const a = -Math.PI / 2 + (i / 16) * Math.PI; return [cx + q * Math.cos(a) * r, cy + Math.sin(a) * r]; }), inner = Array.from({ length: 17 }, (_, i) => { const a = Math.PI / 2 - (i / 16) * Math.PI; return [cx + q * k * Math.cos(a) * r, cy + Math.sin(a) * r]; });
    s.draw([{ pts: oval(cx, cy, r, r), c: ink.dim, w: 2.6 }, ...(k < 0.96 ? [...scribble([...rim, ...inner], 4.4, 0.7, ink.gold, 5.5, 1), { pts: [...rim, ...inner, rim[0]], c: ink.gold, w: 3 }] : [])]);
  }
  return `<g transform="translate(${x * 3 - 55} -8)">${snip(s, 0, 0, 110, 110)}</g>`;
}

// ---------- people who come by ----------
// A long name goes on two lines, broken at a dash.
function nameLines(user, width, size) {
  if (measure(user, size) <= width) return [user];
  const at = [...user].map((ch, i) => (ch === '-' ? i + 1 : 0)).filter(i => i && measure(user.slice(0, i), size) <= width).pop();
  return at ? [user.slice(0, at), clip(user.slice(at), width, size)] : [clip(user, width, size)];
}
// The three who come most have their cat here. Everyone after that is a name on a list.
function people(c, st) {
  const { ink, phone, L, W } = c, all = Object.entries(st.friends).sort((a, b) => b[1] - a[1]), last = st.recent[0];
  heading(c, 'people who come by', phone ? 50 : 60, 'lilac', phone ? 21 : 30);
  let y = c.say(all.length ? `${plural(all.length, 'friend')} so far, ${plural(visits(st), 'visit')}. ${last ? `${last.user} ${DID[last.action]} her last, on ${day(last.at).toLowerCase()}.` : ''}` : 'nobody yet. you could be the first!', L, phone ? 82 : 98, { width: W - 2 * L });
  const top = all.slice(0, 3), rest = all.slice(3), size = phone ? 16 : 19, cw = phone ? 122 : 172, g = y + (phone ? 120 : 146);
  top.forEach(([user, n], i) => {
    const v = K.visitorCat(user, st.ids[user]), x = (phone ? 12 : 34) + cw * (i + 0.5), k = phone ? 0.42 : 0.52, names = nameLines(user, cw - 6, size);
    K.live(c, `f${i}`, v.pose, K.coat(v.coat, c.day), x - (v.pose === 'sit' ? 9 : 0) * (v.flip ? -1 : 1), g, k, { mood: v.mood === 'shut' ? 'open' : v.mood, flip: v.flip, line: 2.8, wait: 1.3 * i });
    names.forEach((line, j) => c.say(line, x, g + 24 + j * size, { size, width: 999, anchor: 'middle', fill: ink.text }));
    c.say(plural(n, 'visit'), x, g + 26 + names.length * size, { size: size - 2, width: 999, anchor: 'middle', fill: ink.faint });
  });
  if (!top.length) return Math.round(y + 24);
  y = g + 26 + size * 2 + 6;
  // The list: beside the cats, or under them on a phone.
  const shown = rest.slice(0, 5), x = phone ? L : 590, lh = phone ? 28 : 32, lines = shown.map(([u, n]) => [clip(u, phone ? 210 : 150, size), plural(n, 'visit')]);
  if (rest.length > 5) lines.push([`and ${rest.length - 5} more`, '']);
  let ly = phone ? y + 26 : Math.max(g - 70 - (lines.length - 3) * 16, 150);
  for (const [name, n] of lines) { c.say(name, x, ly, { size: size + 1, width: 999 }); if (n) c.say(n, x + (phone ? 228 : 160), ly, { size: size - 1, width: 999, fill: ink.faint }); ly += lh; }
  return Math.round(Math.max(y, lines.length ? ly - lh : 0) + 18);
}

const BUTTONS = [['feed', 'Feed', 'Feed Billo'], ['play', 'Play', 'Play with Billo'], ['pet', 'Pet', 'Pet Billo']];
function buttons(c, y) {
  const { ink, phone, W } = c, h = phone ? 44 : 50, w = phone ? 98 : 222;
  return BUTTONS.map(([id, label, title], i) => {
    const x0 = (W / 3) * i, x = phone ? [24, 146, 268][i] : [50, 312, 574][i], size = phone ? 21 : 24;
    c.put(y, y + h, { svg: `<rect x="${x}" y="${y + 2}" width="${w}" height="${h}" rx="10" fill="${ink.button}"/>` });
    c.say(label, x + w / 2, y + 2 + h / 2 + size * 0.33, { size, anchor: 'middle', width: 999, fill: ink.press });
    return { name: `btn-${id}`, title, y0: y, y1: y + h + 8, x0, x1: x0 + W / 3 };
  });
}

module.exports = info => {
  const { st, now } = info, words = feeling(info), rows = levels(info);
  stretch(41, c => {
    const { ink, phone, W, L, R } = c;
    heading(c, `and this is ${st.name.toLowerCase()}`, phone ? 54 : 62);
    const sy = Math.round(c.say(INTRO, L, phone ? 84 : 98, { width: W - 2 * L }) + (phone ? 14 : 16)), low = sy + 240;

    // Her walk is a real little world; its edges are rubbed into the paper.
    const side = 7, view = phone ? [221, W - 14] : [4, W - 14], mx = phone ? 176 : 226, fx = stageFx(info, c.day);
    const stage = still => renderStage({ x: side - view[0], y: sy, view, seed: Math.floor(now / DAY) * 1000 + visits(st), mood: info.mood, day: c.day, still, home: home(info), moon: { x: mx, svg: moon(c, now, mx) }, ink, ...fx });
    const calm = stage(true);
    c.put(sy, low, stage(false), calm);
    c.put(sy, low, { svg: `<g transform="translate(${side - 1} ${sy - 1})">${rub(W - 12, 242, ink.paper)}</g>` });

    const cut = low + 4, said = c.say(words, L, cut + (phone ? 24 : 28), { width: R - L, fill: ink.text }), y = bars(c, rows, said + (phone ? 22 : 25));
    const by = Math.round(c.say(HOW, L, y + (phone ? 34 : 40), { width: R - L, fill: ink.faint, size: phone ? 17 : 20 }) + (phone ? 18 : 22));
    return { pieces: [
      { name: 'billo', title: `And this is ${st.name}, my cat. ${INTRO} She is ${FEELS[info.mood]} and out for a walk.`, y0: 0, y1: cut },
      { name: 'mood', title: `${words} ${rows.map(([name, , , value]) => `${name}: ${value}`).join(', ').replace(/[^!]$/, '$&.')} ${HOW}`.replace(/\*/g, ''), y0: cut, y1: by },
      ...buttons(c, by),
    ] };
  });
  stretch(47, c => ({ pieces: [{ name: 'friends', title: `People who come by: ${Object.entries(st.friends).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([u, n]) => `${u}, ${plural(n, 'visit')}`).join('; ') || 'nobody yet'}.`, y0: 0, y1: people(c, st) }] }));
};
module.exports.OWNER = OWNER;
