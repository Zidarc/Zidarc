// Billo's floor: the big screen with her live walk, how she's doing, the buttons, and the neighbours who visit her.
// Everything here is drawn from cat/state.json; the rules live in cat-core.js.
const B = require('./building');
const S = require('./scene/scenes');
const X = require('./scene/extras');
const { renderStage } = require('./scene/stage');
const { CELL, SIGN, PAINT, text, para, measure, clip, lettering } = B;

const OWNER = 'Ali';
// She gets a new walk every day and on every visit. Not more often: each new walk adds about 160 KB to the repo's history.
const DAY = 86400000;
const NAME_URDU = [ // بلو
  '............#.......', '............#.......', '............#.......', '............#.......', '............#.......', '...........##.......', '...........##.......',
  '...........##.......', '...........##.......', '...........##.......', '...........##.......', '...........##.......', '...........##.....#.', '...........###...##.',
  '.....##....########.', '....####..########..', '...#####..########..', '...########.#####...', '...########.####....', '..########..........', '...######...........',
  '....####.........##.', '......##........####', '......##........####', '....###..........##.', '...###..............', '.####...............', '##..................',
];
const FEELS = { happy: 'is happy', normal: 'is chilling', hungry: 'is hungry', bored: 'is bored', sleepy: 'is asleep' };
const DID = { feed: 'fed', play: 'played with', pet: 'petted', catnip: 'gave catnip to', laser: 'chased a laser with' };
const day = d => new Date(new Date(d).getTime() + 5 * 3600000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const visits = st => Object.values(st.counts).reduce((a, b) => a + b, 0);

// Everyone she knows, latest visitor first (streaks remember each person's last day).
const byLatest = st => [...new Set([...st.recent.map(v => v.user), ...Object.keys(st.friends).sort((a, b) => (st.streaks[b]?.day || '').localeCompare(st.streaks[a]?.day || ''))])];

// What the outside world adds to her walk. left: where the view starts, so hanging things stay in the picture.
function stageFx(info, light, left, width) {
  const { st, now, season, weather, party, special, avatar } = info;
  const r = S.rng(Math.floor(now / DAY) * 7 + 3), last = st.recent[0];
  const friends = byLatest(st).slice(0, width > 400 ? 4 : 2).map(user => ({ user, avatar: avatar(user) }));
  const lines = [...info.code?.lines || []];
  if (last && now - new Date(last.at) < 86400000) lines.push(`thx @${last.user}!`, `hi @${last.user}`, `@${last.user} ${info.past(last.action)} me`);
  return {
    fx: [X.weatherFx(r, weather?.kind, light), X.seasonFx(r, season, left + 30 + friends.length * 46), party ? X.partyFx(r) : {}, X.specialFx(r, special), X.polaroids(friends, left), { lines }],
    hat: party ? 'party' : season?.hat || null, hang: friends.length > 0 || !!season,
  };
}

function story(info) {
  const { st, weather, season, special, party, code } = info, last = st.recent[0];
  return [
    weather ? `Karachi is ${Math.round(weather.temp)}°C and ${X.WEATHER_LABEL[weather.kind]}.` : '',
    code?.text, last ? `Last visit: ${last.user} ${DID[last.action]} her on ${day(last.at)}.` : 'Nobody has visited yet. Be the first!',
    party ? "It's party day: ten friends came by!" : '', special ? `${special === 'catnip' ? 'She found catnip' : 'Someone brought a laser'}, thanks to ${st.special.by}.` : '',
    season ? season.label : '',
  ].filter(Boolean).join(' ');
}

const billo = info => c => {
  const { cv, phone, t, L, R } = c, { st } = info, gx = Math.round(L / CELL), w = phone ? 102 : 240;
  // Neon name, how she feels, and the Urdu sign.
  const size = phone ? SIGN.l : SIGN.xl, base = phone ? 71 : 86, neon = { fg: c.day ? '#c2264f' : '#ff7d9c', lo: c.day ? '#f0a3b6' : '#7d2340' };
  let svg = lettering(st.name, L, base, size, neon) + text(FEELS[info.mood], L + measure(`${st.name} `, 'sign', size), base, { font: 'sign', size: phone ? SIGN.m : SIGN.l, fill: t.text });
  const ux = gx + w - 27, uy = 8;
  B.board(cv, ux, uy, 27, 33, PAINT.plum);
  NAME_URDU.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') cv.px(ux + 3 + x, uy + 2 + y, PAINT.plum.edge); }));

  // Her walk, on a hoarding fixed to the wall.
  const sy = 45, view = phone ? [247, w * CELL] : [48, w * CELL], fx = stageFx(info, c.day, ...view);
  cv.rect(gx - 2, sy - 2, w + 4, 84, '#2a1a16'); cv.rect(gx - 2, sy - 2, w + 4, 1, '#6b4630'); cv.rect(gx - 2, sy + 82, w + 4, 1, t.slabLo);
  const stage = renderStage({ x: L - view[0], y: sy * CELL, view, seed: Math.floor(info.now / DAY) * 1000 + visits(st), mood: info.mood, day: c.day, still: c.still, ...fx });
  svg += stage.svg;

  // Meters: ten little things each, filled as far as she is.
  let y = sy + 92;
  const meter = (label, value, name, on) => {
    const mx = phone ? gx : gx + w - 109, lx = mx * CELL, step = phone ? 10 : 11;
    if (phone) { svg += text(label, L, y * CELL, { font: 'bold', size: 16, fill: t.text }) + text(value, R, y * CELL, { size: 16, fill: t.soft, anchor: 'end' }); y += 3; }
    else svg += text(label, lx - 108, y * CELL + 6, { font: 'bold', size: 16, fill: t.text }) + text(value, lx - 108, y * CELL + 25, { size: 15, fill: t.soft });
    for (let i = 0; i < 10; i++) B.icon(cv, name, mx + i * step + ((9 - B.iconW(name)) >> 1), y, i < on ? null : t.off);
    y += phone ? 18 : 15;
  };
  const tw = phone ? R - L : 260, tale = para(story(info), L, y * CELL + (phone ? 0 : 6), tw, { size: 16, lh: 23, fill: t.text });
  if (phone) y = Math.ceil(tale.end / CELL) + 12;
  const tenths = v => (v > 0 ? Math.max(1, Math.round(v / 10)) : 0);
  meter('Belly', `${st.fullness}% full`, 'fish', tenths(st.fullness));
  meter('Fun', `${st.happiness}% happy`, 'yarn', tenths(st.happiness));
  meter('Party', info.party ? 'on right now!' : `${info.today} of ${info.goal} visits`, 'paw', info.party ? 10 : info.today);
  svg += tale.svg;

  const how = para('Pick a button and press Create. She reacts here in about 30 seconds.', L, Math.max(y * CELL + 9, tale.end + 35), R - L, { font: 'bold', size: 16, lh: 22, fill: t.gold });
  return { svg: svg + how.svg, h: Math.ceil(how.end / CELL) + 3, css: `${stage.css}.bob{animation:bob 2.4s ease-in-out infinite}@keyframes bob{50%{transform:translateY(-3px)}}`, defs: stage.defs, freeze: stage.freeze };
};

// Three painted push-buttons, cut into three images so each can be its own link.
const BUTTONS = [['Feed', 'fish', 'gold'], ['Play', 'yarn', 'teal'], ['Pet', 'paw', 'red']];
function buttons(c) {
  const { cv, phone, t } = c, h = phone ? 33 : 23, w = phone ? 30 : 68, y = 4;
  let svg = '';
  BUTTONS.forEach(([label, name, col], i) => {
    const p = PAINT[col], x = (phone ? [7, 43, 80] : [18, 104, 190])[i], iw = B.iconW(name) * 2;
    cv.rect(x - 1, y + 1, w + 2, h + 2, t.slabLo);
    B.board(cv, x, y, w, h, p); cv.rect(x, y + h, w, 2, p.lo);
    const ix = phone ? x + ((w - iw) >> 1) : x + 8, iy = phone ? y + 5 : y + ((h - B.ICONS[name].length * 2) >> 1);
    B.ICONS[name].forEach((row, r) => [...row].forEach((ch, k) => { if (ch !== '.') cv.rect(ix + k * 2, iy + r * 2, 2, 2, 'kqw'.includes(ch) ? p.bg : p.fg); }));
    svg += phone ? lettering(label, (x + w / 2) * CELL, (y + h - 5) * CELL, SIGN.s, p, 'middle') : lettering(label, (x + 32) * CELL, (y + 15) * CELL + 1, SIGN.m, p);
  });
  return { flush: true, slices: 3, svg, h: y + h + 11 };
}

// The buzzer panel by the door: who comes round most, their badges, and the latest visits.
function visitLog(st) {
  const groups = [];
  for (const v of st.recent) {
    const d = day(v.at), g = groups.find(q => q.user === v.user && q.d === d);
    if (g) { if (!g.did.includes(DID[v.action])) g.did.push(DID[v.action]); } else groups.push({ user: v.user, d, did: [DID[v.action]] });
  }
  return groups.slice(0, 3).map(g => [g.d, `${g.user} ${g.did.length > 1 ? `${g.did.slice(0, -1).join(', ')} and ${g.did.at(-1)}` : g.did[0]} her`]);
}
const neighbours = info => c => {
  const { cv, phone, t, L, R } = c, { st, badges, avatar } = info, gx = Math.round(L / CELL), w = phone ? 102 : 240;
  const n = Object.keys(st.friends).length, best = Object.entries(st.friends).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const count = para(n ? `${plural(n, 'friend')}, ${plural(visits(st), 'visit')}. Fed ${st.counts.feed || 0} times, played with ${st.counts.play || 0}, petted ${st.counts.pet || 0}.` : 'No friends yet. Be the first on the panel!', L, phone ? 82 : 86, R - L, { size: 16, lh: 22, fill: t.soft });
  let svg = text('Her neighbours', L, 58, { font: 'sign', size: SIGN.m, fill: t.text }) + count.svg;

  const cols = phone ? 1 : 3, cw = Math.floor((w - 3) / cols), rows = Math.ceil(best.length / cols), top = Math.ceil(count.end / CELL) + 6, rh = 18;
  if (best.length) {
    cv.rect(gx, top, w, rows * rh + 5, '#8a6128'); cv.rect(gx, top, w, 1, '#e0b766'); cv.rect(gx, top + rows * rh + 4, w, 1, '#543a14');
    for (const [sx, sy] of [[1, 2], [w - 2, 2], [1, rows * rh + 2], [w - 2, rows * rh + 2]]) cv.px(gx + sx, top + sy, '#e0b766');
  }
  best.forEach(([user, k], i) => {
    const x = gx + 3 + (i % cols) * cw, y = top + 3 + Math.floor(i / cols) * rh, bw = cw - 2;
    cv.rect(x, y, bw, rh - 2, '#fff3d6'); cv.rect(x, y + rh - 3, bw, 1, '#d8c49a'); cv.rect(x + 2, y + 2, 12, 12, '#3b2418');
    const pic = avatar(user), tx = (x + 17) * CELL;
    svg += pic ? pic((x + 3) * CELL, (y + 3) * CELL, 3) : `<rect x="${(x + 3) * CELL}" y="${(y + 3) * CELL}" width="30" height="30" fill="#7a6a90"/>`;
    svg += text(clip(user, (bw - 19) * CELL, 'bold', 15), tx, y * CELL + 19, { font: 'bold', size: 15, fill: '#2a1a12' }) + text(plural(k, 'visit'), tx, y * CELL + 38, { size: 14, fill: '#6b4a32' });
    (st.badges[user] || []).filter(b => badges[b]).forEach((b, j) => B.icon(cv, b, x + 17 + Math.ceil(measure(plural(k, 'visit'), 'body', 14) / CELL) + 4 + j * 9, y + 8));
  });

  let y = (top + rows * rh + (best.length ? 5 : 0)) * CELL + 34;
  for (const [d, line] of visitLog(st)) {
    const p = para(line, L + 66, y, R - L - 66, { size: 16, lh: 21, fill: t.text });
    svg += text(d, L, y, { font: 'bold', size: 16, fill: t.gold }) + p.svg;
    y = p.end + 25;
  }
  // What the badges mean.
  y += 12;
  let x = gx;
  for (const [id, b] of Object.entries(badges)) {
    const lw = Math.ceil(measure(b.name, 'body', 14) / CELL) + 10;
    if (x + lw > gx + w) { x = gx; y += 27; }
    B.icon(cv, id, x, Math.round(y / CELL) - 5); svg += text(b.name, (x + 9) * CELL, y + 1, { size: 14, fill: t.soft });
    x += lw + (phone ? 5 : 7);
  }
  return { svg, h: Math.ceil(y / CELL) + 8 };
};

module.exports = info => {
  const { st } = info;
  B.floor('billo', `${st.name} the cat ${FEELS[info.mood]}: ${st.fullness}% full, ${st.happiness}% happy, ${info.today} of ${info.goal} visits today. ${story(info)}`, billo(info));
  B.floor('btn', ['Feed Billo', 'Play with Billo', 'Pet Billo'], buttons);
  B.floor('neighbours', `Billo's neighbours. ${Object.entries(st.friends).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([u, n]) => `${u}: ${plural(n, 'visit')}`).join(', ')}.`, neighbours(info));
};
module.exports.OWNER = OWNER;
