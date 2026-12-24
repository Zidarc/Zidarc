// The smallest PNG writer that does the job: palette pictures, up to 256 colours, each with its own opacity.
const zlib = require('zlib');

const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
  let crc = ~0;
  for (const b of body) crc = CRC[(crc ^ b) & 255] ^ (crc >>> 8);
  out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(~crc >>> 0, body.length + 4);
  return out;
};
// palette: [r, g, b, a] each; at(i): the palette index of pixel i, counted row by row.
function png(w, h, palette, at) {
  const rows = Buffer.alloc((w + 1) * h), head = Buffer.alloc(13);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) rows[j * (w + 1) + 1 + i] = at(j * w + i);
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 3, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', Buffer.from(palette.flatMap(p => p.slice(0, 3)))), chunk('tRNS', Buffer.from(palette.map(p => p[3]))), chunk('IDAT', zlib.deflateSync(rows, { level: 7 })), chunk('IEND', Buffer.alloc(0))]);
}
// The palette to use for a set of colours: the most common ones, and for the rest whichever of those is closest.
// seen: colour -> how often; parts(colour): its [r, g, b, a].
function palette(seen, parts) {
  const list = [...seen].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 256).map(e => e[0]), index = new Map(list.map((v, i) => [v, i])), flat = list.map(parts);
  for (const v of seen.keys()) if (!index.has(v)) {
    const p = parts(v), far = q => q.reduce((s, c, i) => s + (c - p[i]) ** 2, 0);
    index.set(v, flat.reduce((best, q, i) => far(q) < far(flat[best]) ? i : best, 0));
  }
  return { colours: flat, index };
}

module.exports = { png, palette };
