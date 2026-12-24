// The paper everything is drawn on: a sheet you can draw and write on in crayon, handwriting for the text, and the
// scissors that cut a finished sheet into the pictures the README shows.
// The crayon itself (scripts/crayon) comes from Ali's portfolio, github.com/Zidarc/Portfolio.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { createRng } = require('./crayon/random');
const { finishPlan, handDrawn } = require('./crayon/strokes');
const { planDoodle } = require('./crayon/doodles');
const { planHandwriting } = require('./crayon/handwriting');
const { layWax, layDabs } = require('./crayon/wax');

const ROOT = path.join(__dirname, '..');
const ASSETS = process.env.ASSETS_DIR || path.join(ROOT, 'assets');
const DPR = 2; // device pixels per px, so the wax stays sharp

// ---------- colours: plum paper or cream, and mostly pink, cream and gold crayons ----------
const DARK = { paper: '#12030b', hot: '#ff2266', pink: '#ff6f91', pale: '#f6d3da', dim: '#7a4560', gold: '#ffcc33', lilac: '#b3a5cf', white: '#fff6f2', text: '#fff1ec', soft: '#dccbd0', faint: '#a48492', shade: '#3a1a30', bubble: '#fff3ea', said: '#2a0a18' };
const LIGHT = { paper: '#fffaf3', hot: '#e3124f', pink: '#e8447a', pale: '#c98a9c', dim: '#c9aab2', gold: '#bf8300', lilac: '#75659c', white: '#ffffff', text: '#2a0f1c', soft: '#54404a', faint: '#7d6470', shade: '#ecd9d6', bubble: '#ffffff', said: '#2a0f1c' };

// ---------- shapes, as lists of [x, y] ----------
// A smooth line through the points.
function curve(pts, closed = false) {
  const n = pts.length, at = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))], out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 8; k++) {
      const t = k / 8, f = q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  return [...out, closed ? pts[0] : pts[n - 1]];
}
// A circle the way a hand draws it: it goes round a bit too far.
const oval = (cx, cy, rx, ry, from = -1.6, sweep = -6.55) => Array.from({ length: 33 }, (_, i) => { const a = from + (sweep * i) / 32; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
// Every x where a horizontal line at y crosses the shape, left to right.
const crossings = (poly, y) => poly.flatMap((a, i) => { const b = poly[(i + 1) % poly.length]; return (a[1] <= y) !== (b[1] <= y) ? [a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])] : []; }).sort((a, b) => a - b);
// Colouring in: one long zigzag that stays inside the shape, more or less.
function scribble(poly, gap, angle, c, w, inset = 3) {
  const co = Math.cos(angle), si = Math.sin(angle), turned = poly.map(([x, y]) => [x * co + y * si, -x * si + y * co]), ys = turned.map(p => p[1]), run = [];
  let left = true;
  for (let y = Math.min(...ys) + gap * 0.7; y < Math.max(...ys) - gap * 0.3; y += gap) {
    const xs = crossings(turned, y), l = xs[0] + inset, r = xs.at(-1) - inset;
    if (xs.length < 2 || r - l < 2) continue;
    run.push(...(left ? [[l, y], [r, y + gap * 0.45]] : [[r, y], [l, y + gap * 0.45]]));
    left = !left;
  }
  return run.length ? [{ pts: run.map(([x, y]) => [x * co - y * si, x * si + y * co]), c, w, m: 0.6 }] : [];
}

// ---------- the sheet ----------
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// Dark and light paper get the same strokes in other colours, so the wax is only worked out once per stretch.
const laid = new Map();
function wax(plan, k, dpr, seed) {
  const key = [seed, k, dpr, plan.width, plan.height, plan.strokes.length, plan.strokes[0]?.line[0]].join();
  if (!laid.has(key)) laid.set(key, layWax({ ...plan, scale: k * dpr, dpr, seed }));
  return laid.get(key);
}
// seed: the same seed always gives the same hand, so an unchanged drawing is an unchanged file.
function sheet(w, h, seed = 40, dpr = DPR) {
  const W = Math.round(w * dpr), H = Math.round(h * dpr), buf = new Uint8ClampedArray(W * H * 4);
  function stamp(plan, x, y, k, colour) {
    const coat = wax(plan, k, dpr, seed++), dabs = new Uint8ClampedArray(coat.width * coat.height * 4);
    layDabs(dabs, coat, plan.strokes.map(s => rgb(s.colour || colour)), 0, coat.at.length);
    const ox = Math.round((x + plan.x * k) * dpr), oy = Math.round((y + plan.y * k) * dpr);
    for (let j = Math.max(0, -oy); j < coat.height && oy + j < H; j++) for (let i = Math.max(0, -ox); i < coat.width && ox + i < W; i++) {
      const s = (j * coat.width + i) * 4, a = dabs[s + 3] / 255;
      if (!a) continue;
      const d = ((oy + j) * W + ox + i) * 4, under = (buf[d + 3] / 255) * (1 - a), all = a + under;
      for (let c = 0; c < 3; c++) buf[d + c] = (dabs[s + c] * a + buf[d + c] * under) / all;
      buf[d + 3] = all * 255;
    }
  }
  const me = {
    w: W, h: H, buf, dpr,
    // Start this part of the drawing from its own seed, so a change above it doesn't redraw it.
    from(name) { seed = [...name].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7) % 1e6; },
    // One of the portfolio's own doodles, centred on x, y. k 1 is 100px.
    doodle(name, x, y, k, colour, { line = 3, m = 0.8 } = {}) { const plan = planDoodle(name, { seed: seed++, messiness: m, speed: 1, weight: line / (100 * k) }); for (const q of plan.strokes) q.colour = colour; stamp(plan, x, y, k); },
    // Big crayon letters. cap: height of a capital in px. Returns where the word ends.
    write(text, x, y, cap, colour, { line = cap * 0.1, m = 0.9, s = seed++, ...o } = {}) {
      const plan = planHandwriting(text, { seed: s, messiness: m, speed: 1, weight: line / cap, ...o });
      stamp(plan, x, y, cap / 100, colour);
      return x + ((plan.x + plan.width) * cap) / 100;
    },
    // How wide write() will be.
    width: (text, cap, o = {}) => { const p = planHandwriting(text, { seed: 1, messiness: 0, speed: 1, weight: 0.1, ...o }); return (p.width * cap) / 100; },
    // strokes: [{ pts, c (colour), w (width in px), m (how messy) }] around their own 0,0, placed at x, y.
    // { cut: shape } wipes what's under a shape, so a head hides the body behind it. on: paint it this colour instead,
    // for drawings over a picture that isn't on the sheet.
    draw(strokes, x = 0, y = 0, { k = 1, flip = false, m = 0.8, line = 3, on = null } = {}) {
      const o = { k, flip, m, line, on }, paint = on && rgb(on), at = strokes.findIndex(s => s.cut);
      if (at >= 0) {
        me.draw(strokes.slice(0, at), x, y, o);
        const shape = strokes[at].cut.map(([a, b]) => [(x + (flip ? -a : a) * k) * dpr, (y + b * k) * dpr]), ys = shape.map(p => p[1]);
        for (let j = Math.max(0, Math.floor(Math.min(...ys))); j < Math.min(H, Math.max(...ys)); j++) {
          const xs = crossings(shape, j);
          for (let i = 0; i + 1 < xs.length; i += 2) for (let q = Math.max(0, Math.round(xs[i])); q < Math.min(W, xs[i + 1]); q++) { const d = (j * W + q) * 4; if (paint) buf.set([...paint, 255], d); else buf[d + 3] = 0; }
        }
        return me.draw(strokes.slice(at + 1), x, y, o);
      }
      // Neighbouring strokes of the same width go down in one go.
      const runs = [];
      for (const s of strokes) { const w = (s.w || line) / k; if (runs.at(-1)?.w === w) runs.at(-1).list.push(s); else runs.push({ w, list: [s] }); }
      for (const run of runs) {
        const rng = createRng(seed++);
        const raw = run.list.map(s => ({ pts: handDrawn(s.pts.map(([a, b]) => ({ x: flip ? -a : a, y: b })), m * (s.m ?? 1), rng, 5), pause: 0, colour: s.c }));
        stamp(finishPlan(raw, m * 0.8, 1, run.w / 100, rng), x, y, k, '#ffffff');
      }
    },
    // One line through a few points.
    line(pts, c, w = 3) { me.draw([{ pts: curve(pts), c, w }], 0, 0, { m: 1 }); },
  };
  return me;
}

// ---------- pictures ----------
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
  let crc = ~0;
  for (const b of body) crc = CRC[(crc ^ b) & 255] ^ (crc >>> 8);
  out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(~crc >>> 0, body.length + 4);
  return out;
};
// A palette PNG: crayon needs few colours, so this is about a quarter of the size of a full-colour one.
// Takes w x h pixels of the sheet from x, y. solid: they're all this colour; exact: a colour to keep as it is.
function png({ buf, w: across }, x, y, w, h, { exact, solid } = {}) {
  const seen = new Map(), key = new Uint32Array(w * h);
  for (let i = 0; i < key.length; i++) {
    const p = ((y + Math.floor(i / w)) * across + x + (i % w)) * 4, r = buf[p], g = buf[p + 1], b = buf[p + 2], a = Math.round(buf[p + 3] / 36.43) * 36.43;
    const v = a < 1 ? 0 : solid || (exact && Math.abs(r - exact[0]) + Math.abs(g - exact[1]) + Math.abs(b - exact[2]) < 12) ? ((Math.round(a) << 24) | 4096) >>> 0 : ((Math.round(a) << 24) | (Math.round(r / 17) << 8) | (Math.round(g / 17) << 4) | Math.round(b / 17)) >>> 0;
    key[i] = v; seen.set(v, (seen.get(v) || 0) + 1);
  }
  const only = solid || exact, parts = v => v & 4096 ? [...only, v >>> 24] : [((v >> 8) & 15) * 17, ((v >> 4) & 15) * 17, (v & 15) * 17, v >>> 24];
  const palette = [...seen].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 256).map(e => e[0]), index = new Map(palette.map((v, i) => [v, i]));
  for (const v of seen.keys()) if (!index.has(v)) {
    const p = parts(v), far = q => q.reduce((s, c, i) => s + (c - p[i]) ** 2, 0);
    index.set(v, palette.reduce((best, u, i) => far(parts(u)) < far(parts(palette[best])) ? i : best, 0));
  }
  const rows = Buffer.alloc((w + 1) * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) rows[j * (w + 1) + 1 + i] = index.get(key[j * w + i]);
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 3, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', Buffer.from(palette.flatMap(v => parts(v).slice(0, 3)))), chunk('tRNS', Buffer.from(palette.map(v => parts(v)[3]))), chunk('IDAT', zlib.deflateSync(rows, { level: 7 })), chunk('IEND', Buffer.alloc(0))]);
}
// The drawn part of a sheet between y0 and y1 (and x0 and x1) as an <image>, trimmed to what's on it.
function snip(s, x0, y0, x1, y1, { attrs = '', ...colours } = {}) {
  const [a, b, c, d] = [x0, y0, x1, y1].map(v => Math.round(v * s.dpr));
  let l = c, r = a, t = d, u = b;
  for (let y = b; y < d; y++) for (let x = a; x < c; x++) if (s.buf[(y * s.w + x) * 4 + 3] > 18) { if (x < l) l = x; if (x >= r) r = x + 1; if (y < t) t = y; u = y + 1; }
  if (r <= l) return '';
  const w = r - l, h = u - t, file = png(s, l, t, w, h, colours);
  return `<image${attrs} x="${l / s.dpr}" y="${t / s.dpr}" width="${w / s.dpr}" height="${h / s.dpr}" href="data:image/png;base64,${file.toString('base64')}"/>`;
}

// ---------- rubbing a picture into the paper ----------
// Colours a w x h rectangle in with a fat crayon, and returns the paper that still shows as an <image> to lay over a
// picture: its edges end in crayon strokes, and the middle is left alone.
const rubbed = {};
function rub(w, h, colour, edge = 44) {
  const key = `${w} ${h}`, s = rubbed[key] ||= (() => {
    const q = sheet(w, h, 77, 1.5), box = curve([[26, 16], [w * 0.3, 9], [w * 0.7, 13], [w - 30, 10], [w - 17, h * 0.3], [w - 27, h * 0.62], [w - 20, h - 18], [w * 0.62, h - 12], [w * 0.3, h - 17], [24, h - 13], [16, h * 0.7], [27, h * 0.36]], true);
    q.draw([...scribble(box, 13, 0.42, '#ffffff', 19, 0), ...scribble(box, 15, -0.2, '#ffffff', 16, 7)], 0, 0, { m: 1.3 });
    for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) {
      const d = Math.min(x / 1.5, y, (q.w - 1 - x) / 1.5, q.h - 1 - y) / q.dpr, t = Math.max(0, Math.min(1, 1 - (d - 8) / edge)), i = (y * q.w + x) * 4 + 3;
      q.buf[i] = (255 - q.buf[i]) * t * t * (3 - 2 * t);
    }
    return q;
  })();
  return snip(s, 0, 0, w, h, { solid: rgb(colour) });
}

// ---------- handwriting for the text (Patrick Hand) ----------
// Letters are drawn as outlines, not <text>: a README image can't load fonts.
const HAND = JSON.parse(fs.readFileSync(path.join(__dirname, 'fonts', 'hand.json'), 'utf8'));
// Little signs the font doesn't have.
Object.assign(HAND.glyphs, {
  '♥': [640, 'M320 20C120 -130 40 -250 40 -360C40 -470 110 -540 195 -540C255 -540 300 -505 322 -450C345 -505 392 -540 450 -540C535 -540 600 -470 600 -360C600 -250 520 -130 320 20Z'],
  '♪': [430, 'M190 -60C190 0 145 30 95 30C50 30 20 5 20 -35C20 -85 70 -120 125 -120C140 -120 150 -117 160 -112L160 -680L205 -690C225 -590 390 -560 370 -390C340 -470 260 -480 205 -500Z'],
  '✧': [560, 'M280 -640Q310 -340 540 -300Q310 -260 280 40Q250 -260 20 -300Q250 -340 280 -640Z'],
  '✿': [620, [0, 1, 2, 3, 4].map(i => { const a = i * 1.2566 - 1.57, x = 310 + Math.cos(a) * 165, y = -290 + Math.sin(a) * 165; return `M${Math.round(x - 120)} ${Math.round(y)}a120 120 0 1 0 240 0a120 120 0 1 0 -240 0Z`; }).join('')],
});
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = s => String(s).replace(/[[\]*]/g, '');
const measure = (s, size) => [...plain(s)].reduce((w, ch) => w + (ch === ' ' ? HAND.space : HAND.glyphs[ch]?.[0] ?? 600), 0) * size / HAND.upm;
const clip = (s, max, size) => { if (measure(s, size) <= max) return s; let out = [...s]; while (out.length && measure(`${out.join('')}…`, size) > max) out.pop(); return `${out.join('')}…`; };
const letters = svg => [...new Set(svg.match(/#h\d+/g))].sort().map(id => `<path id="${id.slice(1)}" d="${HAND.glyphs[String.fromCodePoint(id.slice(2))][1]}"/>`).join('');
function run(s, x, y, size, fill) {
  let at = 0, out = '';
  for (const ch of s) {
    if (HAND.glyphs[ch]) out += `<use href="#h${ch.codePointAt(0)}"${at ? ` x="${at}"` : ''}/>`;
    else if (ch !== ' ') out += `<text x="${at}" font-size="${HAND.upm * 0.8}" font-family="system-ui,sans-serif">${esc(ch)}</text>`; // a letter the font lacks
    at += ch === ' ' ? HAND.space : HAND.glyphs[ch]?.[0] ?? 600;
  }
  return `<g transform="translate(${+x.toFixed(1)} ${+y.toFixed(1)}) scale(${+(size / HAND.upm).toFixed(5)})" fill="${fill}">${out}</g>`;
}

// Plain lines drawn by a slightly shaky hand, for things that move.
function wobbler(seed) {
  const r = createRng(seed), j = (v, by = 1.6) => +(v + (r() - 0.5) * 2 * by).toFixed(1);
  return {
    box: (x, y, w, h) => `M${j(x, 0.8)} ${j(y, 0.8)}L${j(x + w, 0.8)} ${j(y, 0.8)}L${j(x + w, 0.8)} ${j(y + h, 0.8)}L${j(x, 0.8)} ${j(y + h, 0.8)}Z`,
    // A speech bubble whose tail points down at x = tip.
    bubble(x, y, w, h, tip) {
      const q = 13, a = Math.max(x + q + 4, Math.min(x + w - q - 14, tip - 5));
      return `M${j(x + q)} ${j(y)}Q${j(x + w / 2)} ${j(y - 2)} ${j(x + w - q)} ${j(y)}Q${j(x + w)} ${j(y)} ${j(x + w)} ${j(y + h / 2)}Q${j(x + w)} ${j(y + h)} ${j(x + w - q)} ${j(y + h)}L${j(a + 12)} ${j(y + h)}L${j(tip)} ${j(y + h + 10)}L${j(a)} ${j(y + h)}L${j(x + q)} ${j(y + h)}Q${j(x)} ${j(y + h)} ${j(x)} ${j(y + h / 2)}Q${j(x)} ${j(y)} ${j(x + q)} ${j(y)}Z`;
    },
  };
}

// ---------- from sheet to README ----------
const file = (name, day, phone, still) => `${name}${day ? '-day' : ''}${phone ? '-phone' : ''}${still ? '-still' : ''}.svg`;
// Torn or straight paper edge between y0 and y1. It starts and ends at the same inset, so pieces line up.
function paperPath(W, x0, y0, x1, y1, torn, seed) {
  const r = createRng(seed), side = (y, a, b) => 3 + (r() * 4 - 1.5) * Math.min(1, (y - a) / 24, (b - y) / 24), pts = [];
  for (let x = x0; x < x1; x += 13) pts.push([x, y0 + (torn.top ? r() * 5 : 0)]);
  pts.push([x1, y0]);
  if (x1 >= W) for (let y = y0 + 12; y < y1 - 6; y += 13) pts.push([W - side(y, y0, y1), y]);
  for (let x = x1; x > x0; x -= 13) pts.push([x, y1 - (torn.bottom ? r() * 5 : 0)]);
  pts.push([x0, y1]);
  if (x0 <= 0) for (let y = y1 - 12; y > y0 + 6; y -= 13) pts.push([side(y, y0, y1), y]);
  return `M${pts.map(([x, y]) => `${+Math.max(3, Math.min(W - 3, x)).toFixed(1)} ${+y.toFixed(1)}`).join('L')}Z`;
}
// Which frame shows when, as CSS. plan: [[frame, seconds], …]
function flicker(id, count, plan) {
  const total = plan.reduce((a, p) => a + p[1], 0);
  let css = '';
  for (let f = 0; f < count; f++) {
    let t = 0;
    css += `.${id}${f}{animation:${id}${f} ${+total.toFixed(2)}s steps(1,end) infinite}@keyframes ${id}${f}{${plan.map(([g, d]) => { const s = `${+((t / total) * 100).toFixed(2)}%{opacity:${g === f ? 1 : 0}}`; t += d; return s; }).join('')}}`;
  }
  return css;
}
// The line wobbles between two drawings of the same cat, and now and then she blinks.
const ALIVE = [[0, 0.7], [1, 0.7], [0, 0.7], [1, 0.7], [0, 0.7], [2, 0.16], [0, 0.6], [1, 0.7]];

// Draws a stretch of the page four ways (dark or light paper, desktop or phone) and cuts it into assets/<piece>*.svg.
// draw(c) gets { day, phone, W, L, R, ink, s (the sheet), say, live } and returns { pieces: [{ name, title, y0, y1, x0, x1 }], torn }.
// A piece's title is what it says, and becomes the README's alt text. Pieces with something moving also get a -still copy.
function stretch(seed, draw, write = (f, s) => fs.writeFileSync(path.join(ASSETS, f), s)) {
  const moving = new Set(), done = [];
  laid.clear();
  for (const day of [false, true]) for (const phone of [false, true]) {
    const W = phone ? 390 : 846, L = phone ? 24 : 50, ink = day ? LIGHT : DARK, s = sheet(W, 1500, seed), words = [], alive = [], raw = [];
    const c = {
      day, phone, W, L, R: W - L, ink, s,
      // Text. *word* is brighter, [word] is a link: brighter, and underlined in crayon. Returns the last baseline.
      say(str, x, y, { size = phone ? 19 : 22, lh = size * 1.28, width = W - L - x, fill = ink.soft, anchor } = {}) {
        const lines = [[]];
        let used = 0;
        for (const word of String(str).split(' ')) {
          const w = measure(word, size), gap = used ? (HAND.space * size) / HAND.upm : 0;
          if (used && used + gap + w > width) { lines.push([]); used = 0; }
          lines.at(-1).push(word); used += (used ? gap : 0) + w;
        }
        let style = '';
        lines.forEach((line, i) => {
          let at = anchor === 'middle' ? x - measure(line.join(' '), size) / 2 : x, from = at;
          const by = y + i * lh;
          for (const part of line.join(' ').split(/([[\]*])/)) {
            if (part === '[') { style = 'link'; from = at; } else if (part === ']') { s.line([[from, by + 6], [(from + at) / 2, by + 4.5], [at, by + 6]], ink.hot, 2.4); style = ''; } else if (part === '*') style = style ? '' : 'bright';
            else if (part) { words.push({ y: by, svg: run(part, at, by, size, style ? ink.text : fill) }); at += measure(part, size); }
          }
        });
        return y + (lines.length - 1) * lh;
      },
      // A ready-made bit of SVG between y0 and y1: under the crayon, or over everything. calm: what it is without motion.
      put(y0, y1, { svg, css = '', defs = '' }, calm = null, over = false) { raw.push({ y0, y1, over, live: { svg, css, defs }, calm: calm || { svg, css, defs } }); if (css.includes('animation')) raw.at(-1).moves = true; },
      // Something that moves: paint(sheet, frame) draws frame 0, 1 (a second hand) and 2 (eyes shut) on its own sheet.
      live(id, x0, y0, x1, y1, paint, plan = ALIVE, count = 3) {
        const frames = Array.from({ length: count }, (_, f) => { const q = sheet(W, y1 - y0, seed + 1000 * (f + 1)); paint(q, f, -y0); return q; });
        alive.push({ id, x0, y0, x1, y1, frames, plan });
      },
    };
    const out = draw(c), first = out.pieces[0], last = out.pieces.at(-1);
    for (const p of out.pieces) {
      const { name, title, y0, y1, x0 = 0, x1 = W } = p, w = x1 - x0, h = y1 - y0;
      const text = words.filter(t => t.y > y0 - 4 && t.y < y1 + 20).map(t => t.svg).join(''), here = alive.filter(a => a.y0 < y1 && a.y1 > y0), extra = raw.filter(a => a.y0 < y1 && a.y1 > y0);
      if (here.length || extra.some(a => a.moves)) moving.add(name);
      const torn = { top: out.torn?.top && p.y0 === first.y0, bottom: out.torn?.bottom && p.y1 === last.y1 };
      const exact = rgb(ink.paper), still = snip(s, x0, y0, x1, y1, { exact }), frames = here.flatMap(a => a.frames.map((q, f) => ({ a, f, svg: `<g transform="translate(0 ${a.y0})">${snip(q, x0, Math.max(0, y0 - a.y0), x1, Math.min(a.y1 - a.y0, y1 - a.y0), { attrs: ` class="${a.id}${f}"`, exact })}</g>` })));
      const svg = calm => {
        const bits = extra.map(a => ({ over: a.over, ...(calm ? a.calm : a.live) })), at = over => bits.filter(b => b.over === over).map(b => b.svg).join('');
        const css = bits.map(b => b.css).join(''), moves = here.map(a => flicker(a.id, a.frames.length, a.plan)).join('');
        const style = calm ? css.replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}/g, '').replace(/animation(?:-[a-z]+)?:[^;}]*;?/g, '') : css + moves;
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x0} ${y0} ${w} ${h}">
<title>${esc(title)}</title>
${style ? `<style>${style}</style>\n` : ''}<defs>${bits.map(b => b.defs).join('')}${letters(text + at(false) + at(true))}</defs>
<path fill="${ink.paper}" d="${paperPath(W, x0, y0, x1, y1, torn, seed + y0)}"/>
${at(false)}${still}${frames.filter(q => !calm || q.f === 0).map(q => q.svg).join('')}
${text}${at(true)}
</svg>
`;
      };
      done.push([name, day, phone, svg]);
    }
  }
  for (const [name, day, phone, svg] of done) { write(file(name, day, phone, false), svg(false)); if (moving.has(name)) write(file(name, day, phone, true), svg(true)); }
}

module.exports = { ROOT, ASSETS, DARK, LIGHT, curve, oval, scribble, sheet, rub, snip, esc, measure, clip, run, letters, wobbler, file, stretch };
