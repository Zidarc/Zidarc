// The top of the building: Ali's name in rooftop letters with Billo keeping watch, and his flat right below.
// Edit INTRO, SITE and FACTS here; everything else is drawing.
const B = require('./building');
const D = require('./decor');
const S = require('./scene/scenes');
const M = require('./scene/cat-model');
const { buildFrames, cycle, BLINK_CSS } = require('./scene/stage');
const { CELL, SIGN, text, para, measure } = B;

const INTRO = 'Computer science student at FAST NUCES, Karachi. I build full-stack web apps, real-time systems and low-level C.';
const SITE = 'alihussain.codes';
const FACTS = [
  ['Writes', 'C, C++, TypeScript, JavaScript, Python'],
  ['Builds with', 'React, Node, Express, Supabase, Postgres'],
  ['Works on', 'Fedora KDE, VS Code, Git, Vite, Figma'],
  ['Making now', 'a real-time collaborative workspace'],
  ['Runs on', 'chai, lo-fi, late-night commits'],
];

// Billo sitting still: blinking, tail swinging over the edge she sits on. x, y: cell under her front paws.
// hang: false tucks the tail round her paws instead.
function sittingBillo(x, y, hang = true) {
  const F = buildFrames(null), tail = hang ? cycle('rb', F.tailH, 3.6) : cycle('rb', F.tailG, 5.2, [16, 1, 2, 1]), f = F.sitFront;
  return {
    svg: `<g transform="translate(${(x - M.OX) * CELL} ${(y - M.TOP) * CELL}) scale(${CELL})" shape-rendering="crispEdges">${f.body}<g class="hb">${f.blink}</g>${tail.body}</g>`,
    css: tail.css + BLINK_CSS, freeze: tail.freeze,
  };
}

function roof(c) {
  const { cv, W, phone, day, r, t } = c;
  const P = phone ? 90 : 84; // row of the parapet she sits on
  const sky = S.sky(S.rng(day ? 12 : 21), day), dx = phone ? -146 : 0;
  // Two rows of city behind the roof.
  const farCols = day ? ['#a3bfd6', '#acc6da', '#9ab8d1'] : ['#121728', '#151b2e', '#0f1322'], midCols = day ? ['#8aa5bd', '#94aec4', '#7f9cb6'] : ['#0d101b', '#10141f', '#0b0e18'];
  const far = S.skyline(W, P - 8, { r, minH: 10, maxH: 30, minW: 6, maxW: 14, cols: farCols, lit: 0.22, haze: day ? 0 : 0.15, lights: day && ['#c4d8e6'] });
  const mid = S.skyline(W, P + 2, { r, minH: 8, maxH: 24, minW: 14, maxW: 26, cols: midCols, lit: 0.28, tanks: true, lights: day && ['#bcd2e2', '#6f8da8'] });

  // Landmarks: Quaid's mausoleum in white marble, and Habib Bank Plaza.
  const far2 = B.canvas(), stone = day ? ['#eef3f5', '#ffffff', '#c5d2dc', '#8fa5b6'] : ['#2c3759', '#42507a', '#212a47', '#ffcf73'];
  const mazar = (cx, g) => {
    for (let j = 0; j <= 9; j++) { const half = Math.round(Math.sqrt(81 - (9 - j) * (9 - j))); far2.rect(cx - half, g - 28 + j, half * 2 + 1, 1, stone[0]); far2.rect(cx - half, g - 28 + j, Math.max(1, half - 3), 1, stone[1]); }
    far2.rect(cx, g - 31, 1, 3, stone[1]); far2.rect(cx - 11, g - 18, 23, 1, stone[1]);
    for (let j = 0; j < 17; j++) { const half = 10 + Math.floor(j / 5); far2.rect(cx - half, g - 17 + j, half * 2 + 1, 1, stone[0]); far2.rect(cx + half - 3, g - 17 + j, 4, 1, stone[2]); }
    for (let j = 0; j < 12; j++) { const half = Math.min(4, Math.floor(j * 0.8)); far2.rect(cx - half, g - 12 + j, half * 2 + 1, 1, stone[3]); }
    D.dither(far2, cx - 9, g - 6, 19, 6, stone[2], (_, j) => j * 0.4);
  };
  const plaza = (x, g) => { far2.rect(x, g - 48, 14, 48, stone[2]); far2.rect(x, g - 48, 3, 48, stone[0]); far2.rect(x + 3, g - 51, 8, 3, stone[2]); far2.rect(x + 6, g - 57, 1, 6, stone[2]); for (let k = 3; k < 46; k += 3) for (let i = 2; i < 13; i += 2) if (r() < 0.6) far2.px(x + i, g - 48 + k, day ? '#9fb4c4' : B.pick(r, t.cityLit)); };
  if (phone) mazar(91, P); else { mazar(172, P); plaza(262, P); }
  // Paper kites, and two crows on the sign.
  const kite = (x, y, n, cols) => { let s = ''; const k = B.canvas(); for (let j = -n; j <= n; j++) { const half = n - Math.abs(j); k.rect(x - half, y + j, half, 1, j < 0 ? cols[0] : cols[1]); k.rect(x, y + j, half + 1, 1, j < 0 ? cols[1] : cols[0]); } for (let j = 0; j < 9; j++) k.px(x + [0, 1, 1, 0, -1, -1, 0, 1, 1][j], y + n + 1 + j, cols[2]); s = B.px(k); return s; };
  const kites = phone ? [[22, 26, 5, ['#e2483d', '#ffd34d', '#fff3d6'], 'ka']] : [[180, 27, 6, ['#e2483d', '#ffd34d', '#fff3d6'], 'ka'], [104, 20, 4, ['#2fa07a', '#ff8fab', '#fff3d6'], 'kb']];

  // Roof clutter: water tank on its stand, a dish, an aerial and the washing line.
  const tank = (x, y) => {
    cv.rect(x + 1, y - 5, 1, 5, '#2a2422'); cv.rect(x + 14, y - 5, 1, 5, '#2a2422'); cv.rect(x, y - 6, 16, 1, '#5a4a40');
    cv.rect(x + 1, y - 19, 14, 13, '#2c6da0'); cv.rect(x + 1, y - 19, 3, 13, '#4b93c8'); cv.rect(x + 12, y - 19, 3, 13, '#1c4a70');
    for (const k of [16, 12, 9]) cv.rect(x + 1, y - k, 14, 1, '#1f557f');
    cv.rect(x + 3, y - 21, 10, 2, '#4b93c8'); cv.rect(x + 6, y - 22, 4, 1, '#2c6da0');
  };
  const dish = (x, y) => {
    cv.rect(x + 3, y - 5, 1, 5, '#6b7080');
    [[0, 3], [0, 5], [1, 6], [2, 6], [3, 6], [5, 4]].forEach(([o, w], i) => cv.rect(x + o, y - 12 + i, w, 1, i % 2 ? '#c3c9d4' : '#dfe4ec'));
    cv.rect(x + 5, y - 11, 3, 1, '#6b7080'); cv.px(x + 8, y - 12, '#e2483d');
  };
  const aerial = (x, y) => { cv.rect(x, y - 24, 1, 24, '#59606e'); [[9, 23], [7, 20], [5, 17]].forEach(([w, k]) => cv.rect(x - (w >> 1), y - k, w, 1, '#59606e')); };

  const w0 = phone ? 3 : 8, size = phone ? SIGN.xl : SIGN.xxl, name = 'Ali Hussain';
  const nameW = measure(name, 'sign', size), nx = phone ? 180 - nameW / 2 : 66, ny = phone ? 152 : 176;
  // The letters stand on a beam held up by struts.
  const bx = Math.round(nx / CELL) - 3, bw = Math.round(nameW / CELL) + 6, by = Math.round(ny / CELL) + 1;
  for (let x = bx + 4; x < bx + bw; x += 17) {
    cv.rect(x, by, 1, P - by, '#5d4a44');
    for (let k = 0; k < P - by; k++) if (x + 17 < bx + bw) cv.px(x + Math.round((k / (P - by)) * 17), by + k, '#40322f');
  }
  cv.rect(bx, by, bw, 1, '#a07a5a'); cv.rect(bx, by + 1, bw, 1, '#5d4a44');
  const crow = (x, y, f) => { const k = ['.kk...', 'okk...', '.kkkk.', '..kkkk', '...k..']; k.forEach((l, j) => [...l].forEach((q, i) => { if (q !== '.') crows.px(x + (f ? 5 - i : i), y - 5 + j, q === 'o' ? '#8a90a0' : day ? '#2b2f3d' : '#05060b'); })); };
  const crows = B.canvas(), capY = Math.round((ny - ((size * 75) / 1400) * 10) / CELL);
  crow(Math.round((nx + measure('Ali ', 'sign', size)) / CELL), capY, true); if (!phone) crow(Math.round((nx + measure('Ali Hussa', 'sign', size)) / CELL) + 14, capY + 4, false);
  if (phone) { tank(7, P); aerial(102, P); } else { tank(236, P); dish(186, P); aerial(259, P); }

  // Parapet.
  const base = B.canvas(), intro = para(INTRO, phone ? c.L : c.L + 12, (P + 13) * CELL, phone ? 306 : 540, { size: phone ? 16 : 18, lh: phone ? 23 : 26, fill: t.text });
  const siteY = intro.end + (phone ? 38 : 40), h = Math.ceil(siteY / CELL) + (phone ? 8 : 9);
  B.neighbours(base, c, h, P + 6); B.wall(base, c, h, P);
  B.slab(base, c, P);
  const plateW = Math.round((measure(SITE, 'sign', SIGN.s) + 30) / CELL), plate = B.canvas(), px0 = Math.round((phone ? c.L : c.L + 12) / CELL), py0 = Math.round(siteY / CELL) - 9;
  B.board(plate, px0, py0, plateW, 13, B.PAINT.gold);

  const billo = sittingBillo(phone ? 62 : 214, P, !phone);
  const letters = day ? { fg: '#b5262c', lo: '#5f1216' } : { fg: '#ffd36b', lo: '#8f3f14' };
  // One letter has a loose wire.
  const before = measure('Ali Hus', 'sign', size), d = (size * 75) / 1400;
  const sign = B.lettering('Ali Hus', nx, ny, size, letters) + `<g${day ? '' : ' class="loose"'}>${B.lettering('s', nx + before, ny, size, letters)}</g>`
    + B.lettering('ain', nx + before + measure('s', 'sign', size), ny, size, letters);
  return {
    open: true, h, defs: sky.defs, freeze: billo.freeze,
    css: `${sky.css}${billo.css}.ka{animation:kite 7s ease-in-out infinite}.kb{animation:kite 9s ease-in-out -4s infinite}@keyframes kite{25%{transform:translate(9px,-6px)}50%{transform:translate(15px,3px)}75%{transform:translate(3px,6px)}}.loose{animation:loose 9s steps(1,end) infinite}@keyframes loose{0%,82%,86%,91%,100%{opacity:1}80%,84%,88%{opacity:.25}}`,
    under: `<g transform="translate(${dx * CELL} 0)">${sky.svg}</g><rect y="240" width="${W * CELL}" height="${h * CELL - 240}" fill="${t.sky[4]}"/>
<g transform="scale(3)" shape-rendering="crispEdges">${far}${mid}</g>${B.px(far2)}${kites.map(([x, y, n, cols, cls]) => `<g class="${cls}">${kite(x, y, n, cols)}</g>`).join('')}${B.px(base)}`,
    svg: `${sign}${B.px(crows)}${B.px(plate)}${B.lettering(SITE, px0 * CELL + 15, (py0 + 9) * CELL - 2, SIGN.s, B.PAINT.gold)}${intro.svg}${billo.svg}`,
  };
}

// Ali's flat: a look through the window at the desk, facts beside it.
function flat(c) {
  const { cv, phone, t, L } = c;
  const gx = Math.round(L / CELL), rw = phone ? 102 : 90, rh = 44, x = gx, y = 11;
  cv.rect(x - 2, y - 2, rw + 4, rh + 4, '#3b2418'); cv.rect(x - 2, y - 2, rw + 4, 1, '#6b4630');
  cv.rect(x, y, rw, rh, '#d69a55'); cv.rect(x, y, rw, 9, '#c4874a'); cv.rect(x, y + rh - 9, rw, 9, '#7c4a2c'); cv.rect(x, y + rh - 9, rw, 1, '#a0683f');
  for (let k = 6; k < rw; k += 13) cv.rect(x + k, y + rh - 8, 1, 8, '#6b3e24');
  D.dither(cv, x, y + 9, rw, 8, '#c4874a', (_, j) => 0.85 - j * 0.85); D.dither(cv, x, y + rh - 14, rw, 5, '#b8743c', (_, j) => 0.15 + j * 0.5); D.dither(cv, x, y + rh - 4, rw, 4, '#5a3420', (_, j) => 0.2 + j * 0.5);
  // Shelf of books, poster, lamp.
  cv.rect(x + 5, y + 14, 26, 1, '#5a3420'); cv.rect(x + 5, y + 24, 26, 1, '#5a3420');
  const books = ['#a92c2c', '#12666a', '#f0b13c', '#63294f', '#f3e2bd', '#24603a'];
  for (const sy of [14, 24]) for (let k = 0, i = sy; k < (sy === 14 ? 24 : 17); i++) { const w = 2 + (i % 2), h = 5 + ((i * 5) % 3); cv.rect(x + 6 + k, y + sy - h, w, h, books[i % 6]); cv.rect(x + 6 + k, y + sy - h, 1, h, B.pick(c.r, books)); k += w; }
  B.icon(cv, 'heart', x + 24, y + 18, '#a92c2c');
  // Desk with a big monitor, laptop, chai.
  const dx = x + 38, dy = y + 30;
  cv.rect(dx, dy, 48, 2, '#5a3420'); cv.rect(dx, dy, 48, 1, '#7c4d30'); cv.rect(dx + 2, dy + 2, 2, 12, '#43261a'); cv.rect(dx + 44, dy + 2, 2, 12, '#43261a'); cv.rect(dx + 31, dy + 2, 13, 8, '#4d2c1c'); cv.rect(dx + 36, dy + 5, 3, 1, '#d69a55');
  cv.rect(dx + 6, dy - 19, 29, 17, '#17151d'); cv.rect(dx + 7, dy - 18, 27, 15, '#1c2b3a'); cv.rect(dx + 18, dy - 2, 5, 2, '#17151d');
  [[1, 7, '#ff8fab'], [3, 11, '#9fe0c0'], [3, 15, '#f7ecd4'], [5, 9, '#ffc857'], [5, 13, '#7fb6e6'], [3, 5, '#ff8fab'], [1, 3, '#f7ecd4']].forEach(([o, w, col], i) => cv.rect(dx + 8 + o, dy - 17 + i * 2, w, 1, col));
  cv.rect(dx + 40, dy - 4, 5, 4, '#f3e2bd'); cv.rect(dx + 45, dy - 3, 1, 2, '#f3e2bd'); cv.rect(dx + 40, dy - 4, 5, 1, '#8a5a34');
  // Chair, plant and a framed print.
  cv.rect(dx + 12, dy + 1, 13, 7, '#a92c2c'); cv.rect(dx + 12, dy + 1, 13, 1, '#c94a44'); cv.rect(dx + 17, dy + 8, 3, 4, '#2a2a34'); cv.rect(dx + 12, dy + 12, 13, 1, '#2a2a34');
  cv.rect(x + 9, y + rh - 13, 9, 8, '#a5694c'); cv.rect(x + 8, y + rh - 14, 11, 2, '#c58a6a');
  for (let k = 0; k < 16; k++) cv.rect(x + 12 + B.ri(c.r, -5, 4), y + rh - 15 - B.ri(c.r, 0, 6), B.ri(c.r, 2, 3), 2, B.pick(c.r, ['#24603a', '#347a4c', '#1c4c2e']));
  cv.rect(x + rw - 15, y + 7, 11, 13, '#5a3420'); cv.rect(x + rw - 14, y + 8, 9, 11, '#12666a'); cv.rect(x + rw - 12, y + 13, 5, 6, '#141419'); cv.px(x + rw - 12, y + 12, '#141419'); cv.px(x + rw - 8, y + 12, '#141419');
  // Sill and window bars.
  cv.rect(x - 4, y + rh + 1, rw + 8, 2, t.slabHi); cv.rect(x - 4, y + rh + 3, rw + 8, 1, t.slabLo);

  // Ceiling fan and steam.
  const fx = (x + 34) * CELL, fy = (y + 3) * CELL, steam = (dx + 42) * CELL;
  const extra = `<g shape-rendering="crispEdges"><rect x="${fx - 1}" y="${y * CELL}" width="3" height="9" fill="#5a3420"/><rect class="fan" x="${fx - 36}" y="${fy}" width="75" height="3" fill="#f3e2bd"/><rect x="${fx - 6}" y="${fy}" width="15" height="6" fill="#8a5a34"/>
${[0, 1.1, 2.2].map((s, i) => `<rect class="steam" x="${steam + (i % 2) * 6}" y="${(dy - 6) * CELL}" width="3" height="6" fill="#fff6e0" style="animation-delay:-${s}s"/>`).join('')}</g>`;

  const tx = phone ? L : (x + rw + 14) * CELL, maxW = c.R - tx;
  let ty = phone ? (y + rh + 13) * CELL : (y + 5) * CELL, facts = '';
  for (const [k, v] of FACTS) {
    const keyW = phone ? 96 : 102, p = para(v, tx + keyW, ty, maxW - keyW, { size: 16, lh: 22, fill: t.text });
    facts += text(k, tx, ty, { font: 'bold', size: 16, fill: t.gold }) + p.svg;
    ty = p.end + (phone ? 29 : 31);
  }
  return {
    h: Math.max(y + rh + 10, Math.ceil(ty / CELL) - 3), svg: extra + facts,
    css: '.fan{transform-box:fill-box;transform-origin:center;animation:fan .5s steps(2,end) infinite alternate}@keyframes fan{to{transform:scaleX(.3)}}.steam{animation:steam 3.3s ease-out infinite}@keyframes steam{0%{opacity:0;transform:none}25%{opacity:.8}100%{opacity:0;transform:translate(4px,-26px)}}',
    freeze: '.steam{opacity:.5}',
  };
}

module.exports = () => {
  B.floor('roof', `Ali Hussain. ${INTRO} Billo, a black pixel cat, sits on the roof of a Karachi apartment block next to his name in big letters. Portfolio: ${SITE}`, roof);
  B.floor('flat', `Inside Ali's flat. ${FACTS.map(([k, v]) => `${k}: ${v}`).join('. ')}.`, flat);
};
if (require.main === module) module.exports();
