// ASCII art, typed in the classic 5x7 terminal font. At k = 3 one font pixel is one cell of the building, so the
// characters are as chunky as everything else and you can still see every one of them.
const W = 6, H = 9; // one character cell, in font pixels
// The classic 5x7 terminal font, from space to ~: five columns per character, lowest bit at the top.
const FONT = `0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0008070300 001C224100 0041221C00
2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402 3E5149453E 00427F4000 7249494946 2141494D33
1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414
0041221408 0201590906 3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173
7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E
7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F 6314081463 0304780403 6159494D43 007F414141
0204081020 004141417F 0402010204 4040404040 0003070800 2054547840 7F28444438 3844444428 384444287F 3854545418
00087E0902 18A4A49C78 7F08040478 00447D4000 2040403D00 7F10284400 00417F4000 7C04780478 7C08040478 3844444438
FC18242418 18242418FC 7C08040408 4854545424 04043F4424 3C4040207C 1C2040201C 3C4030403C 4428102844 4C9090907C
4464544C44 0008364100 0000770000 0041360800 0201020402`.split(/\s+/).map(h => h.match(/../g).map(b => parseInt(b, 16)));
const on = (ch, x, y) => x < 5 && y < 8 && !!((FONT[ch.charCodeAt(0) - 32][x] >> y) & 1);
const glyph = id => {
  const ch = String.fromCharCode(+id.slice(3));
  let d = '';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) if (on(ch, x, y)) { let n = 1; while (on(ch, x + n, y)) n++; d += `M${x} ${y}h${n}v1h${-n}z`; x += n; }
  return d;
};

// lines at x, y (px, top left). paint(ch, col, row) can give a character its own colour, or 'colour class' to animate it.
function ascii(lines, x, y, { k = 3, fill, paint = () => null }) {
  const by = new Map();
  lines.forEach((l, r) => [...l].forEach((ch, c) => {
    if (ch === ' ') return;
    const key = paint(ch, c, r) || fill;
    by.set(key, (by.get(key) || '') + `<use href="#asc${ch.charCodeAt(0)}" x="${c * W}" y="${r * H}"/>`);
  }));
  return `<g transform="translate(${x} ${y}) scale(${k})" shape-rendering="crispEdges">${[...by].map(([key, g]) => { const [col, cls] = key.split(' '); return `<g fill="${col}"${cls ? ` class="${cls}"` : ''}>${g}</g>`; }).join('')}</g>`;
}

// ---------- kitties ----------
// A typed Billo: ears, a face like o.o or ^.^, and feet. Drawn as a black cat with the characters on top.
// cv takes the black shape; gx, gy: top left in cells. Without feet she's peeking over something.
const LINE = '#b9bdf2';
function kitty(cv, gx, gy, face, feet, { blink = false } = {}) {
  const fur = '#14111f', x = gx, y = gy;
  for (const ex of [11, 29]) for (let j = 0; j < 9; j++) cv.rect(x + ex - Math.ceil(j * 0.75), y + j, Math.ceil(j * 0.75) * 2 + 1, 1, fur);
  for (const [ex, d] of [[11, 0], [29, 0]]) for (let j = 4; j < 8; j++) cv.rect(x + ex + d - Math.floor((j - 3) / 2), y + j, Math.floor((j - 3) / 2) * 2 + 1, 1, '#ff9db5');
  [[7, 4, 33], [8, 2, 37], [9, 1, 39], [10, 0, 41], [16, 1, 39], [17, 2, 37], [18, 4, 33]].forEach(([j, a, w], i, all) => { for (let q = j; q < (all[i + 1]?.[0] ?? j + 1); q++) cv.rect(x + a, y + q, w, 1, fur); });
  if (feet) { const loaf = feet[0] === '(' ? 3 : 0; cv.rect(x + 5 - loaf, y + 19, 31 + loaf * 2, 7, fur); cv.rect(x + 4 - loaf, y + 20, 33 + loaf * 2, 5, fur); }
  for (const bx of [8, 30]) cv.rect(x + bx, y + 15, 3, 1, '#ff7d9c');
  const lines = [' /\\_/\\ ', `( ${face} )`, ...(feet ? [feet] : [])];
  const paint = (ch, c, r) => r === 1 && (c === 2 || c === 4) ? `#ffd25a${blink ? ' open' : ''}` : r === 1 && c === 3 ? '#ff9db5' : r === 2 && ch === 'w' ? '#ff9db5' : null;
  // Blinking swaps her eyes for dashes.
  return ascii(lines, gx * 3, gy * 3, { fill: LINE, paint }) + (blink ? ascii(['', '  - -  '], gx * 3, gy * 3, { fill: '#ffd25a', paint: () => '#ffd25a shut' }) : '');
}
const KITTY_CSS = '.shut{opacity:0}.open{animation:open 4.1s steps(1,end) infinite}.shut{animation:shut 4.1s steps(1,end) infinite}@keyframes open{92%{opacity:0}97%{opacity:1}}@keyframes shut{92%{opacity:1}97%{opacity:0}}';

module.exports = { ascii, glyph, kitty, KITTY_CSS };
