// ASCII art for the walls. Every character is a 6x10 pixel bitmap, so _ | / \ join up the way they do in a terminal
// and the art looks the same on every device.
const W = 6, H = 10;
const rows = (from, ...r) => Array.from({ length: H }, (_, i) => r[i - from] || '......');
const line = fn => Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => fn(x, y) ? '#' : '.').join(''));
const paren = [4, 3, 2, 2, 2, 2, 2, 2, 3, 4];
const BITMAP = {
  '/': line((x, y) => x === 5 - Math.floor(y * 0.6)), '\\': line((x, y) => x === Math.floor(y * 0.6)),
  '|': line(x => x === 2 || x === 3), _: line((x, y) => y === 9), '-': line((x, y) => y === 5), '=': line((x, y) => y === 3 || y === 6),
  '(': line((x, y) => x === paren[y]), ')': line((x, y) => x === 5 - paren[y]),
  '[': line((x, y) => (x === 1 || ((y === 0 || y === 9) && x > 1 && x < 5))), ']': line((x, y) => (x === 4 || ((y === 0 || y === 9) && x > 0 && x < 4))),
  '<': rows(2, '....#.', '..##..', '##....', '..##..', '....#.'), '>': rows(2, '.#....', '..##..', '....##', '..##..', '.#....'),
  '^': rows(1, '..##..', '.#..#.', '#....#'), '~': rows(4, '.##...', '#..#.#', '....#.'),
  '.': rows(7, '..##..', '..##..'), ',': rows(7, '..##..', '..##..', '..#...'), "'": rows(0, '..##..', '..##..', '..#...'), '`': rows(0, '.##...', '..##..', '...#..'),
  ':': rows(2, '..##..', '..##..', '......', '......', '..##..', '..##..'), ';': rows(2, '..##..', '..##..', '......', '......', '..##..', '..#...'), '"': rows(0, '.#..#.', '.#..#.', '.#..#.'),
  '*': rows(2, '..#...', '#.#.#.', '.###..', '#.#.#.', '..#...'), '+': rows(3, '..##..', '..##..', '######', '..##..', '..##..'),
  '#': rows(1, '.#..#.', '######', '.#..#.', '.#..#.', '######', '.#..#.', '.#..#.'), '%': rows(1, '##...#', '##..#.', '...#..', '..#...', '.#..##', '#...##'),
  '@': rows(1, '.####.', '#....#', '#.##.#', '#.##.#', '#.###.', '#.....', '.####.'), '&': rows(1, '.##...', '#..#..', '.##...', '##.#.#', '#..##.', '.##.##'),
  o: rows(4, '.####.', '#....#', '#....#', '#....#', '.####.'), O: rows(1, '.####.', '#....#', '#....#', '#....#', '#....#', '#....#', '#....#', '.####.'),
  v: rows(4, '#....#', '#....#', '.#..#.', '.#..#.', '..##..'), w: rows(4, '#....#', '#....#', '#.##.#', '#.##.#', '.#..#.'), x: rows(4, '#....#', '.#..#.', '..##..', '.#..#.', '#....#'),
  Y: rows(1, '#....#', '#....#', '.#..#.', '..##..', '..##..', '..##..', '..##..', '..##..'), '!': rows(1, '..##..', '..##..', '..##..', '..##..', '......', '..##..', '..##..'),
};
const runs = g => g.map((r, y) => [...r.matchAll(/#+/g)].map(m => `M${m.index} ${y}h${m[0].length}v1h${-m[0].length}z`).join('')).join('');
const ID = ch => `asc${ch.codePointAt(0)}`;

// lines at x, y (px, top left); k is the px size of one font pixel. paint(ch, col, row) may give a character its own
// colour (falsy: use fill) and a class can be attached to a colour by returning 'colour class'.
// bold: lines one building cell (3px) thick, for doodles straight on the wall.
function ascii(lines, x, y, { k = 1.5, fill, bold = false, paint = () => null }) {
  const by = new Map();
  lines.forEach((l, row) => [...l].forEach((ch, col) => {
    if (ch === ' ') return;
    if (!BITMAP[ch]) throw new Error(`ascii: no bitmap for ${ch}`);
    const key = paint(ch, col, row) || fill;
    by.set(key, (by.get(key) || '') + `<use href="#${ID(ch)}"${col ? ` x="${col * W}"` : ''}${row ? ` y="${row * H}"` : ''}/>`);
  }));
  return `<g transform="translate(${x} ${y}) scale(${k})" shape-rendering="crispEdges">${[...by].map(([key, s]) => { const [col, cls] = key.split(' '); return `<g fill="${col}"${bold ? ` stroke="${col}" stroke-width="1"` : ''}${cls ? ` class="${cls}"` : ''}>${s}</g>`; }).join('')}</g>`;
}
// The solid shape inside a drawing's outline, so it can be painted in. Outside is whatever a flood from the border can
// reach; the lines are thickened first, because characters don't quite touch. sealed: nothing gets in from below.
function shape(lines, x, y, { k = 1.5, fill, sealed = false } = {}) {
  const PAD = 5, T = 3, w = Math.max(...lines.map(l => l.length)) * W + PAD * 2, h = lines.length * H + PAD * 2;
  const ink = new Uint8Array(w * h), fat = new Uint8Array(w * h), out = new Uint8Array(w * h);
  lines.forEach((l, r) => [...l].forEach((ch, c) => BITMAP[ch]?.forEach((bits, j) => [...bits].forEach((b, i) => { if (b === '#') ink[(PAD + r * H + j) * w + PAD + c * W + i] = 1; }))));
  for (let j = T; j < h - T; j++) for (let i = T; i < w - T; i++) if (ink[j * w + i]) for (let q = -T; q <= T; q++) fat.fill(1, (j + q) * w + i - T, (j + q) * w + i + T + 1);
  if (sealed) fat.fill(1, w * (h - PAD));
  const todo = [0, w - 1];
  while (todo.length) { const i = todo.pop(); if (out[i] || fat[i]) continue; out[i] = 1; const px = i % w; if (px) todo.push(i - 1); if (px < w - 1) todo.push(i + 1); if (i >= w) todo.push(i - w); if (i < w * (h - 1)) todo.push(i + w); }
  // Let the outside back in up to the lines themselves.
  const edge = new Uint8Array(out);
  for (let n = 0; n < T; n++) { const prev = new Uint8Array(edge); prev.forEach((v, i) => { if (!v) return; for (const d of [1, -1, w, -w]) if (i + d >= 0 && i + d < w * h && !ink[i + d]) edge[i + d] = 1; }); }
  let d = '';
  for (let j = PAD; j < h - PAD; j++) { let s = -1; for (let i = 0; i <= w; i++) { const on = i < w && !edge[j * w + i]; if (on && s < 0) s = i; if (!on && s >= 0) { d += `M${s - PAD} ${j - PAD}h${i - s}v1h${s - i}z`; s = -1; } } }
  return `<path transform="translate(${x} ${y}) scale(${k})" shape-rendering="crispEdges" fill="${fill}" d="${d}"/>`;
}
const glyph = id => runs(BITMAP[String.fromCodePoint(+id.slice(3))]);

module.exports = { ascii, shape, glyph, ASCII_W: W, ASCII_H: H };
