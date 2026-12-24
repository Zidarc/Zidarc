// Billo's part of the page: her walk, how she's doing, the buttons, and everyone who visits her.
// Everything here is drawn from cat/state.json; the rules live in cat-core.js.
const { stretch, sheet, snip, rub, curve, oval, scribble, measure, clip, run, wobbler } = require('./paper');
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
const best = st => Object.entries(st.friends).sort((a, b) => b[1] - a[1]).slice(0, 6);

const INTRO = "she's a real pet, sort of. she gets hungry when nobody visits, and my commits feed her too.";
const HOW = 'pick one and press Create on the next page. give her half a minute, then refresh.';

// ---------- in words ----------
function mood({ st, mood, party, special, today, goal }) {
  const fish = Math.round(st.fullness / 10), bowl = fish ? `${plural(fish, 'fish', 'fish')} out of 10 in her belly` : 'nothing in her belly';
  const now = {
    happy: `she's in a great mood, with ${bowl}.`, normal: `she's alright, with ${bowl}.`, hungry: `she's *hungry*. there's ${bowl}.`,
    bored: `she's *bored*. somebody play with her? (${bowl}.)`, sleepy: `shh, she's asleep. ${bowl}.`,
  }[mood];
  return [now, party ? "it's party day: ten friends came by!" : today ? `${plural(today, 'visit')} so far today, and ${goal} in a day makes it a party.` : '', special ? `${special === 'catnip' ? 'she found catnip' : 'somebody brought a laser'}, thanks to ${st.special.by}.` : ''].filter(Boolean).join(' ');
}
const outside = ({ weather, season, code }) => [weather ? `Karachi is ${Math.round(weather.temp)}°C and ${X.WEATHER_LABEL[weather.kind]}.` : '', code?.text, season ? season.label : ''].filter(Boolean).join(' ');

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

// A string across the top of her walk: photos of the latest visitors, then whatever the season hangs up.
const byLatest = st => [...new Set([...st.recent.map(v => v.user), ...Object.keys(st.friends).sort((a, b) => (st.streaks[b]?.day || '').localeCompare(st.streaks[a]?.day || ''))])];
const GARLAND = {
  winter: (s, x, y, i) => { const c = ['#ff4a5e', '#ffcc33', '#4fc3dc', '#7ed67a'][i % 4]; s.draw([{ pts: [[x, y], [x, y + 6]], c: '#7a4560', w: 2 }, ...scribble(oval(x, y + 13, 5.5, 7), 3, 0.4, c, 4, 0.5), { pts: oval(x, y + 13, 5.5, 7), c, w: 2.6 }], 0, 0, { m: 0.5 }); },
  flags: cols => (s, x, y, i) => { const c = cols[i % cols.length], p = [[x - 9, y], [x + 9, y + 1], [x, y + 20]]; s.draw([...scribble(p, 4, 0.3, c, 4.4, 0.5), { pts: [...p, p[0]], c, w: 2.6 }], 0, 0, { m: 0.6 }); },
  halloween: (s, x, y) => { s.draw([{ pts: [[x, y], [x, y + 6]], c: '#6a9a4a', w: 3 }, ...scribble(oval(x, y + 15, 11, 9), 3.6, 0.3, '#ff8a2a', 4.6, 0.5), { pts: oval(x, y + 15, 11, 9), c: '#ff8a2a', w: 2.8 }, { pts: [[x - 5, y + 12], [x - 3, y + 14]], c: '#2a0a18', w: 3 }, { pts: [[x + 5, y + 12], [x + 3, y + 14]], c: '#2a0a18', w: 3 }, { pts: [[x - 5, y + 19], [x, y + 20], [x + 5, y + 18]], c: '#2a0a18', w: 2.4 }], 0, 0, { m: 0.4 }); },
  eid: (s, x, y) => { const p = [[x - 7, y + 9], [x + 7, y + 9], [x + 9, y + 20], [x, y + 30], [x - 9, y + 20]]; s.draw([{ pts: [[x, y], [x, y + 9]], c: '#e0a02e', w: 2.4 }, ...scribble(p, 4, 0.5, '#ffcc33', 4.4, 0.5), { pts: [...p, p[0]], c: '#e0a02e', w: 2.8 }], 0, 0, { m: 0.5 }); },
};
GARLAND.newyear = GARLAND.flags(['#ffcc33', '#ff6f91', '#4fc3dc']); GARLAND.birthday = GARLAND.flags(['#ff6f91', '#ffcc33', '#4fc3dc', '#7ed67a']); GARLAND.azadi = GARLAND.flags(['#1f9a52', '#fff6ef']);
function string(c, info, y) {
  const { s, ink, phone, W } = c, friends = byLatest(info.st).slice(0, phone ? 2 : 4), hang = GARLAND[info.season?.id];
  if (!friends.length && !hang) return;
  const sag = x => y + 15 * Math.sin((x / W) * Math.PI), pts = Array.from({ length: 9 }, (_, i) => { const x = 12 + (i * (W - 24)) / 8; return [x, sag(x)]; });
  s.from('string'); s.line(pts, ink.dim, 2.6);
  let svg = '';
  friends.forEach((user, i) => {
    const x = (phone ? 46 : 76) + i * 56, q = wobbler(i + 5), pic = info.avatar(user), name = clip(user, 38, 11);
    svg += `<g transform="translate(${x} ${sag(x).toFixed(1)})"><g class="pol" style="animation-delay:-${(i * 0.7).toFixed(1)}s"><path d="${q.box(-22, 3, 44, 54)}" fill="#fff6ea" stroke="#d9c3b8" stroke-width="1.2"/>${pic ? pic(-17, 8, 3.4) : '<path d="M-17 8h34v34h-34z" fill="#c9b3bd"/>'}<path d="${q.box(-17, 8, 34, 34)}" fill="none" stroke="#2a0f1c" stroke-width="1.5"/>${run(name, -measure(name, 11) / 2, 53, 11, '#4a2a38')}<path d="${q.box(-3, -2, 6, 9)}" fill="${ink.hot}"/></g></g>`;
  });
  if (svg) c.put(y, y + 70, { svg, css: '.pol{animation:pol 4.4s ease-in-out infinite}@keyframes pol{0%,100%{transform:rotate(-3.5deg)}50%{transform:rotate(3.5deg)}}' }, null, true);
  if (hang) for (let x = (phone ? 46 : 76) + friends.length * 56 + 6, i = 0; x < W - 22; x += phone ? 34 : 40, i++) hang(s, x, sag(x), i);
}

// ---------- everyone who comes by ----------
// Their badges float around their cat.
const FLAIR = {
  regular: ['crown', 0.22, 'gold', 'crown: 50 visits'], streak: ['bolt', 0.2, 'gold', 'lightning: seven days in a row'], owl: ['moon', 0.18, 'gold', 'moon: came by while she slept'],
  party: ['sparkle', 0.2, 'pink', 'star: the visit that started a party'], secret: ['spiral', 0.16, 'lilac', 'swirl: knows a secret word'],
};
// A long name goes on two lines, broken at a dash.
function nameLines(user, width, size) {
  if (measure(user, size) <= width) return [user];
  const at = [...user].map((ch, i) => (ch === '-' ? i + 1 : 0)).filter(i => i && measure(user.slice(0, i), size) <= width).pop();
  return at ? [user.slice(0, at), clip(user.slice(at), width, size)] : [clip(user, width, size)];
}
function friends(c, st, y0) {
  const { s, ink, phone, L, W } = c, list = best(st), n = Object.keys(st.friends).length, last = st.recent[0];
  s.from('friends');
  heading(c, 'people who come by', y0 + (phone ? 50 : 56), 'lilac', phone ? 21 : 30);
  let y = c.say(n ? `${plural(n, 'friend')} so far, ${plural(visits(st), 'visit')}. ${last ? `${last.user} ${DID[last.action]} her last, on ${day(last.at).toLowerCase()}.` : ''}` : 'nobody yet. you could be the first!', L, y0 + (phone ? 82 : 92), { width: W - 2 * L });
  const cols = phone ? 3 : 6, edge = phone ? 14 : 34, cw = (W - 2 * edge) / cols, size = phone ? 16 : 18, rh = phone ? 162 : 186, worn = new Set();
  list.forEach(([user, k], i) => {
    const v = K.visitorCat(user, st.ids[user]), side = v.flip ? -1 : 1, x = edge + cw * ((i % cols) + 0.5), g = y + (Math.floor(i / cols) + 1) * rh - (phone ? 42 : 40), q = (phone ? 0.42 : 0.46) + Math.min(0.12, Math.log10(k) * 0.07), cx = x - (v.pose === 'sit' ? 9 : 0) * side;
    s.from(user);
    s.draw(K[v.pose](K.coat(v.coat, c.day), user === last?.user && v.mood !== 'happy' ? 'happy' : v.mood), cx, g - K.FEET[v.pose] * q, { k: q, flip: v.flip, line: 2.7 });
    (st.badges[user] || []).filter(b => FLAIR[b]).forEach((b, j) => {
      const [name, big, col] = FLAIR[b], [fx, fy] = v.pose === 'sit' ? [-112 * q * side, -(150 * q) + j * 25] : [(4 + j * 25) * side, -(v.pose === 'walk' ? 104 : 60) * q - 20];
      worn.add(b); s.doodle(name, cx + fx, g + fy, big, ink[col], { line: 3 });
    });
    nameLines(user, cw - 4, size).forEach((line, j) => c.say(line, x, g + 22 + j * size, { size, width: 999, anchor: 'middle' }));
  });
  y += Math.ceil(list.length / cols) * rh + (list.some(([u]) => nameLines(u, cw - 4, size).length > 1) ? 12 : 0);
  if (worn.size) y = c.say(Object.keys(FLAIR).filter(b => worn.has(b)).map(b => FLAIR[b][3]).join('. ') + '.', L, y + (phone ? 14 : 16), { size: size - 1, fill: ink.faint });
  return Math.round(y + 16);
}

// A fish, about 40px long. on: the paper, when it's drawn over her walk.
function fish(s, x, y, c, eye, o = {}) {
  const f = curve([[-18, 0], [-7, -8], [5, -5], [16, 5], [16, -8], [5, 5], [-7, 7]], true);
  s.draw([{ cut: f }, ...scribble(oval(-6, 0, 11, 7), 3.4, 0.6, c, 4, 0), { pts: f, c, w: 2.8 }, { pts: [[-12, -2], [-11, -1]], c: eye, w: 3 }], x, y, { m: 0.5, ...o });
}

const WORDS = [['feed', 'feed her', 'Feed Billo'], ['play', 'play', 'Play with Billo', 'spiral'], ['pet', 'pet', 'Pet Billo', 'heart']];

module.exports = info => {
  const { st, now } = info, words = mood(info), sky = outside(info);
  stretch(41, c => {
    const { s, ink, phone, W, L, R } = c, pieces = [];
    heading(c, `and this is ${st.name.toLowerCase()}`, phone ? 54 : 62);
    const sy = Math.round(c.say(INTRO, L, phone ? 84 : 98, { width: W - 2 * L }) + (phone ? 20 : 24)), low = sy + 240;

    // Her walk is a real scene; the crayon around it takes over where it ends.
    const side = 7, view = phone ? [221, W - 14] : [4, W - 14], mx = phone ? 176 : 226, fx = stageFx(info, c.day);
    const stage = still => renderStage({ x: side - view[0], y: sy, view, seed: Math.floor(now / DAY) * 1000 + visits(st), mood: info.mood, day: c.day, still, home: home(info), moon: { x: mx, svg: moon(c, now, mx) }, ink, clear: phone ? 122 : 262, ...fx });
    const calm = stage(true);
    c.put(sy, low, stage(false), { ...calm, css: `${calm.css}${calm.freeze}` });
    c.put(sy, low, { svg: `<g transform="translate(${side - 1} ${sy - 1})">${rub(W - 12, 242, ink.paper)}</g>` });
    string(c, info, sy - 6);
    // Two kittens came to watch.
    s.from('kittens');
    const g = low + (phone ? 26 : 30), k = phone ? 0.42 : 0.52;
    s.line(phone ? [[14, g], [130, g - 3], [260, g + 2], [378, g - 1]] : [[26, g + 2], [210, g - 3], [430, g + 3], [640, g - 2], [822, g + 2]], ink.dim, 4);
    s.draw(K.back(K.coat('smoke', c.day), 'open'), phone ? 300 : 652, g - 119 * k, { k, line: 3, on: ink.paper });
    s.draw(K.back(K.coat('ginger', c.day), 'open'), phone ? 350 : 722, g - 119 * k * 0.8, { k: k * 0.8, flip: true, line: 3, on: ink.paper });
    // Her bowl, with a fish in it for every third she's full.
    const bx = phone ? 66 : 124, bowl = [[-38, -22], [38, -23], [27, 3], [-26, 3]];
    for (let i = Math.min(3, Math.ceil(st.fullness / 34)); i--;) fish(s, bx + [-11, 12, 4][i], g - [29, 30, 42][i], [ink.gold, ink.lilac, ink.pink][i], ink.paper, { flip: i === 1, on: ink.paper });
    s.draw([{ cut: bowl }, ...scribble(bowl, 5, 0.3, ink.hot, 6, 2), { pts: [...bowl, bowl[0]], c: ink.hot, w: 4 }, { pts: [[-42, -23], [43, -24]], c: ink.pink, w: 5 }], bx, g, { on: ink.paper });
    const cut = g + (phone ? 38 : 44);
    pieces.push({ name: 'billo', title: `And this is ${st.name}, my cat. ${INTRO} She is ${FEELS[info.mood]} and out for a walk.`, y0: 0, y1: cut });

    let y = c.say(`${words} ${sky}`, L, cut + (phone ? 18 : 22), { width: R - L, fill: ink.text });
    y = Math.round(c.say(HOW, L, y + (phone ? 32 : 36), { width: R - L, fill: ink.faint }) + 18);
    pieces.push({ name: 'mood', title: `${words} ${sky} ${HOW}`.replace(/\*/g, ''), y0: cut, y1: y });

    const bh = phone ? 72 : 92;
    WORDS.forEach(([id, word, title, icon], i) => {
      const x0 = Math.round((W / 3) * i), x1 = Math.round((W / 3) * (i + 1)), cx = (x0 + x1) / 2 + (phone ? [3, 0, -3] : [4, 4, -8])[i], rx = phone ? 55 : [122, 92, 82][i], cy = y + bh / 2 - 2, cap = phone ? 16 : 23;
      s.from(id);
      s.draw([{ pts: oval(cx, cy, rx, phone ? 26 : 33, -1.9, -6.9), c: ink.hot, w: phone ? 4 : 5 }], 0, 0, { m: 1.3 });
      const label = phone ? id : word, set = { wordSpacing: 0.7 }, w = s.width(label, cap, set), pic = phone ? 21 : 32, at = cx - (w + pic + 9) / 2;
      if (!icon) fish(s, at + pic / 2 - 2, cy, ink.lilac, ink.paper, { k: phone ? 0.62 : 0.95, line: 2.8 });
      else s.doodle(icon, at + pic / 2, cy, (pic / 100) * 0.95, i === 1 ? ink.gold : ink.pink, { line: phone ? 2.8 : 3.4 });
      s.write(label, at + pic + 9, cy + cap / 2, cap, ink.text, { line: cap * 0.17, m: 0.7, ...set });
      pieces.push({ name: `btn-${id}`, title, y0: y, y1: y + bh, x0, x1 });
    });
    y += bh;
    const y1 = friends(c, st, y);
    pieces.push({ name: 'friends', title: `People who come by: ${best(st).map(([u, n]) => `${u}, ${plural(n, 'visit')}`).join('; ') || 'nobody yet'}.`, y0: y, y1 });
    return { pieces };
  });
};
module.exports.OWNER = OWNER;
