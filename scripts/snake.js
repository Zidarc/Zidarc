// The windows floor: the contribution grid as lit windows, with Platane/snk's snake going round switching them off.
// Usage (from the snake workflow): node scripts/snake.js dist/snake-raw.svg site
const fs = require('fs');
const path = require('path');
const B = require('./building');
const { CELL, SIGN, text, para } = B;

const [src, outDir] = process.argv.slice(2);
const raw = fs.readFileSync(src, 'utf8');
const [, attrs, inner] = raw.match(/<svg([^>]*)>([\s\S]*)<\/svg>\s*$/);
const [vx, vy, vw, vh] = attrs.match(/viewBox="([^"]+)"/)[1].trim().split(/[\s,]+/).map(Number);

const SNAKE = [
  '    __    __    __    ____    ',
  '   /  \\  /  \\  /  \\  / o  \\~< ',
  '~_/    \\/    \\/    \\/  ___/   ',
];
fs.mkdirSync(outDir, { recursive: true });
B.floor('snake', 'A year of contributions as the windows of the building, lit on the days Ali pushed something. A snake slithers across and switches them off one by one.', c => {
  const { cv, phone, day, t, L, R } = c, gx = Math.round(L / CELL), w = phone ? 102 : 240;
  const note = para('Every lit window is a day I pushed something. The snake switches them off.', L, 82, R - L, { size: 16, lh: 22, fill: t.soft });
  // The snake wanders a cell or two outside the grid: leave it room, but no more than it needs.
  const pad = 4, box = [vx - pad, vy - pad, vw + 2 * pad, vh + 2 * pad], top = Math.ceil(note.end / CELL) + 6, h = Math.ceil(((w - 4) * box[3]) / box[2]) + 4;
  const chalk = phone ? '' : B.ascii(SNAKE, R - SNAKE[0].length * 9, 14, { bold: true, fill: day ? '#b02a5c' : '#ff7d9c', paint: q => q === 'o' ? t.text : null });
  cv.rect(gx, top, w, h, '#0d1424'); cv.rect(gx, top, w, 1, '#2c3956'); cv.rect(gx - 1, top + h, w + 2, 2, t.slabHi); cv.rect(gx - 1, top + h + 2, w + 2, 1, t.slabLo);
  return {
    h: top + h + 10,
    svg: `${chalk}${text('A year of late nights', L, 58, { font: 'sign', size: SIGN.m, fill: t.text })}${note.svg}<svg x="${(gx + 2) * CELL}" y="${(top + 2) * CELL}" width="${(w - 4) * CELL}" height="${(h - 4) * CELL}" viewBox="${box.join(' ')}">${inner}</svg>`,
    // :root:root beats snk's own :root.
    css: ':root:root{--cb:#0000;--cs:#ff7d9c;--ce:#1b2740;--c0:#1b2740;--c1:#6b4a2a;--c2:#b5762f;--c3:#f2b257;--c4:#ffe3a1}',
    freeze: '.s,.u{display:none}',
  };
}, (f, s) => fs.writeFileSync(path.join(outDir, f), s));
console.log(`wrapped ${src} → ${outDir}`);
