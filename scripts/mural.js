// The mural: four typed Billos on a pastel wall, one for each thing she loves. It keeps its colours day and night, like
// the shop signs. Edit KITTIES to repaint it.
const B = require('./building');
const D = require('./decor');
const { CELL } = B;

// face, feet, and what floats beside her: [text, column, row, colour, animation]
const KITTIES = [
  ['o.o', ' > w < ', [['><((o>', 0.6, -1.35, '#2f6fb5', 'bob']]],
  ['^.^', '(")w(")', [['<3', 4.9, -1.05, '#d92b55', 'beat'], ['<3', 0.2, -1.4, '#ee5f83', 'beat']]],
  ['>.<', ' > w < ', [['@~~,', 2.4, -1.35, '#b0306e', 'bob']]],
  ['-.-', '(")w(")', [['z', 5, -0.8, '#5a3f9e', 'zz'], ['Z', 6, -1.4, '#5a3f9e', 'zz late']]],
];
const PASTEL = ['#b9a7ea', '#d3aee6', '#efb4d6', '#ffbfc6', '#ffd2bd', '#ffe3bf'];
const FLOWERS = ['#ff6f91', '#ffffff', '#ffd34d'];

const mural = c => {
  const { cv, phone, t, W, M: side, r } = c, rows = phone ? 2 : 1, pitch = phone ? 50 : 60, rowH = phone ? 50 : 46;
  const x0 = side + (phone ? 4 : 9), w = W - side - (phone ? 6 : 10) - x0, y0 = 8, top = y0 + 9, h = top + rows * rowH + 11;
  B.neighbours(cv, c, h); B.wall(cv, c, h);
  // Bare brick round the edges, then the paint, brushed on by hand.
  const rag = Array.from({ length: h }, () => [0, 1, 2, 3].map(() => B.ri(r, 0, phone ? 1 : 2))), edge = (j, m) => Math.max(0, m - Math.min(j - 4, h - 1 - j)) * (phone ? 1 : 2);
  D.bricks(cv, t, x0, 0, w, h, r, (i, j) => j > 4 && i >= rag[j][0] + edge(j, 3) && i < w - rag[j][1] - edge(j, 3));
  const y1 = h - 4, inset = j => (phone ? 1 : 5) + edge(j, 7), span = j => [x0 + inset(j) + rag[j][2], x0 + w - inset(j) - rag[j][3]];
  for (let j = y0; j < y1; j++) {
    const [a, b] = span(j), p = ((j - y0) / (y1 - y0)) * (PASTEL.length - 1), i = Math.floor(p);
    cv.rect(a, j, b - a, 1, PASTEL[i]); D.dither(cv, a, j, b - a, 1, PASTEL[i + 1], p - i);
  }
  // Fluffy clouds, and a strip of grass with flowers for every row of cats.
  const cloud = (x, y) => { cv.rect(x + 3, y, 7, 1, '#fff4f4'); cv.rect(x + 1, y + 1, 14, 2, '#fff4f4'); cv.rect(x, y + 3, 19, 2, '#fff4f4'); cv.rect(x + 1, y + 5, 17, 1, '#f3d9ea'); };
  for (const [x, y] of phone ? [[44, 12]] : [[62, 13], [186, 11]]) cloud(x, y);
  for (let k = 0; k < rows; k++) {
    const g = top + (k + 1) * rowH - 3;
    for (let j = 0; j < (k === rows - 1 ? y1 - g : 5); j++) { const [a, b] = span(g + j); cv.rect(a, g + j, b - a, 1, j < 2 ? '#8fcf8a' : '#6fb87a'); if (j === 2) D.dither(cv, a, g + j, b - a, 1, '#8fcf8a', 0.5); }
    const [a, b] = span(g + 1);
    for (let x = a + 1; x < b - 2; x += B.ri(r, 2, 5)) cv.rect(x, g - 1, 1, 1, '#8fcf8a');
    for (let x = a + 4; x < b - 6; x += B.ri(r, 11, 19)) { const col = B.pick(r, FLOWERS), y = g + B.ri(r, 1, 2); cv.rect(x, y, 3, 1, col); cv.rect(x + 1, y - 1, 1, 3, col); cv.px(x + 1, y, '#e08a1c'); }
  }
  B.slab(cv, c);

  let things = '', cats = '';
  const black = B.canvas(), n = 4 / rows, left = x0 + Math.round((w - (n - 1) * pitch - 41) / 2);
  KITTIES.forEach(([face, feet, extras], i) => {
    const x = left + (i % n) * pitch, y = top + (Math.floor(i / n) + 1) * rowH - 29;
    cats += B.kitty(black, x, y, face, feet, { blink: face === 'o.o' });
    for (const [s, col, row, fill, cls] of extras) things += `<g class="${cls}">${B.ascii([s], (x + Math.round(col * 6)) * CELL, (y + Math.round(row * 9)) * CELL, { fill })}</g>`;
  });
  return {
    open: true, h, svg: `${B.px(black)}${cats}${things}`, freeze: '.zz,.late{opacity:1}',
    css: `${B.KITTY_CSS}.bob{animation:bob 2.8s steps(4,end) infinite}@keyframes bob{50%{transform:translateY(-6px)}}.beat{animation:beat 1.6s steps(2,end) infinite}@keyframes beat{50%{transform:translateY(-3px)}}`
      + '.zz{animation:zz 3.2s steps(6,end) infinite}.late{animation-delay:-1.4s}@keyframes zz{0%{opacity:0;transform:translateY(6px)}40%{opacity:1}100%{opacity:0;transform:translateY(-9px)}}',
  };
};

module.exports = () => B.floor('mural', 'A pastel mural of four little ASCII Billos: one after a fish, one in love, one with a ball of yarn and one fast asleep.', mural);
if (require.main === module) module.exports();
