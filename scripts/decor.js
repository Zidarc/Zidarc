// What makes the block look lived in: shading, corner stones, the bougainvillea on the drainpipe, windows, awnings and
// truck art. Everything takes a canvas and cells, like the rest of the kit.
const { ri, pick, rng } = require('./scene/scenes');

// Ordered dithering: d is how much of the area is filled, 0 to 1. The grid is fixed, so neighbouring areas line up.
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
function dither(cv, x, y, w, h, col, d) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const v = typeof d === 'function' ? d(i / w, j / h) : d;
    if (BAYER[(y + j) & 3][(x + i) & 3] < v * 16) cv.px(x + i, y + j, col);
  }
}

// ---------- the wall ----------
// Corner stones up the left edge. They're spread over the floor's height, so they carry on across floors without a slab.
function quoins(cv, c, h, from = 0) {
  const { t, M } = c, n = Math.max(1, Math.round((h - from) / 12)) * 2, long = c.phone ? 3 : 7, short = c.phone ? 2 : 5;
  for (let i = 0; i < n; i++) {
    const y = from + Math.round((i * (h - from)) / n), y1 = from + Math.round(((i + 1) * (h - from)) / n), w = i % 2 ? short : long;
    cv.rect(M, y, w, y1 - y, t.quoin); cv.rect(M, y, w, 1, t.wallHi); cv.rect(M, y1 - 1, w + 1, 1, t.wallLo); cv.rect(M + w, y, 1, y1 - y, t.wallLo);
    if (!c.phone) cv.px(M + 1 + ((i * 3) % 4), y + 2, t.wallLo);
  }
}
// The plaster has come off here and the bricks show. Ragged edge, so it never reads as a box.
function peel(cv, c, x, y, w, h) {
  const r = rng(x * 7 + y), rag = Array.from({ length: h }, (_, j) => { const e = Math.min(j, h - 1 - j); return [Math.max(0, 5 - e) + ri(r, 0, 2), Math.max(0, 5 - e) + ri(r, 0, 2)]; });
  bricks(cv, c.t, x, y, w, h, r, (i, j) => i >= rag[j][0] && i < w - rag[j][1]);
  for (let j = 0; j < h; j++) { cv.px(x + rag[j][0], y + j, c.t.wallLo); }
}
function bricks(cv, t, x, y, w, h, r, inside = () => true) {
  const span = (a, b, j, col) => { let s = null; for (let i = a; i <= b; i++) { const on = i < b && i >= 0 && i < w && inside(i, j); if (on && s === null) s = i; if (!on && s !== null) { cv.rect(x + s, y + j, i - s, 1, col); s = null; } } };
  for (let j = 0; j < h; j++) span(0, w, j, t.mortar);
  for (let row = 0; row * 4 < h; row++) for (let bx = (row % 2) * -4; bx < w; bx += 8) {
    const col = pick(r, t.brick);
    for (let j = 0; j < 3 && row * 4 + j < h; j++) span(bx, bx + 7, row * 4 + j, col);
    if (r() < 0.4 && row * 4 + 2 < h) span(bx + 1, bx + 1 + ri(r, 2, 4), row * 4 + 2, t.brickLo);
  }
}

// ---------- plants ----------
const LEAF = ['#1f5a37', '#2f7a48', '#4b9a57'], BLOOM = ['#d63a78', '#ff6fa3', '#a82561'];
// The bougainvillea climbs the drainpipe from its pot on the street, thinning out on the way up. lush: 0 to 1.
function vine(cv, c, h, from, lush, seed) {
  if (!lush) return;
  const r = rng(seed), pipe = c.W - c.M - (c.phone ? 5 : 8), lo = c.W - c.M - (c.phone ? 9 : 13), hi = c.W - c.M + (c.phone ? 0 : 2), n = Math.max(1, Math.round((h - from) / 40));
  const stem = y => pipe + 1 + Math.round(Math.sin(((y - from) / (h - from)) * Math.PI * 2 * n) * (c.phone ? 1 : 2));
  const clamp = (x, w) => Math.max(lo, Math.min(hi - w, x)), spread = Math.round((c.phone ? 1 : 2) + lush * 4);
  for (let y = from; y < h; y++) cv.px(stem(y), y, y % 5 ? '#5a3b2a' : '#7a5238');
  const count = Math.round((h - from) * lush * (c.phone ? 0.7 : 1.1));
  const at = () => { const y = ri(r, from, h - 3); return [clamp(stem(y) + ri(r, -spread, spread), 3), y]; };
  for (const [i, col] of LEAF.entries()) for (let k = 0; k < count / (i + 1); k++) { const [x, y] = at(); cv.rect(x, y, ri(r, 2, 3), ri(r, 1, 2), col); cv.px(x + 1, y - 1, col); }
  for (let k = 0; k < count * lush * 0.45; k++) {
    const [x, y] = at(), col = pick(r, BLOOM);
    cv.rect(x, y + 1, 3, 1, col); cv.rect(x + 1, y, 1, 3, col); cv.px(x + 1, y + 1, '#ffe9a8');
  }
}
function pot(cv, x, y, w = 11, h = 9) {
  cv.rect(x + 1, y - h, w - 2, h, '#a5593a'); cv.rect(x, y - h, w, 3, '#c97a52'); cv.rect(x, y - h, w, 1, '#e09a72'); cv.rect(x + w - 3, y - h + 3, 2, h - 3, '#7e3f28');
  for (let k = 2; k < w - 3; k += 3) cv.px(x + k, y - h + 5, '#f0c49a');
}
// Trailing leaves over the edge of something. x, y: top left; w wide, up to len long.
function trail(cv, r, x, y, w, len) {
  for (let i = 0; i < w; i += 2) { const l = ri(r, len >> 1, len); for (let j = 0; j < l; j += 1) if (r() < 0.8) cv.rect(x + i + ((j >> 1) % 2), y + j, 2, 1, pick(r, LEAF)); }
}

// ---------- windows with a balcony ----------
// An arched wooden window: coloured glass on top, louvred shutters, and whoever lives there on the balcony.
function flatWindow(cv, c, x, y, kind) {
  const { day, r } = c, w = 26, h = 27, glass = day ? '#5d7f92' : '#ffc766', glassLo = day ? '#456577' : '#e79a45', wood = kind === 'wash' ? ['#1f6b6e', '#2e8a8c', '#134b4e'] : ['#8a3b2a', '#a8523c', '#5f2519'];
  // Arch with a fan of coloured glass.
  const cx = x + 13;
  for (let j = 0; j <= 12; j++) { const half = Math.floor(Math.sqrt(13 * 13 - (12 - j) * (12 - j))); cv.rect(cx - half, y + j, half * 2, 1, '#3b2418'); }
  cv.rect(x, y + 12, w, h - 12, '#3b2418');
  const PANE = day ? ['#c4574d', '#3f8f8f', '#d9a441', '#5b7fb5'] : ['#ff7a5c', '#4fc4b8', '#ffd76a', '#7fa8f0'];
  for (let j = 0; j < 9; j++) for (let i = -11; i < 11; i++) {
    const dx = i + 0.5, dy = 10.5 - j, d = Math.hypot(dx, dy); if (d > 11 || d < 3.2) continue;
    const seg = Math.floor((Math.atan2(dy, dx) / Math.PI) * 7), edge = (Math.atan2(dy, dx) / Math.PI) * 7 - seg;
    if (edge > 0.14) cv.px(cx + i, y + 2 + j, PANE[((seg % 4) + 4) % 4]);
  }
  cv.rect(x + 2, y + 12, w - 4, h - 12, glassLo); cv.rect(x + 2, y + 12, w - 4, 7, glass); dither(cv, x + 2, y + 17, w - 4, 4, glassLo, 0.5);
  // Shutters folded back on both sides.
  for (const sx of [x + 1, x + w - 7]) { cv.rect(sx, y + 12, 6, h - 12, wood[0]); for (let k = 0; k < h - 13; k += 2) cv.rect(sx + 1, y + 13 + k, 4, 1, k % 4 ? wood[1] : wood[2]); }
  if (kind === 'cat') { // somebody else's cat, watching
    cv.rect(cx - 3, y + 17, 6, 5, '#141419'); cv.rect(cx - 4, y + 21, 8, 6, '#141419'); cv.px(cx - 3, y + 16, '#141419'); cv.px(cx + 2, y + 16, '#141419'); cv.px(cx - 2, y + 19, '#a5e07c'); cv.px(cx + 1, y + 19, '#a5e07c');
  } else if (kind === 'plants') { cv.rect(cx - 5, y + 14, 1, 13, '#5f2519'); cv.rect(cx, y + 12, 1, 5, '#3b2418'); cv.disc(cx, y + 18, 2, day ? '#e8dcc0' : '#fff2c4'); }
  else { cv.rect(cx - 6, y + 12, 5, 14, day ? '#d8b0bd' : '#e58aa0'); cv.rect(cx - 6, y + 12, 1, 14, '#b0607a'); cv.rect(cx - 3, y + 12, 1, 14, '#b0607a'); }
  // Balcony: slab, iron railing with a diamond in every bay.
  const by = y + h, bx = x - 3, bw = w + 6, iron = day ? '#2b3a3a' : '#0c1514';
  cv.rect(bx, by + 6, bw, 2, c.t.slab); cv.rect(bx, by + 6, bw, 1, c.t.slabHi); cv.rect(bx + 1, by + 8, bw - 2, 1, c.t.slabLo); cv.rect(bx + 4, by + 8, 2, 3, c.t.slab); cv.rect(bx + bw - 6, by + 8, 2, 3, c.t.slab);
  cv.rect(bx, by - 2, bw, 1, iron);
  for (let k = 0; k < bw; k += 5) { cv.rect(bx + k, by - 2, 1, 8, iron); if (k + 5 < bw) { cv.px(bx + k + 3, by + 1, iron); cv.rect(bx + k + 2, by + 2, 3, 1, iron); cv.px(bx + k + 3, by + 3, iron); } }
  cv.rect(bx + bw - 1, by - 2, 1, 8, iron);
  if (kind === 'wash') [['#ffd34d', 6, 6], ['#e2483d', 7, 8], ['#cfe4f2', 6, 5]].reduce((k, [col, cw, len]) => { cv.rect(bx + k, by - 2, cw, len, col); cv.rect(bx + k, by - 2, cw, 1, '#ffffff'); dither(cv, bx + k, by - 1 + len - 3, cw, 2, '#2a1a12', 0.25); return k + cw + 3; }, 3);
  else { for (const k of kind === 'cat' ? [2] : [2, 21]) { pot(cv, bx + k, by + 6, 8, 6); trail(cv, r, bx + k + 1, by - 5, 6, 6); cv.rect(bx + k + 2, by - 6, 3, 1, pick(r, BLOOM)); cv.px(bx + k + 5, by - 4, pick(r, BLOOM)); } }
}
// The outdoor half of somebody's AC, dripping down the plaster.
function ac(cv, c, x, y) {
  cv.rect(x + 2, y + 10, 2, 3, '#5d6a6a'); cv.rect(x + 13, y + 10, 2, 3, '#5d6a6a');
  cv.rect(x, y, 17, 10, '#c9cfca'); cv.rect(x, y, 17, 1, '#f1f4ee'); cv.rect(x, y + 9, 17, 1, '#7d8a86'); cv.rect(x + 16, y, 1, 10, '#98a5a0');
  cv.disc(x + 6, y + 4, 3, '#3d4a4a'); cv.rect(x + 3, y + 4, 7, 1, '#7d8a86'); cv.rect(x + 6, y + 1, 1, 7, '#7d8a86'); cv.px(x + 6, y + 4, '#f1f4ee');
  for (let k = 2; k < 8; k += 2) cv.rect(x + 11, y + k, 4, 1, '#98a5a0');
}

// ---------- shop awning ----------
function awning(cv, x, y, w, paint) {
  for (let i = 0; i < w; i++) {
    const s = Math.floor(i / 5) % 2, k = i % 5, drop = k > 0 && k < 4 ? 1 : 0;
    cv.rect(x + i, y + 1, 1, 6 + drop, s ? '#fff3d6' : paint.bg); cv.px(x + i, y + 6 + drop, s ? '#d8c49a' : paint.lo);
  }
  cv.rect(x, y, w, 1, paint.lo); cv.rect(x, y + 1, w, 1, '#ffffff');
}

// ---------- truck art ----------
// Karachi's trucks and buses are painted edge to edge: teeth round the rim, big flowers, peacocks facing each other.
function teeth(cv, x, y, w, up, cols) {
  for (let i = 0; i < w; i++) { const k = i % 6, d = [0, 1, 2, 2, 1, 0][k]; if (d) cv.rect(x + i, up ? y - d + 1 : y, 1, d, cols[Math.floor(i / 6) % cols.length]); }
}
function flower(cv, cx, cy, cols, leaves = true) {
  for (let a = 0; a < 8; a++) { const x = Math.round(Math.cos((a * Math.PI) / 4) * 4), y = Math.round(Math.sin((a * Math.PI) / 4) * 4); cv.rect(cx + x - 1, cy + y - 1, 3, 3, cols[a % 2]); cv.px(cx + x, cy + y, cols[2]); }
  cv.disc(cx, cy, 2, '#ffc53d'); cv.px(cx, cy, '#a92c2c');
  if (leaves) for (const [lx, ly] of [[-8, 0], [7, 0]]) { cv.rect(cx + lx, cy + ly, 2, 1, '#5db36f'); cv.rect(cx + lx + (lx < 0 ? 1 : 0), cy - 1, 1, 3, '#3a8450'); }
}
const PEACOCK = [
  '...............g.g..', '................g...', '....t...t......bb...', '..t.gt.tgt....bwbo..', '.tgt.tt.t.t...bbb...', '..t.tgt.tgt...bb....', 't.tt.t.t.t...bbb....', 'tgt.tgt.tgtbbbbb....',
  '.t.t.t.tt.bbbcbbb...', 'tgt.tgt.tbbcbcbbb...', '.t.t.t.tbbbcbcbb....', '..tgt.tgt.bbcbbb....', '...t...t...bbbb.....', '............o.o.....', '............o.o.....', '...........oo.oo....',
];
const PLUME = { g: '#ffc53d', t: '#2fa07a', b: '#2f6fd0', c: '#7fc0ff', w: '#ffffff', o: '#ffb52e' };
function peacock(cv, x, y, flip) {
  PEACOCK.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') cv.px(x + (flip ? 19 - i : i), y + j, PLUME[ch]); }));
}

module.exports = { dither, quoins, peel, bricks, vine, pot, trail, flatWindow, ac, awning, teeth, flower, peacock };
