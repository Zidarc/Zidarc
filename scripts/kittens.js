// The kittens who live in the building: big heads, big eyes, small bodies. Sprites are hand-drawn, one letter per
// colour. Heads and sitting bodies are drawn as a left half and mirrored, so they can't come out lopsided.
const HEAD = [
  '...o.......',
  '..ofo......',
  '..ofpo.....',
  '.offppo....',
  '.ofppffoooo',
  '.offffffftf',
  'offffffftft',
  'offffffffff',
  'offffffffff',
  'offffffffff',
  'offffffffff',
  'offfffffffl',
  'offfffffflp',
  'sfccffflmlm',
  '.sfffffllml',
  '..sssffffll',
  '....sssssss',
];
const SIT = [
  '....offffff',
  '...offfflll',
  '...offfllll',
  '..offffllll',
  '..offffflll',
  '..offfoflll',
  '..offollllo',
  '..offollllo',
  '...sssssss.',
];
// Seen from behind, looking out of the window.
const BACK = [
  '...offfffff',
  '..offffffft',
  '..offffffff',
  '.offffffftt',
  '.offfffffff',
  '.offffffftt',
  '.offfffffff',
  '..sffffffff',
  '...ssssssss',
];
const EYES = {
  button: ['.kkk.', 'kwwkk', 'kwwkk', 'kkkkw', '.kkk.'],
  gold: ['.yyy.', 'ywkky', 'ykkky', 'ykkkY', '.YYY.'],
  shut: ['.....', '.....', 'k...k', '.kkk.', '.....'],
  happy: ['.....', '..k..', '.k.k.', 'k...k', '.....'],
};
const COATS = {
  billo: { o: '#514d80', f: '#211f31', s: '#3a3760', l: '#2e2b45', t: '#211f31', p: '#ff8fab', m: '#a9a4dc', c: '#b8446a', k: '#0d0c14', lid: '#ffd25a' },
  ginger: { o: '#8f4513', f: '#f29d49', s: '#b9621d', l: '#ffe9c9', t: '#d3752a', p: '#ff9b9b', m: '#7a3a10', c: '#ff8a6b' },
  cream: { o: '#a07a58', f: '#fff0d6', s: '#c9a57e', l: '#ffffff', t: '#f2d5a8', p: '#ffa3b1', m: '#7a5540', c: '#ffb9b9' },
  grey: { o: '#3d4557', f: '#9ba7ba', s: '#5f6b80', l: '#eef2f7', t: '#6d7990', p: '#ffa3b8', m: '#3d4557', c: '#f29bb0' },
  cocoa: { o: '#52301d', f: '#a86f49', s: '#74452a', l: '#f8e0c2', t: '#84512f', p: '#ff9ba6', m: '#52301d', c: '#e8866f' },
  calico: { o: '#7d5a45', f: '#fff4e2', s: '#c4a083', l: '#ffffff', t: '#fff4e2', p: '#ffa3b1', m: '#6b4632', c: '#ffb3ad', left: '#ef9a48', right: '#4a4350' },
};
const EYE = { k: '#1d1420', w: '#ffffff', y: '#ffd25a', Y: '#f0a52c' };

const mirror = rows => rows.map(r => r + [...r].reverse().join(''));
const put = (cv, rows, x, y, ink) => rows.forEach((row, j) => { for (let i = 0; i < row.length;) { const ch = row[i]; let n = 1; while (row[i + n] === ch) n++; if (ink[ch]) cv.rect(x + i, y + j, n, 1, ink[ch]); i += n; } });
const W = 22, HEAD_H = HEAD.length;

// The head: 22 x 17 cells. eyes: a key of EYES, or null to leave them for an animated layer.
function head(cv, coat, x, y, eyes = 'button', back = false) {
  const ink = COATS[coat], rows = mirror(back ? HEAD.map((r, j) => r.replace(/[plmc]/g, j > 10 && j < 14 ? 'f' : 'f')) : HEAD);
  put(cv, rows, x, y, ink);
  // A calico has one ginger ear and one dark one.
  if (ink.left) rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'f' && j < 11 && (i < 9 - Math.max(0, j - 6) || i > 13 + Math.max(0, j - 5) * 2)) cv.px(x + i, y + j, i < 11 ? ink.left : ink.right); }));
  if (eyes && !back) look(cv, coat, x, y, eyes);
}
function look(cv, coat, x, y, eyes) {
  const lid = COATS[coat].lid, ink = lid && eyes !== 'gold' ? { ...EYE, k: lid } : EYE;
  for (const ex of [3, 14]) put(cv, EYES[eyes], x + ex, y + 7, ink);
}
// An outlined, rounded lump of fur, lit from the top left.
function lump(cv, coat, x, y, w, h, round = 5) {
  const ink = COATS[coat], cut = j => { const d = Math.min(j, h - 1 - j) + 0.5; return d >= round ? 0 : Math.round(round - Math.sqrt(round * round - (round - d) * (round - d))); };
  for (let j = 0; j < h; j++) { const a = cut(j); cv.rect(x + a, y + j, w - 2 * a, 1, j === h - 1 ? ink.s : ink.o); }
  for (let j = 1; j < h - 1; j++) { const a = Math.max(cut(j) + 1, cut(j - 1), cut(j + 1)); cv.rect(x + a, y + j, w - 2 * a, 1, ink.f); }
}

// Sitting and looking at you: 22 x 24. Returns nothing; pass eyes = null to add blinking ones on top.
function sit(cv, coat, x, y, eyes) {
  const ink = COATS[coat];
  put(cv, ['..oo.', '.offo', '.offo', 'offo.', 'offo.', 'ffo..'], x + 18, y + 16, ink);
  put(cv, mirror(SIT), x, y + 15, ink); head(cv, coat, x, y, eyes);
}
// From behind: 22 x 25, tail not included.
function behind(cv, coat, x, y) { put(cv, mirror(BACK), x, y + 15, COATS[coat]); head(cv, coat, x, y, null, true); }
// Curled up asleep: 34 x 17.
function nap(cv, coat, x, y) {
  const ink = COATS[coat];
  lump(cv, coat, x + 9, y + 4, 26, 14, 7);
  for (const k of [23, 26, 29]) cv.rect(x + k, y + 5, 1, k === 26 ? 4 : 3, ink.t);
  put(cv, ['oooooooooo...', 'offffffffoo..', 'offfffffffso.', '.ssssssssss..'], x + 20, y + 14, ink);
  head(cv, coat, x, y + 1, 'shut');
}
// Bottom up, about to pounce to the left: 40 x 24.
function pounce(cv, coat, x, y, eyes) {
  const ink = COATS[coat];
  lump(cv, coat, x + 14, y + 7, 24, 15, 7); lump(cv, coat, x + 25, y + 13, 12, 11, 4);
  for (const k of [23, 27, 31]) cv.rect(x + k, y + 8, 1, 4, ink.t);
  put(cv, ['offffff', '.ssssss'], x + 27, y + 21, ink);
  head(cv, coat, x + 2, y + 5, eyes);
  for (const k of [0, 9]) put(cv, ['.oooo.', 'ollllo', 'ollllo', '.ssss.'], x + k + 2, y + 20, ink);
}

// Head and paws over the edge of something, blinking. y: the edge. Returns the eyes, which go on top.
function peek(cv, coat, x, y, B) {
  const ink = COATS[coat];
  head(cv, coat, x, y, null); cv.rect(x + 1, y + 13, 20, 1, ink.f);
  return blinking(B, coat, x, y);
}
function blinking(B, coat, x, y) {
  return [['open', 'gold'], ['shut', 'shut']].map(([cls, e]) => { const eyes = B.canvas(); look(eyes, coat, x, y, e); return `<g class="${cls}">${B.px(eyes)}</g>`; }).join('');
}
const BLINK_CSS = '.shut{opacity:0}.open{animation:open 4.1s steps(1,end) infinite}.shut{animation:shut 4.1s steps(1,end) infinite}@keyframes open{92%{opacity:0}97%{opacity:1}}@keyframes shut{92%{opacity:1}97%{opacity:0}}';

module.exports = { peek, blinking, BLINK_CSS, head, look, sit, behind, nap, pounce, lump, put, COATS, W, HEAD_H };
