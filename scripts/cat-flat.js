// Billo's flat, with the front wall taken off: a living room and a study, side by side on a wide screen and one above
// the other on a phone. The kittens are in kittens.js.
const B = require('./building');
const D = require('./decor');
const K = require('./kittens');
const { CELL, pick, ri } = B;

const ROOMS = {
  living: {
    night: { wall: '#8a4152', motif: '#a05364', lo: '#6b2f42', panel: '#5b283a', panelHi: '#7b3a4d' },
    day: { wall: '#f4bda9', motif: '#fbd6c6', lo: '#e3a08e', panel: '#cf8474', panelHi: '#e6a592' },
  },
  study: {
    night: { wall: '#2f5570', motif: '#3d6884', lo: '#234258', panel: '#1b3549', panelHi: '#2f5570' },
    day: { wall: '#a9d3dc', motif: '#c5e4ea', lo: '#8abac6', panel: '#5f9aa9', panelHi: '#7fb5c2' },
  },
};
const WOOD = { night: ['#a4693f', '#8d5733', '#6d4025'], day: ['#dba56f', '#c98f5b', '#a87041'] };
const DARK = '#2b1a14', H = 70; // a room's height in cells

// Wallpaper, panelling, floorboards, and the bricks you see where the wall was cut. Returns the ground row.
function room(cv, c, x, y, w, pal) {
  const p = pal[c.day ? 'day' : 'night'], [hi, wood, lo] = WOOD[c.day ? 'day' : 'night'], g = y + H - 6, rail = g - 15, f = c.phone ? 2 : 3;
  D.bricks(cv, c.t, x - f, y - 1, w + 2 * f, H + 4, c.r); cv.rect(x - 1, y - 1, w + 2, H + 2, DARK);
  cv.rect(x, y, w, H, p.wall);
  for (let j = 4, n = 0; y + j < rail - 3; j += 7, n++) for (let i = n % 2 ? 9 : 3; i < w - 3; i += 12) { cv.rect(x + i, y + j, 3, 1, p.motif); cv.rect(x + i + 1, y + j - 1, 1, 3, p.motif); }
  D.dither(cv, x, y, w, 7, p.lo, (_, j) => 0.75 - j * 0.75); D.dither(cv, x, y, 5, rail - y, p.lo, i => 0.5 - i * 0.5); D.dither(cv, x + w - 5, y, 5, rail - y, p.lo, i => i * 0.5);
  cv.rect(x, rail, w, g - rail, p.panel); cv.rect(x, rail, w, 1, p.panelHi); cv.rect(x, rail + 1, w, 1, p.lo);
  for (let i = 3; i < w - 8; i += 13) { const pw = Math.min(10, w - i - 3); cv.rect(x + i, rail + 4, pw, 8, p.lo); cv.rect(x + i + 1, rail + 5, pw - 1, 7, p.panelHi); cv.rect(x + i + 1, rail + 5, pw - 2, 6, p.panel); }
  cv.rect(x, g - 2, w, 6 + 2, wood); cv.rect(x, g - 2, w, 1, hi); cv.rect(x, g - 1, w, 1, lo);
  for (const [j, off] of [[2, 0], [5, 9]]) { cv.rect(x, g + j, w, 1, lo); for (let i = off + 6; i < w; i += 21) cv.rect(x + i, g + j - 2, 1, 2, lo); }
  return g;
}
// A soft pool of lamplight on the wall, in dots.
const glow = (cv, cx, cy, rad, col, box, strength = 0.55) => { for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) { const x = cx + i, y = cy + j, d = Math.hypot(i, j) / rad; if (d < 1 && x >= box[0] && x < box[2] && y >= box[1] && y < box[3]) D.dither(cv, x, y, 1, 1, col, (1 - d) * strength); } };

// A tail in two positions, swapped rather than turned, so its pixels stay on the grid.
const sway = (cls, x, y, ink, frames) => frames.map((f, i) => { const q = B.canvas(); K.put(q, f, x, y, ink); return `<g class="${cls} ${i ? 'two' : 'one'}">${B.px(q)}</g>`; }).join('');

// ---------- living room ----------
function windowView(cv, c, x, y, w, h) {
  const { day, t, r } = c, sky = day ? ['#5ba4e2', '#86c0ee', '#b8dcf5', '#e6f2f4'] : ['#141a3a', '#2a2658', '#5a3570', '#a04e74'];
  for (let j = 0; j < h; j++) { const p = (j / h) * 3, i = Math.floor(p); cv.rect(x, y + j, w, 1, sky[i]); D.dither(cv, x, y + j, w, 1, sky[i + 1] || sky[i], p - i); }
  if (day) { cv.disc(x + w - 5, y + 6, 4, '#fff3b0'); cv.disc(x + w - 5, y + 6, 3, '#ffdf6b'); cv.rect(x + 4, y + 7, 9, 2, '#ffffff'); cv.rect(x + 6, y + 5, 5, 2, '#ffffff'); cv.rect(x + 3, y + 9, 12, 1, '#dcecf7'); }
  else { cv.disc(x + w - 5, y + 6, 4, '#fff2c4'); cv.disc(x + w - 7, y + 5, 3, sky[0]); for (let k = 0; k < 9; k++) cv.px(x + ri(r, 1, w - 16), y + ri(r, 1, 12), '#cfd3ff'); }
  // Karachi: flats, a tower, a minaret.
  const b = day ? '#8fb0c9' : '#1b1838', b2 = day ? '#7699b6' : '#120f28', lit = day ? '#d9ecf7' : '#ffcf73';
  for (const [bx, bw, bh, col] of [[0, 8, 13, b], [7, 6, 19, b2], [12, 9, 10, b], [20, 7, 24, b2], [26, 8, 14, b]]) { if (bx >= w) continue; const ww = Math.min(bw, w - bx); cv.rect(x + bx, y + h - bh, ww, bh, col); for (let j = 2; j < bh - 1; j += 3) for (let i = 1; i < ww - 1; i += 2) if (r() < 0.5) cv.px(x + bx + i, y + h - bh + j, lit); }
  cv.rect(x + 23, y + h - 29, 1, 5, b2); cv.px(x + 23, y + h - 30, '#ff5b5b');
}
function bigWindow(cv, c, x, y, w, h) {
  const [hi, wood, lo] = ['#c98a56', '#a4693f', '#6d4025'];
  cv.rect(x - 1, y - 1, w + 2, h + 2, lo); cv.rect(x, y, w, h, wood); cv.rect(x, y, w, 1, hi); windowView(cv, c, x + 2, y + 2, w - 4, h - 3);
  cv.rect(x + (w >> 1) - 1, y + 1, 2, h - 1, wood); cv.rect(x + (w >> 1) - 1, y + 1, 1, h - 1, hi); cv.rect(x + 2, y + 13, w - 4, 1, wood);
  // Curtains tied back, on a brass rail.
  for (const [cx, dir] of [[x - 6, 1], [x + w + 5, -1]]) for (let j = 0; j < h + 4; j++) {
    const cw = j < 20 ? 9 - Math.round((j / 20) * 4) : 5 + Math.round(((j - 20) / (h - 16)) * 2), a = dir > 0 ? cx : cx - cw + 1;
    cv.rect(a, y - 2 + j, cw, 1, j === 20 ? '#a92c2c' : '#f0b13c'); if (j !== 20) for (let k = 1; k < cw; k += 3) cv.px(a + k, y - 2 + j, '#c98620'); cv.px(dir > 0 ? a + cw - 1 : a, y - 2 + j, '#ffd67c');
  }
  cv.rect(x - 6, y - 4, w + 12, 1, '#ffd67c'); cv.rect(x - 6, y - 3, w + 12, 1, '#a86d16'); for (const k of [x - 7, x + w + 6]) cv.rect(k, y - 5, 2, 4, '#ffd67c');
  cv.rect(x - 3, y + h, w + 6, 3, wood); cv.rect(x - 3, y + h, w + 6, 1, hi); cv.rect(x - 2, y + h + 3, w + 4, 1, lo);
}
function sofa(cv, x, g, w) {
  const [hi, col, lo, dk] = ['#4db3a6', '#2c8b84', '#1c6664', '#0f4144'];
  for (const k of [3, w - 6]) { cv.rect(x + k, g - 3, 3, 4, '#6d4025'); cv.px(x + k, g - 3, '#a4693f'); }
  cv.rect(x + 5, g - 29, w - 10, 20, dk); cv.rect(x + 7, g - 30, w - 14, 1, dk); cv.rect(x + 6, g - 28, w - 12, 18, col); cv.rect(x + 7, g - 29, w - 14, 1, hi);
  for (let j = 0; j < 2; j++) for (let i = 0; i < Math.floor((w - 16) / 8); i++) { const bx = x + 11 + i * 8 + (j ? 4 : 0); if (bx > x + w - 10) continue; cv.rect(bx, g - 24 + j * 6, 2, 2, lo); cv.px(bx, g - 24 + j * 6, dk); cv.px(bx - 1, g - 25 + j * 6, hi); }
  cv.rect(x + 4, g - 11, w - 8, 9, dk); cv.rect(x + 5, g - 11, w - 10, 5, col); cv.rect(x + 5, g - 11, w - 10, 1, hi); cv.rect(x + 5, g - 6, w - 10, 3, lo); cv.rect(x + (w >> 1), g - 11, 1, 5, lo);
  for (const ax of [x, x + w - 8]) { cv.rect(ax, g - 18, 8, 16, dk); cv.rect(ax + 1, g - 19, 6, 1, dk); cv.rect(ax + 1, g - 18, 6, 15, col); cv.rect(ax + 1, g - 18, 6, 2, hi); cv.rect(ax + 2, g - 14, 4, 10, lo); cv.rect(ax + 2, g - 14, 4, 1, dk); }
}
// An ajrak: the block-printed shawl of Sindh, thrown over the arm of the sofa.
function ajrak(cv, x, y, w, h) {
  cv.rect(x, y, w, h, '#9e1f2c'); cv.rect(x, y, w, 1, '#c94450');
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const a = (i + j) % 4, b = (i - j + 40) % 4; if (!a && !b) cv.px(x + i, y + j, '#fff3d6'); else if (a === 2 && b === 2) cv.px(x + i, y + j, '#1f2f6b'); }
  cv.rect(x, y + h - 2, w, 1, '#1f2f6b'); for (let i = 0; i < w; i += 2) cv.px(x + i, y + h, '#fff3d6');
}
function frame(cv, x, y, w, h, back, draw) { cv.rect(x + 1, y + 1, w, h, 'rgba(0,0,0,.22)'); cv.rect(x, y, w, h, '#a86d16'); cv.rect(x, y, w, 1, '#ffd67c'); cv.rect(x, y, 1, h, '#ffd67c'); cv.rect(x + 2, y + 2, w - 4, h - 4, back); draw(x + 2, y + 2); }
const BULBS = ['#ffd34d', '#ff6f91', '#6fe0c8', '#ffa14d'];
// Fairy lights in swags; every third one twinkles together.
function lights(cv, x, y, w) {
  const sets = [0, 1, 2].map(() => B.canvas()), n = Math.round(w / 34), at = i => y + Math.round(Math.sin((((i / w) * n) % 1) * Math.PI) * 5);
  for (let i = 0; i < w; i++) cv.px(x + i, at(i), '#3a2418');
  for (let i = 4, k = 0; i < w - 2; i += 6, k++) { const col = BULBS[k % 4], by = at(i) + 1; cv.px(x + i, by, '#3a2418'); cv.rect(x + i, by + 1, 2, 2, col); cv.px(x + i, by + 1, '#ffffff'); sets[k % 3].rect(x + i - 1, by, 4, 4, col); }
  return sets.map((s, i) => `<g class="tw" style="animation-delay:-${i * 0.9}s">${B.px(s)}</g>`).join('');
}
const LEAF = ['#2a7a48', '#3f9a58', '#6fc27a'];
function plant(cv, r, x, g, tall = 17) {
  for (let k = 0; k < 9; k++) { const a = -1.1 + (k / 8) * 2.2, len = tall - Math.abs(a) * 5, col = LEAF[k % 3]; for (let s = 0; s < len; s++) { const px = Math.round(x + 5 + Math.sin(a) * s * 0.75), py = Math.round(g - 8 - Math.cos(a * 0.7) * s + (s * s) / (tall * 3)); cv.rect(px, py, s > len * 0.35 && s < len * 0.85 ? 3 : 2, 1, col); } }
  D.pot(cv, x, g, 11, 9);
}

function living(cv, c, x, y, w) {
  const g = room(cv, c, x, y, w, ROOMS.living), box = [x, y, x + w, g - 15], ww = c.phone ? 30 : 34, wx = x + 8, wy = y + 15, wh = 28;
  if (!c.day) { glow(cv, wx + (ww >> 1), wy + 20, 30, '#a8506a', box); }
  let svg = lights(cv, x, y + 1, w);
  bigWindow(cv, c, wx, wy, ww, wh);
  // Whoever's on the sill sits in front of the panes, tail over the edge.
  K.behind(cv, 'ginger', wx + 2, wy + wh - 23);
  const ty = wy + wh, ink = K.COATS.ginger;
  svg += sway('tail', wx + 9, ty - 1, ink, [
    ['..oooo..', '..offo..', '..offo..', '..otto..', '..offo..', '..offo..', '...offo.', '...otto.', '....offo', '....offo', '.....oo.'],
    ['..oooo..', '..offo..', '..offo..', '..otto..', '..offo..', '..offo..', '.offo...', '.otto...', 'offo....', 'offo....', '.oo.....'],
  ]);
  plant(cv, c.r, x + 3, g + 1, 13);
  // Dinner.
  const bx = x + 20; cv.rect(bx + 2, g - 4, 9, 1, '#9a6234'); cv.rect(bx + 4, g - 5, 5, 1, '#9a6234'); for (const [i, j] of [[3, 4], [5, 5], [7, 4], [9, 4]]) cv.px(bx + i, g - j, '#d39d66'); cv.rect(bx, g - 3, 13, 3, '#e2483d'); cv.rect(bx, g - 3, 13, 1, '#ff8a7c'); cv.rect(bx + 1, g, 11, 1, '#a92c2c'); cv.rect(bx + 5, g - 2, 3, 1, '#fff3d6');

  const sw = c.phone ? 58 : 62, sx = x + w - sw - 1;
  // Pictures above the sofa: a fish, the sea at Clifton, a heart.
  const fx = wx + ww + (c.phone ? 9 : 11), fy = y + 12;
  frame(cv, fx, fy + 3, 15, 12, '#fff3d6', (a, b) => B.icon(cv, 'fish', a + 1, b + 1));
  frame(cv, fx + 17, fy, 18, 16, '#ffb27d', (a, b) => { cv.rect(a, b + 4, 14, 3, '#ff8a6b'); cv.disc(a + 9, b + 5, 2, '#fff2c4'); cv.rect(a, b + 7, 14, 5, '#2f7fa0'); cv.rect(a + 7, b + 8, 5, 1, '#ffe0a0'); cv.rect(a + 8, b + 10, 3, 1, '#ffe0a0'); cv.rect(a + 2, b + 8, 3, 1, '#7fc4d8'); });
  frame(cv, fx + 37, fy + 3, 12, 12, '#ffd9e2', (a, b) => B.icon(cv, 'heart', a, b + 1));
  // A rug, then the sofa and the two of them on it.
  cv.rect(sx + 2, g + 1, sw - 4, 4, '#a92c2c'); cv.rect(sx + 2, g + 1, sw - 4, 1, '#d6504a'); for (let i = 3; i < sw - 8; i += 6) { cv.rect(sx + 2 + i, g + 2, 3, 1, '#ffc857'); cv.px(sx + 3 + i, g + 3, '#ffc857'); } for (const k of [sx, sx + sw - 2]) for (const j of [1, 3]) cv.rect(k, g + j, 2, 1, '#fff3d6');
  sofa(cv, sx, g, sw);
  ajrak(cv, sx + sw - 8, g - 20, 8, 12);
  const seat = g - 9, ax = sx + (c.phone ? 5 : 7), nx = sx + (c.phone ? 20 : 23);
  K.nap(cv, 'cream', nx, seat - 18); K.sit(cv, 'billo', ax - 1, seat - 24, null);
  svg += K.blinking(B, 'billo', ax - 1, seat - 24);
  const z = (zx, zy, s, cls) => { const q = B.canvas(); q.rect(zx, zy, s, 1, '#ffffff'); for (let i = 1; i < s - 1; i++) q.px(zx + s - 1 - i, zy + i, '#ffffff'); q.rect(zx, zy + s - 1, s, 1, '#ffffff'); return `<g class="${cls}">${B.px(q)}</g>`; };
  return svg + z(nx + 24, seat - 20, 4, 'zz') + z(nx + 28, seat - 25, 5, 'zz late');
}

// ---------- study ----------
function computer(cv, x, g) {
  const [hi, body, lo] = ['#f6efdc', '#ddd2b8', '#a89a7c'];
  cv.rect(x + 8, g - 3, 16, 3, lo); cv.rect(x + 6, g - 1, 20, 1, body);
  cv.rect(x, g - 27, 32, 24, '#6b5f48'); cv.rect(x + 1, g - 26, 30, 22, body); cv.rect(x + 1, g - 26, 30, 1, hi); cv.rect(x + 1, g - 26, 1, 22, hi); cv.rect(x + 1, g - 5, 30, 1, lo);
  cv.rect(x + 3, g - 24, 26, 16, '#5b5038'); cv.rect(x + 4, g - 23, 24, 14, '#0c2a22'); for (let j = 1; j < 14; j += 2) cv.rect(x + 4, g - 23 + j, 24, 1, '#0f342a');
  cv.rect(x + 25, g - 7, 3, 1, '#58d68d'); for (const k of [4, 7, 10]) cv.rect(x + k, g - 7, 2, 1, lo);
}
function books(cv, r, x, y, w) {
  const cols = ['#d6504a', '#f0b13c', '#2f8f8a', '#8a5fc0', '#fff3d6', '#e07a3c', '#4a86c8'];
  for (let i = 0; i < w - 1;) { const bw = Math.min(ri(r, 2, 3), w - i), bh = ri(r, 7, 10), col = pick(r, cols); cv.rect(x + i, y - bh, bw, bh, col); cv.rect(x + i, y - bh + 2, bw, 1, 'rgba(0,0,0,.28)'); cv.px(x + i, y - bh, '#ffffff'); i += bw; }
}
function shelf(cv, x, y, w) { cv.rect(x, y, w, 2, '#a4693f'); cv.rect(x, y, w, 1, '#c98a56'); cv.rect(x, y + 2, w, 1, 'rgba(0,0,0,.25)'); for (const k of [4, w - 6]) { cv.rect(x + k, y + 2, 2, 3, '#6d4025'); } }
// A goldfish bowl. The fish swims in the returned layer.
function bowl(cv, x, y) {
  const wat = ['#8fd8ea', '#66bfd8'];
  for (let j = 0; j < 15; j++) { const half = Math.min(9, Math.round(Math.sqrt(Math.max(0, 81 - (j - 7) * (j - 7) * 1.25)))) + (j < 2 ? -1 : 0); cv.rect(x + 9 - half, y - 15 + j, half * 2, 1, '#d5f2f8'); if (j > 2 && j < 14) cv.rect(x + 10 - half, y - 15 + j, half * 2 - 2, 1, wat[j > 9 ? 1 : 0]); }
  cv.rect(x + 5, y - 3, 8, 1, '#f0c98a'); cv.rect(x + 12, y - 8, 1, 5, '#3f9a58'); cv.rect(x + 13, y - 6, 1, 3, '#6fc27a'); cv.rect(x + 3, y - 11, 1, 4, '#ffffff'); cv.rect(x + 4, y - 16, 10, 1, '#eefafd');
  const f = B.canvas(); K.put(f, ['.aa..a', 'akaaaa', '.aaa.a'], x + 4, y - 9, { a: '#ff8a3c', k: DARK });
  return `<g class="fish">${B.px(f)}</g>`;
}
function yarn(cv, x, y) { cv.disc(x + 4, y + 4, 4, '#ff6f91'); for (const [a, b, n] of [[2, 1, 4], [1, 3, 5], [2, 5, 5], [4, 7, 3]]) cv.rect(x + a, y + b, n, 1, '#c43d6a'); cv.rect(x + 2, y + 2, 2, 1, '#ffc0d0'); }

function study(cv, c, x, y, w) {
  const g = room(cv, c, x, y, w, ROOMS.study), box = [x, y, x + w, g - 15], desk = g - 15;
  let svg = '';
  // Bunting.
  const n = Math.round(w / 40); for (let i = 0; i < w; i++) cv.px(x + i, y + 1 + Math.round(Math.sin((((i / w) * n) % 1) * Math.PI) * 4), DARK);
  for (let i = 3, k = 0; i < w - 5; i += 8, k++) { const by = y + 2 + Math.round(Math.sin(((((i + 2) / w) * n) % 1) * Math.PI) * 4); for (let j = 0; j < 3; j++) cv.rect(x + i + j, by + j, 5 - 2 * j, 1, ['#ffc53d', '#ff6f91', '#fff3d6', '#5fd0b0'][k % 4]); }
  const dx = x + 3, dw = c.phone ? 49 : 52, crt = dx + 3;
  if (!c.day) { glow(cv, crt + 16, desk - 15, 28, '#3f7184', box); glow(cv, dx + dw - 6, desk - 12, 20, '#58757a', box, 1.1); glow(cv, dx + dw - 6, desk - 12, 12, '#93916a', box, 0.9); }
  // The desk: drawers on the right, a dark gap for your knees.
  cv.rect(dx + 2, desk + 2, dw - 4, 15, '#4a2a18'); cv.rect(dx + 2, desk + 2, 4, 15, '#8d5733'); cv.rect(dx + 2, desk + 2, 1, 15, '#a4693f'); cv.rect(dx + dw - 21, desk + 2, 19, 15, '#8d5733'); cv.rect(dx + dw - 21, desk + 2, 1, 15, '#a4693f');
  for (const j of [4, 10]) { cv.rect(dx + dw - 19, desk + j, 15, 5, '#6d4025'); cv.rect(dx + dw - 18, desk + j + 1, 13, 3, '#a4693f'); cv.rect(dx + dw - 13, desk + j + 2, 3, 1, '#ffd67c'); }
  cv.rect(dx, desk, dw, 3, '#a4693f'); cv.rect(dx, desk, dw, 1, '#c98a56'); cv.rect(dx, desk + 2, dw, 1, '#6d4025');
  computer(cv, crt, desk);
  // Its face is typed: three characters, pleased to see you.
  svg += `<g class="open">${B.ascii(['^.^'], (crt + 8) * CELL, (desk - 20) * CELL, { fill: '#7dffb0' })}</g><g class="shut">${B.ascii(['-.-'], (crt + 8) * CELL, (desk - 20) * CELL, { fill: '#7dffb0' })}</g>`;
  // Warmest seat in the house.
  K.nap(cv, 'calico', crt - 1, desk - 44);
  // Lamp, and a cup of chai.
  const lx = dx + dw - 9; cv.rect(lx - 2, desk - 1, 9, 1, '#a92c2c'); cv.rect(lx + 2, desk - 13, 1, 12, '#c98a56'); for (let j = 0; j < 7; j++) cv.rect(lx - 1 - (j >> 1), desk - 19 + j, 7 + (j >> 1) * 2, 1, j < 6 ? '#e2483d' : '#ffd9a0'); cv.rect(lx, desk - 18, 1, 5, '#ff8a7c'); cv.rect(lx - 1, desk - 12, 7, 1, '#fff2c4');
  const mx = c.phone ? lx - 5 : lx - 7; cv.rect(mx, desk - 5, 5, 5, '#fff3d6'); cv.rect(mx, desk - 5, 5, 1, '#b8703a'); cv.px(mx + 5, desk - 4, '#fff3d6'); cv.px(mx + 5, desk - 2, '#fff3d6'); cv.px(mx + 6, desk - 3, '#fff3d6'); cv.rect(mx + 1, desk - 3, 3, 1, '#e2483d');
  svg += `<g shape-rendering="crispEdges">${[0, 1].map(i => `<rect class="steam" x="${(mx + 1 + i * 2) * CELL}" y="${(desk - 8) * CELL}" width="3" height="6" fill="#fff6e0" style="animation-delay:-${i * 1.4}s"/>`).join('')}</g>`;

  // Shelves: books, a trophy, a fishbowl, and a plant that's been left alone too long.
  const hx = dx + dw + (c.phone ? 4 : 7), hw = x + w - hx - 3, hy = g - 31;
  shelf(cv, hx, hy, hw);
  books(cv, c.r, hx + 1, hy, c.phone ? 12 : 18);
  svg += bowl(cv, hx + (c.phone ? 15 : 20), hy);
  const tx = hx + hw - 10; if (!c.phone) B.icon(cv, 'trophy', tx - 11, hy - 11); D.pot(cv, tx, hy, 8, 6); D.trail(cv, c.r, tx, hy - 8, 8, 15);
  if (!c.phone) frame(cv, hx + 4, y + 10, 13, 12, '#ffe9c4', (a, b) => B.icon(cv, 'paw', a, b));
  // The box is empty. It is not empty.
  const bx = x + w - 31;
  if (!c.phone) {
    cv.rect(bx, g - 14, 30, 2, '#7a4f2c'); K.head(cv, 'grey', bx + 4, g - 28); cv.rect(bx, g - 12, 30, 14, '#c08a55'); cv.rect(bx, g - 12, 30, 1, '#e0ae78'); cv.rect(bx + 27, g - 11, 3, 13, '#a06f40'); cv.rect(bx, g + 1, 30, 1, '#7a4f2c');
    cv.rect(bx - 3, g - 13, 4, 2, '#d39d66'); cv.rect(bx + 29, g - 13, 4, 2, '#a06f40'); for (const k of [7, 17]) { cv.rect(bx + k, g - 13, 5, 4, K.COATS.grey.o); cv.rect(bx + k + 1, g - 13, 3, 3, K.COATS.grey.l); }
    B.icon(cv, 'fish', bx + 10, g - 7, '#7a4f2c');
  }
  // Pouncing at a ball of yarn, which is getting away.
  const px = c.phone ? hx - 3 : bx - 36, yx = px - 8;
  svg += sway('wag', px + 28, g - 22, K.COATS.cocoa, [
    ['.oo.....', 'ollo....', 'ollo....', 'offo....', '.offo...', '..ofto..', '..offfo.', '...ofto.', '...offo.', '....fff.'],
    ['.....oo.', '....ollo', '....ollo', '....offo', '...offo.', '..ofto..', '..offo..', '..offfo.', '...offo.', '....fff.'],
  ]);
  K.pounce(cv, 'cocoa', px, g - 21, 'button');
  const ball = B.canvas(); yarn(ball, yx, g - 6);
  return `${svg}<g class="roll">${B.px(ball)}</g>`;
}

const flat = c => {
  const { cv, phone, W, M } = c, y = 9;
  let svg, h;
  if (phone) { const x = M + 6, w = W - M - 10 - x; svg = living(cv, c, x, y, w) + study(cv, c, x, y + H + 5, w); h = y + 2 * H + 5 + 5; }
  else { const x = M + 13, w1 = 106, w2 = 126; svg = living(cv, c, x, y, w1) + study(cv, c, x + w1 + 6, y, w2); h = y + H + 5; }
  return {
    h, svg, freeze: '.zz{opacity:1}.steam{opacity:.5}.tw{opacity:.25}',
    css: K.BLINK_CSS + '.tw{opacity:0;animation:tw 2.7s steps(3,end) infinite}@keyframes tw{50%{opacity:.45}}'
      + '.two{opacity:0}.tail,.wag{animation:one 2.8s steps(1,end) infinite}.wag{animation-duration:.8s}.two{animation-name:two}@keyframes one{50%{opacity:0}}@keyframes two{50%{opacity:1}}'
      + '.fish{animation:fish 5s steps(8,end) infinite}@keyframes fish{50%{transform:translate(12px,-6px)}}.roll{animation:roll 2.4s steps(4,end) infinite}@keyframes roll{50%{transform:translateX(-12px)}}'
      + '.zz{animation:zz 3.2s steps(6,end) infinite}.late{animation-delay:-1.4s}@keyframes zz{0%{opacity:0;transform:translateY(6px)}40%{opacity:1}100%{opacity:0;transform:translateY(-9px)}}'
      + '.steam{animation:steam 3.3s steps(8,end) infinite}@keyframes steam{0%{opacity:0;transform:none}25%{opacity:.8}100%{opacity:0;transform:translate(3px,-18px)}}',
  };
};

module.exports = () => B.floor('cat-flat', 'Inside Billo\'s flat: she sits on the sofa beside a sleeping cream kitten while a ginger one watches Karachi from the windowsill. In the study a calico naps on the computer, a grey kitten hides in a box and a brown one hunts a ball of yarn.', flat);
if (require.main === module) module.exports();
