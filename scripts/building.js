// Billo's building: the kit every floor of the profile is drawn with. The README stacks the floors edge to edge, so
// each one brings its own slice of wall, neighbours and drainpipe and they join up into one apartment block.
// Pixel art is drawn in cells (1 cell = 3px); text is placed in px on top.
const fs = require('fs');
const path = require('path');
const { rng, ri, pick } = require('./scene/scenes');
const D = require('./decor');
const { ascii, glyph, kitty, KITTY_CSS } = require('./ascii');

const ROOT = path.join(__dirname, '..');
const ASSETS = process.env.ASSETS_DIR || path.join(ROOT, 'assets');
const CELL = 3;

// ---------- the two times of day ----------
const NIGHT = {
  sky: ['#04050c', '#070a17', '#0b1022', '#10172e', '#161f3b'],
  city: '#0f1424', cityEdge: '#1c2338', cityLit: ['#ffcf73', '#f2b257', '#ffe3a1'], cityOdds: 0.16,
  wall: '#1f322f', wallHi: '#2c4540', wallLo: '#172725', speck: '#1a2b29',
  slab: '#51625c', slabHi: '#7b8d84', slabLo: '#101b1a', pipe: '#6b4a3a', pipeHi: '#8a6350', pipeLo: '#3f2a22',
  text: '#f7ecd4', soft: '#b9cbb8', gold: '#ffc857', pink: '#ff8fab', off: '#38504a',
  quoin: '#2a403c', brick: ['#4a2a25', '#54302a', '#402320', '#5c3830'], brickLo: '#371d1b', mortar: '#241513', chalk: '#8fb0a3',
};
const DAY = {
  sky: ['#4f98dc', '#62a6e4', '#78b5ea', '#90c4ef', '#aad3f2'],
  city: '#a9bfd0', cityEdge: '#c3d4e0', cityLit: ['#dcebf5', '#8fa9bd'], cityOdds: 0.4,
  wall: '#cddcc0', wallHi: '#e2ecd7', wallLo: '#b2c4a5', speck: '#c2d2b4',
  slab: '#e9e4d6', slabHi: '#fbf8ef', slabLo: '#93a489', pipe: '#a5694c', pipeHi: '#c58a6a', pipeLo: '#7b4932',
  text: '#1d2b24', soft: '#40564a', gold: '#7d4a00', pink: '#a81f4b', off: '#a9bb9d',
  quoin: '#dbe5cf', brick: ['#c97f5f', '#d38c6b', '#bd7254', '#dc9a78'], brickLo: '#a9614a', mortar: '#e6cdb4', chalk: '#5c7a66',
};
// Painted boards look the same day and night.
const PAINT = {
  red: { bg: '#a92c2c', edge: '#ffc857', lo: '#6e1a1e', fg: '#fff3d6' },
  teal: { bg: '#12666a', edge: '#f7d08a', lo: '#0a4246', fg: '#fff3d6' },
  gold: { bg: '#f0b13c', edge: '#7a3512', lo: '#a86d16', fg: '#3b160a' },
  plum: { bg: '#63294f', edge: '#ff9db5', lo: '#3f1731', fg: '#ffeaf0' },
  green: { bg: '#24603a', edge: '#ffe08a', lo: '#143d23', fg: '#fff3d6' },
};

// ---------- type ----------
// Letters are drawn as outlines, not <text>: fonts can't be loaded inside a README image, and embedded ones show up
// late or not at all. sign = Jersey 10 (pixel lettering), body/bold = Atkinson Hyperlegible Next (made for legibility).
const GLYPHS = JSON.parse(fs.readFileSync(path.join(__dirname, 'fonts', 'glyphs.json'), 'utf8'));
// Sign sizes that land the pixel font on whole pixels: 1.5, 2, 3, 4 and 6px per font pixel.
const SIGN = { s: 28, m: 37.333, l: 56, xl: 74.667, xxl: 112 };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const advance = (f, ch) => ch === ' ' ? f.space : f.glyphs[ch] ? f.glyphs[ch][0] : f.upm * 0.9;
const measure = (s, font, size) => [...String(s)].reduce((w, ch) => w + advance(GLYPHS[font], ch), 0) * size / GLYPHS[font].upm;
function text(s, x, y, { font = 'body', size = 16, fill, anchor } = {}) {
  const f = GLYPHS[font], w = measure(s, font, size), k = size / f.upm;
  if (anchor) x -= anchor === 'end' ? w : w / 2;
  let at = 0, out = '';
  for (const ch of String(s)) {
    if (f.glyphs[ch]) out += `<use href="#${font}${ch.codePointAt(0)}"${at ? ` x="${at}"` : ''}/>`;
    else if (ch !== ' ') out += `<text x="${at}" font-size="${f.upm * 0.8}" font-family="system-ui,sans-serif">${esc(ch)}</text>`; // a symbol the fonts lack
    at += advance(f, ch);
  }
  return `<g transform="translate(${+x.toFixed(1)} ${+y.toFixed(1)}) scale(${+k.toFixed(5)})" fill="${fill}">${out}</g>`;
}
// Definitions for every letter used in a piece of SVG.
const letterDefs = svg => [...new Set(svg.match(/#(?:sign|body|bold|asc)\d+/g))].map(id => {
  if (id.startsWith('#asc')) return `<path id="${id.slice(1)}" d="${glyph(id.slice(1))}"/>`;
  const [, font, code] = id.match(/#([a-z]+)(\d+)/);
  return `<path id="${font}${code}" d="${GLYPHS[font].glyphs[String.fromCodePoint(code)][1]}"/>`;
}).join('');
function wrap(s, maxW, font = 'body', size = 16) {
  const lines = [];
  let line = '';
  for (const word of String(s).split(' ')) {
    if (line && measure(`${line} ${word}`, font, size) > maxW) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  return [...lines, line];
}
const clip = (s, maxW, font = 'body', size = 16) => {
  if (measure(s, font, size) <= maxW) return s;
  let out = [...s];
  while (out.length && measure(out.join('') + '…', font, size) > maxW) out.pop();
  return out.join('').trimEnd() + '…';
};
// A wrapped paragraph; `end` is the baseline of its last line.
function para(s, x, y, maxW, { size = 16, lh = 23, font = 'body', fill, anchor } = {}) {
  const lines = wrap(s, maxW, font, size);
  return { svg: lines.map((l, i) => text(l, x, y + i * lh, { font, size, fill, anchor })).join(''), n: lines.length, end: y + (lines.length - 1) * lh };
}

// ---------- drawing ----------
// Like the scenes' canvas (cells in, one path per colour out), but later strokes always end up on top: a rect only
// joins an earlier path of its colour when nothing drawn since then overlaps it.
function canvas() {
  const layers = [];
  const cv = {
    rect(x, y, w, h, col) {
      if (w <= 0 || h <= 0) return;
      let i = layers.length - 1;
      const hits = l => l.rects.some(([a, b, c, d]) => x < a + c && a < x + w && y < b + d && b < y + h);
      while (i >= 0 && layers[i].col !== col && !hits(layers[i])) i--;
      if (i < 0 || layers[i].col !== col) layers.push({ col, rects: [[x, y, w, h]] });
      else layers[i].rects.push([x, y, w, h]);
    },
    px(x, y, col) { cv.rect(x, y, 1, 1, col); },
    disc(cx, cy, rad, col) { for (let y = -rad; y <= rad; y++) { const hw = Math.floor(Math.sqrt(rad * rad - y * y)); cv.rect(cx - hw, cy + y, hw * 2 + 1, 1, col); } },
    svg: () => layers.map(l => `<path fill="${l.col}" d="${l.rects.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h${-w}z`).join('')}"/>`).join(''),
  };
  return cv;
}

// ---------- structure ----------
// The neighbouring blocks that show either side of ours, and our wall with its floor slab and drainpipe.
function neighbours(cv, c, h, from = 0) {
  for (const x0 of [0, c.W - c.M]) {
    cv.rect(x0, from, c.M, h - from, c.t.city);
    for (let y = from + 12; y < h - 3; y += 16) cv.rect(x0, y, c.M, 1, c.t.cityEdge);
    for (let y = from + 2; y < h - 2; y += 4) for (let x = x0 + 1; x < x0 + c.M - 1; x += 3) if (c.r() < c.t.cityOdds) cv.rect(x, y, 1, 2, pick(c.r, c.t.cityLit));
  }
}
function wall(cv, c, h, from = 0) {
  const { t, W, M } = c, w = W - 2 * M;
  cv.rect(M, from, w, h - from, t.wall);
  for (let i = 0; i < (w * (h - from)) / 160; i++) cv.rect(ri(c.r, M + 2, W - M - 6), ri(c.r, from, h - 1), ri(c.r, 1, 3), 1, t.speck);
  D.quoins(cv, c, h, from);
  D.dither(cv, W - M - 5, from, 3, h - from, t.wallLo, i => 0.25 + i * 0.6); cv.rect(W - M - 2, from, 2, h - from, t.wallLo);
  const px = W - M - (c.phone ? 5 : 8);
  cv.rect(px, from, 1, h - from, t.pipeHi); cv.rect(px + 1, from, 1, h - from, t.pipe); cv.rect(px + 2, from, 1, h - from, t.pipeLo);
  for (let y = from + 12; y < h - 3; y += 36) { cv.rect(px - 1, y, 5, 2, t.pipe); cv.rect(px - 1, y, 5, 1, t.pipeHi); }
}
function slab(cv, c, y = 0) {
  const { t, W, M } = c;
  // A carved edge with little brackets under it, and the shade it throws on the wall.
  D.dither(cv, M, y + 5, W - 2 * M, 7, t.wallLo, (_, j) => 0.8 - j * 0.8);
  cv.rect(M - 1, y, W - 2 * M + 2, 1, t.slabHi); cv.rect(M - 1, y + 1, W - 2 * M + 2, 3, t.slab); cv.rect(M, y + 4, W - 2 * M, 1, t.slabLo);
  for (let x = M + 3; x < W - M - 3; x += 6) { cv.px(x, y + 2, t.slabLo); cv.px(x + 3, y + 2, t.slabHi); }
  for (let x = M + 9; x < W - M - 14; x += 24) { cv.rect(x, y + 4, 4, 2, t.slab); cv.rect(x, y + 6, 3, 1, t.slab); cv.rect(x + 4, y + 4, 1, 2, t.slabLo); cv.rect(x, y + 7, 3, 1, t.slabLo); }
}

// A hand-painted board: rim, body, bottom shade and two nails. Cells.
function board(cv, x, y, w, h, p) {
  cv.rect(x, y, w, h, p.lo);
  cv.rect(x, y, w, h - 1, p.edge); cv.rect(x + 1, y + 1, w - 2, h - 3, p.bg);
  cv.rect(x + 1, y + h - 3, w - 2, 1, p.lo);
  cv.px(x + 2, y + 2, p.edge); cv.px(x + w - 3, y + 2, p.edge);
}
// Sign lettering with a painted drop shade, one font pixel down and right.
function lettering(s, x, y, size, p, anchor) {
  const d = (size * 75) / 1400;
  return text(s, x + d, y + d, { font: 'sign', size, fill: p.lo, anchor }) + text(s, x, y, { font: 'sign', size, fill: p.fg, anchor });
}

// ---------- icons (pixel sprites; one letter per colour) ----------
const ICONS = {
  fish: ['...bbb..b', '.bbbbbb.b', 'bwkbbbbbb', 'bbbbbbbbb', '.bcccc..b', '...cc...b'],
  yarn: ['..pppp..', '.pqppqp.', 'pqppqppq', 'qppqppqp', 'ppqppqpp', 'pqppqppq', '.ppqppp.', '..pppp.p'],
  paw: ['.pp..pp.', '.pp..pp.', 'p......p', 'p.pppp.p', '.pppppp.', '.pppppp.', '..pppp..'],
  heart: ['.pp.pp.', 'pwppppp', 'ppppppp', '.ppppp.', '..ppp..', '...p...'],
  trophy: ['.ggggggg.', 'gGwgggggG', 'g.wgggg.g', '.gwggggG.', '..ggggG..', '...ggG...', '....g....', '....g....', '...ggG...', '..kkkkk..', '..kkkkk..'],
  // badges
  og: ['.r...r.', '.rr.rr.', '..r.r..', '..ggg..', '.gwggG.', '.gggGG.', '..gGG..'],
  streak: ['...r...', '..rr...', '..rrr.r', '.rrorrr', 'rrooorr', 'rogggor', '.rgggr.'],
  owl: ['n.....n', 'nnnnnnn', 'nwknwkn', 'nnnonnn', 'nmmmmmn', 'nmmmmmn', '.o...o.'],
  party: ['...y...', '...p...', '..ppp..', '..yyy..', '.ppppp.', '.yyyyy.', 'ppppppp'],
  secret: ['..vvv..', '.vwvvv.', 'vwvvvvv', 'vvvvvvv', '.vvvvv.', '..ggg..', '.ggggg.'],
  regular: ['...g...', '...g...', 'ggggggg', '.gwggg.', '..ggg..', '.gg.gg.', '.g...g.'],
};
const INK = {
  b: '#7fb6e6', c: '#4f8cc4', w: '#ffffff', k: '#2a1a12', p: '#ff6f91', q: '#c43d6a', g: '#ffc53d', G: '#c98a1c',
  r: '#e2483d', o: '#ff9a3d', n: '#8a6a4a', m: '#c9a67c', y: '#ffd34d', v: '#a274e0',
};
// off: every coloured cell drawn in one flat tone (an unfilled slot in a meter).
function icon(cv, name, x, y, off = null, ink = INK) {
  ICONS[name].forEach((row, r) => [...row].forEach((ch, i) => { if (ch !== '.') cv.px(x + i, y + r, off || ink[ch]); }));
}
const iconW = name => ICONS[name][0].length;

// ---------- output ----------
// How thick the bougainvillea is on each floor: it starts in a pot on the street and gives up near the shops.
const GROWTH = [[/^street/, 1], [/^board/, 0.95], [/^snake/, 0.8], [/^meters/, 0.7], [/^neighbours/, 0.55], [/^btn|^billo/, 0.42], [/^mural/, 0.3], [/^win-coast/, 0.24], [/^win-/, 0.16], [/^sign-wins/, 0.1]];
const file = (name, day, phone, still) => `${name}${day ? '-day' : ''}${phone ? '-phone' : ''}${still ? '-still' : ''}.svg`;
const px = (cv, attrs = '') => `<g transform="scale(${CELL})" shape-rendering="crispEdges"${attrs}>${cv.svg()}</g>`;

// Draws one floor four ways (night/day, desktop/phone) and writes assets/<name>*.svg. `title` says what's on it and
// doubles as the README's alt text. draw(c) gets { day, phone, still, W, M, L, R, t, r, cv } and returns
// { h (cells), svg, css, defs, open (no wall of its own), slices (cut the row into n equal images: name-1, name-2…) }.
// Floors that move get a -still copy as well, for people who ask for less motion (browsers don't tell an SVG image
// about that setting, so the README picks the file); `freeze` is the CSS that makes the frozen moment a good one.
function floor(name, title, draw, write = (f, s) => fs.writeFileSync(path.join(ASSETS, f), s)) {
  let moves = false;
  for (const still of [false, true]) for (const day of [false, true]) for (const phone of [false, true]) {
    const W = phone ? 120 : 280, M = phone ? 3 : 8;
    let seed = 7;
    for (const ch of name) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    // L and R are the px edges that content keeps to.
    const c = { day, phone, still, W, M, L: (M + (phone ? 4 : 10)) * CELL, R: (W - M - (phone ? 8 : 14)) * CELL, t: day ? DAY : NIGHT, r: rng(seed), cv: canvas() };
    const out = draw(c);
    // If any layout moves, all of them get a still copy, so the README can count on finding it.
    moves ||= `${out.css}${out.svg}`.includes('animation');
    if (still && !moves) return;
    const h = Math.ceil(out.h), back = canvas();
    if (!out.open) { neighbours(back, c, h); wall(back, c, h); }
    if (!out.open && !out.flush) slab(back, c);
    // On screens scaled to 125% or 150% the page shines through the joins between images as a hairline. Every join
    // therefore has an edge to hide it: a slab, or else a groove in the plaster.
    if (out.flush) { back.rect(M + (phone ? 4 : 9), 0, W - 2 * M - (phone ? 11 : 20), 1, c.t.wallLo); back.rect(M + (phone ? 4 : 9), 1, W - 2 * M - (phone ? 11 : 20), 1, c.t.wallHi); }
    for (let i = 1; i < (out.slices || 1); i++) { const x = (W * i) / out.slices; back.rect(x, 0, 1, h, c.t.wallLo); back.rect(x + 1, 0, 1, h, c.t.wallHi); }
    if (!out.open) D.vine(back, c, out.ground || h, 0, GROWTH.find(([re]) => re.test(name))?.[1] || 0, seed);
    const n = out.slices || 1, w = (W * CELL) / n, titles = [].concat(title);
    for (let i = 0; i < n; i++) {
      write(file(n > 1 ? `${name}-${i + 1}` : name, day, phone, still), `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h * CELL}" viewBox="${i * w} 0 ${w} ${h * CELL}">
<title>${esc(titles[i])}</title>
<style>${out.css || ''}${still ? `*{animation:none!important}${out.freeze || ''}` : ''}</style>
<defs>${letterDefs((out.under || '') + (out.svg || ''))}${out.defs || ''}</defs>
${px(back)}
${out.under || ''}${px(c.cv)}
${out.svg || ''}
</svg>
`);
    }
  }
}

module.exports = {
  ROOT, ASSETS, CELL, NIGHT, DAY, PAINT, SIGN, INK, ICONS, esc, measure, text, wrap, clip, para, letterDefs,
  neighbours, wall, slab, board, lettering, ascii, kitty, KITTY_CSS, icon, iconW, px, file, floor, canvas, rng, ri, pick,
};
