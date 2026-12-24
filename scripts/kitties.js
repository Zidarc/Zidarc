// The crayon cats. Each pose is a list of strokes around its own 0,0 (see draw() in paper.js), in the colours of a coat:
// line (outline), fill (colouring in), eye and nose. FEET says how far below 0,0 a pose touches the ground.
const { curve, oval, scribble } = require('./paper');

const S = (pts, c, w, m) => ({ pts, c, w, m });
const FEET = { sit: 119, sleep: 57, walk: 79 };

// Coats on plum paper, then on cream. Billo's is hers alone.
const COATS = {
  billo: [{ line: '#ff6f91', fill: '#3d1026', eye: '#ffcc33', nose: '#ff2266' }, { line: '#35101f', fill: '#6a4155', eye: '#f0a800', nose: '#e3124f' }],
  ginger: [{ line: '#f2a154', fill: '#a4531c', eye: '#c9ec8a', nose: '#ffd3c4' }, { line: '#a8501a', fill: '#f0a35a', eye: '#3d6b1c', nose: '#c93a4a' }],
  milk: [{ line: '#fff1e6', fill: '#d9b9b0', eye: '#4a1a2c', nose: '#ff2266' }, { line: '#8a6a60', fill: '#f0dccd', eye: '#2f6a8a', nose: '#e8447a' }],
  smoke: [{ line: '#b3a5cf', fill: '#4b3f6b', eye: '#ffe08a', nose: '#ff9fb6' }, { line: '#57496f', fill: '#a99cc4', eye: '#b87400', nose: '#e8447a' }],
  rose: [{ line: '#ff2266', fill: '#7d1238', eye: '#ffe0e8', nose: '#ffe0e8' }, { line: '#c4103f', fill: '#f58aa8', eye: '#4a0a1e', nose: '#7a0f2c' }],
  cocoa: [{ line: '#d9a183', fill: '#5a2f22', eye: '#9fe0d0', nose: '#ffb3a0' }, { line: '#6b3a28', fill: '#b98068', eye: '#1f7a66', nose: '#d8344c' }],
  ash: [{ line: '#c3cad2', fill: '#4a525c', eye: '#ffcc33', nose: '#ff9fb6' }, { line: '#4a525c', fill: '#aab3bd', eye: '#b87400', nose: '#e8447a' }],
};
const coat = (name, day) => COATS[name][day ? 1 : 0];

const PUPIL = '#14020a';
const eyes = (gap, r, k, mood) => mood === 'shut' ? [-1, 1].map(q => S(curve([[q * gap - r, 0], [q * gap, r * 0.7], [q * gap + r, 0]]), k.eye, 2.6, 0.4))
  : mood === 'happy' ? [-1, 1].map(q => S([[q * gap - r, r * 0.5], [q * gap, -r * 0.7], [q * gap + r, r * 0.5]], k.eye, 2.8, 0.4))
  : [-1, 1].flatMap(q => [...scribble(oval(q * gap, 0, r, r * 1.1), 2.4, 0.5, k.eye, 3, 0.5), S(oval(q * gap, 0, r, r * 1.1), k.eye, 2.4, 0.4), S([[q * gap + 1, -r * 0.6], [q * gap + 1, r * 0.6]], PUPIL, 3.4, 0.3)]);

// Hats, in units of the head's radius.
const HATS = {
  santa: M => { const cone = M(curve([[-0.78, -0.66], [-0.5, -1.2], [0.1, -1.62], [0.72, -1.5], [0.98, -1.1]]).concat([[0.55, -1.12], [0.74, -0.66]])); return [{ cut: cone }, ...scribble(cone, 4, 0.5, '#e0183c', 5.5, 1), S(cone, '#ff4a5e', 3), ...[0, 1].map(i => S(M(curve([[-0.86, -0.62 - i * 0.13], [0, -0.82 - i * 0.13], [0.86, -0.62 - i * 0.13]])), '#fff6f2', 6.5, 0.8)), S(M(oval(1.02, -1.02, 0.13, 0.13)), '#fff6f2', 6)]; },
  party: M => { const cone = M([[-0.46, -0.72], [0.06, -1.9], [0.5, -0.74]]); return [{ cut: cone }, ...scribble(cone, 5, 0.3, '#ffcc33', 5.5, 1), S([...cone, cone[0]], '#ff2266', 3.4), S(M([[-0.24, -1.16], [0.3, -1.0]]), '#ff2266', 3), S(M(oval(0.06, -1.94, 0.1, 0.1)), '#ff6f91', 5)]; },
  witch: M => { const cone = M([[-0.5, -0.76], [-0.02, -1.55], [0.5, -1.78], [0.42, -1.36], [0.54, -0.76]]); return [{ cut: cone }, ...scribble(cone, 4, 0.4, '#5b3a8c', 5.5, 1), S([...cone, cone[0]], '#a487d8', 3), S(M(curve([[-1.05, -0.62], [0, -0.84], [1.05, -0.62]])), '#a487d8', 6), S(M([[-0.4, -0.9], [0.46, -0.92]]), '#ff8a2a', 4)]; },
  cap: M => { const top = M(curve([[-0.66, -0.68], [-0.6, -1.12], [0, -1.24], [0.6, -1.12], [0.66, -0.68]])); return [{ cut: top }, ...scribble(top, 4, 0.2, '#fff1e6', 5, 1), S(top, '#ffcc33', 3), S(M(curve([[-0.68, -0.7], [0, -0.86], [0.68, -0.7]])), '#ffcc33', 4)]; },
};

function head(x, y, r, k, mood, tilt = 0, hat = null) {
  const R = ([a, b]) => { const c = Math.cos(tilt), s = Math.sin(tilt); return [x + (a * c - b * s) * r, y + (a * s + b * c) * r]; }, M = l => l.map(R);
  const face = M(oval(0, 0, 1.06, 0.88)), ears = [M([[-0.92, -0.42], [-0.96, -1.28], [-0.32, -0.84]]), M([[0.3, -0.84], [0.94, -1.3], [0.93, -0.42]])];
  const out = [{ cut: M(oval(0, 0, 1.06, 0.88, 0, 6.2832)) }, ...ears.flatMap(e => [{ cut: e }, ...scribble(e, 4, 0.9, k.fill, 4, 0)]), ...scribble(face, 4.4, -0.6, k.fill, 5, 2), S(face, k.line, null, 0.7), ...ears.map(e => S(e, k.line, null, 0.7))];
  out.push(...eyes(0.42 * r, 0.19 * r, k, mood).map(s => ({ ...s, pts: s.pts.map(([a, b]) => R([a / r, b / r - 0.02])) })));
  out.push(S(M([[-0.1, 0.22], [0.1, 0.22], [0, 0.34], [-0.1, 0.22]]), k.nose, 3, 0.3), S(M(curve([[-0.24, 0.42], [-0.11, 0.54], [0, 0.38], [0.11, 0.54], [0.24, 0.42]])), k.line, 2.4, 0.4));
  for (const q of [-1, 1]) for (const [a, b] of [[0.2, 0.1], [0.34, 0.38], [0.48, 0.64]]) out.push(S(M([[q * 0.62, a], [q * 1.42, b]]), k.line, 1.8, 0.5));
  if (hat) out.push(...HATS[hat](M));
  return out;
}

const fur = (poly, k, angle = 0.7) => [{ cut: poly }, ...scribble(poly, 5, angle, k.fill, 5.5, 3)];
const sit = (k, mood = 'open', { hat, tail = 0 } = {}) => {
  const body = curve([[-22, -10], [-42, 28], [-50, 76], [-44, 112], [-18, 120], [0, 117], [18, 120], [44, 112], [50, 76], [42, 28], [22, -10]]);
  return [S(curve([[42, 108], [78, 116], [100 + tail, 92], [88 + tail * 2, 62], [98 + tail * 4, 40 + Math.abs(tail)]]), k.line, 6, 0.8), ...fur(body, k), S(body, k.line), S(curve([[-10, 66], [-13, 92], [-12, 116]]), k.line, 2.4), S(curve([[10, 66], [13, 92], [12, 116]]), k.line, 2.4), ...head(0, -46, 46, k, mood, 0, hat)];
};
const sleep = (k, mood, { hat } = {}) => {
  const body = curve([[-50, 42], [-30, 8], [6, -14], [50, -10], [82, 16], [84, 44], [60, 56], [0, 57], [-44, 56]], true);
  return [...fur(body, k, 0.3), S(body, k.line), S(curve([[80, 38], [70, 60], [30, 68], [-8, 62]]), k.line, 7, 0.8), ...head(-44, 22, 34, k, 'shut', -0.12, hat)];
};
const walk = (k, mood = 'open', { hat } = {}) => {
  const body = curve([[-48, 6], [-20, -10], [30, -10], [62, -4], [68, 20], [56, 38], [10, 40], [-36, 38], [-52, 24]], true);
  return [S(curve([[64, 2], [92, -14], [96, -48], [82, -70], [94, -82]]), k.line, 6, 0.9), ...[[-34, 34, -46, 78], [-14, 38, -6, 78], [38, 38, 30, 78], [56, 30, 68, 76]].map(([a, b, c, d]) => S(curve([[a, b], [(a + c) / 2 + 3, (b + d) / 2], [c, d], [c - 9, d + 1]]), k.line, 5.5, 0.6)), ...fur(body, k, 0.2), S(body, k.line), ...head(-62, -20, 34, k, mood, -0.06, hat)];
};
// Seen from behind, watching something, with her tail hanging down.
const back = (k, mood, { tail = 0 } = {}) => {
  const body = curve([[-20, -10], [-42, 28], [-52, 80], [-40, 114], [0, 120], [40, 114], [52, 80], [42, 28], [20, -10]]), r = 42, face = oval(0, -44, 1.06 * r, 0.88 * r), ears = [[[-38, -60], [-40, -98], [-13, -79]], [[13, -79], [40, -98], [38, -60]]];
  return [...fur(body, k), S(body, k.line), ...ears.flatMap(e => [{ cut: e }, ...scribble(e, 4, 0.9, k.fill, 4, 0)]), { cut: face }, ...scribble(face, 4.4, -0.6, k.fill, 5, 2), S(face, k.line), ...ears.map(e => S(e, k.line)), S(curve([[6, 112], [14 - tail, 146], [2 + tail * 2, 168], [14 + tail * 4, 190], [30 + tail * 5, 186]]), k.line, 6.5, 0.9)];
};
// Just a head and two paws, over the edge of something.
const peek = (k, mood = 'open') => [...head(0, 0, 36, k, mood), ...[-26, 26].map(q => S(curve([[q - 9, 36], [q - 8, 24], [q + 8, 24], [q + 9, 36]]), k.line, 3.4))];

// Same person, same cat: the coat goes by the order they first came, the rest by their username.
const hash = s => { let h = 2166136261; for (const ch of s.toLowerCase()) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const POSES = { sit, sleep, walk };
function visitorCat(user, no) {
  const h = hash(user), names = Object.keys(COATS).slice(1);
  return { coat: names[(no - 1) % names.length], pose: ['sit', 'sit', 'walk', 'sit', 'sleep'][(h >>> 7) % 5], mood: ['open', 'happy', 'open', 'shut'][(h >>> 13) % 4], flip: !!((h >>> 17) & 1) };
}

module.exports = { COATS, POSES, FEET, coat, sit, sleep, walk, back, peek, visitorCat };
