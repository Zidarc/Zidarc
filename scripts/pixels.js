// Pixel art is written as paths full of little squares, one path per colour. That's handy to draw with and slow to show:
// a browser repaints every square each time anything in the picture moves. This turns each stack of such paths into one
// small image, a pixel per square, that looks the same.
const { png, palette } = require('./png');

const SQUARES = /<path fill="#([0-9a-fA-F]{6})"(?: fill-opacity="([\d.]+)")? d="((?:M-?\d+ -?\d+h\d+v\d+h-\d+z)+)"\/>/y;
const made = new Map(); // the same layer is on the dark and the light page, on desktop and phone

function image(stack) {
  const rects = stack.map(([, col, op, d]) => ({ col: parseInt(col, 16), a: op === undefined ? 1 : +op, list: [...d.matchAll(/M(-?\d+) (-?\d+)h(\d+)v(\d+)/g)].map(m => m.slice(1).map(Number)) }));
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const { list } of rects) for (const [x, y, w, h] of list) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); }
  const w = x1 - x0, h = y1 - y0, px = new Float64Array(w * h * 4), last = new Int32Array(w * h).fill(-1);
  rects.forEach(({ col, a, list }, n) => {
    const c = [col >> 16, (col >> 8) & 255, col & 255];
    for (const [rx, ry, rw, rh] of list) for (let y = ry - y0; y < ry - y0 + rh; y++) for (let x = rx - x0; x < rx - x0 + rw; x++) {
      const i = y * w + x;
      if (last[i] === n) continue; // squares of one path don't add up where they overlap
      last[i] = n;
      const under = px[i * 4 + 3] * (1 - a), all = a + under;
      for (let k = 0; k < 3; k++) px[i * 4 + k] = (c[k] * a + px[i * 4 + k] * under) / all;
      px[i * 4 + 3] = all;
    }
  });
  const key = new Uint32Array(w * h), seen = new Map();
  for (let i = 0; i < key.length; i++) {
    const a = Math.round(px[i * 4 + 3] * 255);
    key[i] = a ? ((a << 24) | (Math.round(px[i * 4]) << 16) | (Math.round(px[i * 4 + 1]) << 8) | Math.round(px[i * 4 + 2])) >>> 0 : 0;
    seen.set(key[i], (seen.get(key[i]) || 0) + 1);
  }
  const { colours, index } = palette(seen, v => [(v >> 16) & 255, (v >> 8) & 255, v & 255, v >>> 24]);
  return `<image x="${x0}" y="${y0}" width="${w}" height="${h}" style="image-rendering:pixelated" href="data:image/png;base64,${png(w, h, colours, i => index.get(key[i])).toString('base64')}"/>`;
}

function pixels(svg) {
  let out = '', from = 0;
  for (let at = svg.indexOf('<path fill="#'); at >= 0; at = svg.indexOf('<path fill="#', at + 1)) {
    const stack = [];
    let end = at;
    for (let m; (SQUARES.lastIndex = end, m = SQUARES.exec(svg)); end = SQUARES.lastIndex) stack.push(m);
    const was = svg.slice(at, end);
    if (was.length < 260) { if (end > at) at = end - 1; continue; } // a few squares are fine as they are
    if (!made.has(was)) made.set(was, image(stack));
    out += svg.slice(from, at) + made.get(was);
    from = end; at = end - 1;
  }
  return out + svg.slice(from);
}

module.exports = pixels;
