// More places for Billo's walk, drawn like the ones in scenes.js: 3px cells, parallax layers, the surface she walks on
// always at row GY. Some paint their own back wall over the sky. night: it's dark there
// whatever the time.
const S = require('./scenes');

const { VW, VH, GY, canvas, ri, pick, mix, fall, skyline, ridge } = S;
const W = (len, f) => VW + Math.ceil(len * f) + 4;
const wall = (col, y = 0, h = VH) => `<path fill="${col}" d="M0 ${y}h${VW}v${h}h-${VW}z"/>`;

const STEAM = '.st{opacity:0;animation:st 3.6s ease-out infinite}@keyframes st{0%{opacity:0;transform:none}25%{opacity:.7}100%{opacity:0;transform:translate(2px,-9px)}}';
// Puffs over every cup in spots ([x, y] each), in three waves.
const steam = spots => [0, 1.2, 2.4].map((d, i) => `<g class="st" style="animation-delay:-${d}s">${spots.map(([x, y]) => `<rect x="${x + i % 2}" y="${y}" width="1" height="2" fill="#e8dfe6"/>`).join('')}</g>`).join('');
const GLOW = '.gw{animation:gw 2.9s ease-in-out infinite}@keyframes gw{50%{opacity:.6}}';
// Something that crosses the view on its own, whether or not she's walking. dir: 1 goes right.
const cross = (id, svg, from, to, dur, delay = 0) => [`<g class="${id}">${svg}</g>`, `.${id}{animation:${id} ${dur}s linear -${delay}s infinite}@keyframes ${id}{from{transform:translateX(${from}px)}to{transform:translateX(${to}px)}}`];
// Pixel art from rows of letters.
const stamp = (cv, x, y, rows, pal, flip = false) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) cv.px(x + (flip ? row.length - 1 - i : i), y + j, pal[ch]); }));

// ---------- Karachi, in the evening: awnings, bulbs, chai ----------
function bazaar(r, len) {
  const far = canvas(), fw = W(len, 0.08);
  const town = skyline(fw, 54, { r, minH: 8, maxH: 22, minW: 7, maxW: 15, cols: ['#121728', '#151b2e', '#0f1322'], lit: 0.25, haze: 0.2 });
  for (let x = ri(r, 30, 70); x < fw; x += ri(r, 120, 170)) { // a mosque: dome between two minarets
    const c = '#1a2036';
    far.rect(x, 34, 22, 30, c); far.disc(x + 11, 34, 8, c); far.rect(x + 11, 22, 1, 5, c);
    for (const m of [x - 6, x + 25]) { far.rect(m, 20, 3, 44, c); far.rect(m - 1, 27, 5, 1, '#2a3150'); far.rect(m, 18, 3, 1, '#2a3150'); far.px(m + 1, 16, '#ffcf73'); far.px(m + 1, 17, c); }
    for (let k = 0; k < 3; k++) { far.rect(x + 4 + k * 6, 44, 3, 6, '#ffcf73|0.7'); far.px(x + 5 + k * 6, 43, '#ffcf73|0.7'); }
  }
  const mid = canvas(), glow = canvas(), mw = W(len, 0.45);
  let puffs = [];
  mid.rect(0, 52, mw, VH - 52, '#1d1420');
  const CLOTH = [['#d8344c', '#f4dcd0'], ['#e0a02e', '#7a2a1c'], ['#1f8a78', '#f4dcd0'], ['#c2437c', '#ffd34d']];
  for (let x = -6, n = ri(r, 0, 3); x < mw; n++) {
    const w = ri(r, 24, 34), [a, b] = CLOTH[n % 4], top = 30;
    mid.rect(x, top - 12, w, 34, pick(r, ['#2b1a26', '#33202a', '#281b2c'])); mid.rect(x, top - 12, w, 1, '#4a3040');
    if (r() < 0.6) { mid.rect(x + 4, top - 9, 5, 5, '#150c14'); mid.rect(x + 4, top - 9, 5, 2, '#f2b257'); }
    if (r() < 0.6) { mid.rect(x + w - 10, top - 9, 5, 5, '#150c14'); mid.rect(x + w - 10, top - 9, 5, 5, '#f2b257|0.7'); mid.rect(x + w - 8, top - 9, 1, 5, '#150c14'); }
    glow.rect(x + 2, top + 4, w - 4, 17, '#ffb35c|0.28');
    mid.rect(x + 2, top + 4, w - 4, 17, '#5a3020');
    for (let k = 0; k < w; k++) { const c = Math.floor(k / 4) % 2 ? a : b; mid.rect(x + k, top, 1, 4 + (k % 4 === 1 || k % 4 === 2 ? 1 : 0), c); mid.px(x + k, top, mix(c, '#000000', 0.25)); }
    mid.rect(x + 1, 44, w - 2, 8, '#6b3f26'); mid.rect(x + 1, 44, w - 2, 1, '#9a6238');
    if (n % 3 === 0) { // the chai stall
      const p = x + 6; mid.rect(p, 39, 7, 5, '#8c8fa3'); mid.rect(p, 39, 7, 1, '#c3c6d6'); mid.rect(p + 7, 40, 2, 1, '#8c8fa3'); mid.rect(p + 2, 37, 3, 2, '#6d7086');
      for (let k = 0; k < 3; k++) { mid.rect(p + 11 + k * 3, 41, 2, 3, '#d99a5c'); mid.px(p + 11 + k * 3, 41, '#f0c391'); }
      puffs.push([p + 3, 34]);
    } else if (n % 3 === 1) for (let k = 0; k < w - 8; k += 6) { const c = pick(r, ['#ff8a2a', '#e23c4c', '#ffd34d', '#7dbb4a']); for (const [dx, dy] of [[0, 0], [2, 0], [1, -2], [3, -1]]) mid.rect(x + 4 + k + dx, 42 + dy, 2, 2, mix(c, '#000000', dx * 0.06)); }
    else for (let k = 4; k < w - 5; k += 5) { const c = pick(r, ['#c2437c', '#e0a02e', '#2f8fa8', '#7a4fb0', '#f4dcd0']); mid.rect(x + k, 35, 4, 7, c); mid.rect(x + k, 35, 4, 1, mix(c, '#ffffff', 0.3)); mid.px(x + k + 1, 38, mix(c, '#000000', 0.3)); }
    x += w + ri(r, 1, 3);
  }
  for (let x = 0; x < mw; x += 6) { const y = 25 + Math.round(2 * Math.sin(x / 9)); mid.px(x, y - 1, '#1a1018'); glow.px(x, y, pick(r, ['#ffd27a', '#ff8fa8', '#ffe9b8'])); glow.rect(x - 1, y - 1, 3, 3, '#ffd27a|0.18'); }
  // A rickshaw parked by the wall, now and then.
  const near = canvas(), nw = W(len, 0.7);
  const RICK = ['....yyyyyyyyyyy...', '...ykkkkkkkkkkky..', '..ykkkkkkkkkkkkky.', '..yggggypppppppyy.', '.yggggggypppppppy.', '.gggggggyyyyyyyyyy', 'ggggwwgggrgrgrgrgg', 'lgggwwgggggggggggg', 'lggggggggggggggggr', '.kkkkkkkkkkkkkkkk.', '..tkt......tkt....', '..ttt......ttt....'];
  for (let x = ri(r, 40, 110); x < nw; x += ri(r, 130, 200)) stamp(near, x, GY - 12, RICK, { y: '#e9b92f', k: '#1d1a22', g: '#1f8a5a', p: '#3a2a34', w: '#a8c8d8', r: '#d8344c', l: '#fff2b0', t: '#0c0a10' });
  const w = W(len, 1), cv = canvas();
  cv.rect(0, GY, w, 1, '#6a4a4a'); cv.rect(0, GY + 1, w, 2, '#4a3238'); cv.rect(0, GY + 3, w, 1, '#1a1014'); cv.rect(0, GY + 4, w, VH, '#38242c');
  for (let y = GY + 4; y < VH; y += 4) for (let x = (y / 4) % 2 ? 0 : 4; x < w; x += 8) { cv.rect(x, y, 7, 3, pick(r, ['#432a32', '#3d262e', '#4a2f36'])); }
  for (let x = ri(r, 30, 90); x < w; x += ri(r, 120, 180)) { cv.rect(x, GY + 6, 16, 11, '#7a1f35'); cv.rect(x + 1, GY + 7, 14, 9, '#e7c9a0'); cv.disc(x + 8, GY + 11, 3, '#d8344c'); cv.rect(x + 3, GY + 15, 10, 1, '#7a1f35'); } // posters
  return { css: STEAM + GLOW, layers: [[0.05, town], [0.08, far.svg()], [0.45, mid.svg() + `<g class="gw">${glow.svg()}</g>` + steam(puffs)], [0.7, near.svg()], [1, cv.svg()]], fg: [] };
}

// ---------- on the roof of a night train ----------
function train(r, len) {
  const far = ridge(W(len, 0.04), 52, { r, minH: 10, maxH: 26, col: '#141a2e' });
  const tile = canvas();
  for (let x = 0; x < VW; x++) { const h = 3 + Math.round(2 * Math.sin((x / VW) * Math.PI * 6) + 1.5 * Math.sin((x / VW) * Math.PI * 14)); tile.rect(x, 52 - h, 1, 28 + h, '#0d1322'); }
  for (let k = 0; k < 7; k++) { const x = ri(r, 4, VW - 16), y = 47; tile.rect(x, y, 7, 5, '#171225'); for (let q = 0; q < 4; q++) tile.rect(x + q - 1, y - 1 - q, 9 - q * 2, 1, '#241a30'); tile.rect(x + 2, y + 2, 2, 2, '#ffcf73'); }
  const poles = canvas();
  for (const x of [20, 160]) { poles.rect(x, 22, 1, 40, '#07060c'); poles.rect(x - 4, 25, 9, 1, '#07060c'); poles.rect(x - 3, 28, 7, 1, '#07060c'); }
  for (let x = 0; x < VW; x++) { const q = ((x - 20 + 140) % 140) / 140; poles.px(x, 25 + Math.round(6 * 4 * q * (1 - q)), '#07060c|0.8'); }
  const loop = (id, cv, dur) => [`<g class="${id}">${cv.svg()}<g transform="translate(${VW} 0)">${cv.svg()}</g></g>`, `.${id}{--beat:1;animation:${id} ${dur}s linear infinite}@keyframes ${id}{to{transform:translateX(-${VW}px)}}`];
  const [fields, c1] = loop('trF', tile, 26), [wires, c2] = loop('trP', poles, 7);
  const w = W(len, 1), cv = canvas(), lit = canvas();
  cv.rect(0, GY, w, 1, '#7a4a58'); cv.rect(0, GY + 1, w, 2, '#5a2c3c'); cv.rect(0, GY + 3, w, 1, '#1c0c14'); cv.rect(0, GY + 4, w, 14, '#8a1f3c'); cv.rect(0, GY + 4, w, 1, '#b0365a'); cv.rect(0, GY + 15, w, 1, '#ffcc8a'); cv.rect(0, GY + 18, w, 2, '#2a121c'); cv.rect(0, GY + 20, w, 4, '#0c060a');
  for (let x = 6; x < w; x += 15) {
    if (Math.floor(x / 15) % 9 === 8) { cv.rect(x - 1, GY, 9, 20, '#0c060a'); cv.rect(x + 1, GY, 5, 1, '#5a2c3c'); continue; } // between two carriages
    lit.rect(x, GY + 6, 10, 7, '#ffcf73'); cv.rect(x - 1, GY + 5, 12, 9, '#3a1020');
    if (r() < 0.45) { const px = x + ri(r, 1, 6); lit.rect(px, GY + 9, 3, 4, '#5a2430'); lit.rect(px, GY + 7, 2, 2, '#5a2430'); } // somebody looking out
    lit.rect(x, GY + 6, 10, 1, '#fff0cc');
  }
  for (let x = ri(r, 30, 70); x < w; x += ri(r, 60, 100)) { cv.rect(x, GY - 2, 8, 2, '#3a2230'); cv.rect(x, GY - 2, 8, 1, '#5a3a4a'); }
  return { css: c1 + c2, layers: [[0.04, far], [null, fields], [null, wires], [1, cv.svg() + lit.svg()]], fg: [] };
}

// ---------- autumn ----------
function autumn(r, len) {
  const far = ridge(W(len, 0.05), 50, { r, minH: 8, maxH: 24, col: '#2a1630' });
  const LEAF = [['#6b2418', '#a03c20', '#d8622c', '#1c0e10'], ['#6b3a12', '#b5701c', '#e9a93a', '#1c0e10'], ['#5a1420', '#96243a', '#cf4456', '#1c0e10']];
  const tree = (cv, x, base, h, k) => {
    const [dark, body, light, trunk] = LEAF[k];
    cv.rect(x, base - h, 2, h, trunk); cv.rect(x - 3, base - h + 5, 3, 1, trunk); cv.rect(x + 2, base - h + 3, 4, 1, trunk);
    const puffs = Array.from({ length: 8 }, () => [x + ri(r, -8, 9), base - h - ri(r, -3, 6), ri(r, 3, 5)]);
    for (const [px, py, pr] of puffs) cv.disc(px, py + 1, pr, dark);
    for (const [px, py, pr] of puffs) cv.disc(px, py, pr - 1, body);
    for (const [px, py, pr] of puffs) if (pr > 3) { cv.disc(px - 1, py - 1, pr - 3, light); cv.px(px + 2, py + 1, light); }
  };
  const mid = canvas(), mw = W(len, 0.25), near = canvas(), nw = W(len, 0.6);
  mid.rect(0, 52, mw, VH - 52, '#1e1018');
  for (let x = ri(r, 0, 14); x < mw; x += ri(r, 16, 28)) tree(mid, x, 53, ri(r, 8, 14), ri(r, 0, 2));
  for (let x = ri(r, 20, 50); x < nw; x += ri(r, 70, 110)) tree(near, x, GY + 1, ri(r, 20, 27), ri(r, 0, 2));
  const w = W(len, 1), cv = canvas(), fence = canvas();
  for (let x = 0; x < w; x += 9) { fence.rect(x, GY - 9, 2, 10, '#3a2420'); fence.px(x, GY - 9, '#6a4638'); }
  fence.rect(0, GY - 7, w, 1, '#4a3028'); fence.rect(0, GY - 4, w, 1, '#4a3028');
  cv.rect(0, GY, w, VH - GY, '#24141a'); cv.rect(0, GY, w, 1, '#4a2a22');
  for (let i = 0; i < w * 2.2; i++) cv.rect(ri(r, 0, w), ri(r, GY - 1, VH - 1), ri(r, 1, 2), 1, pick(r, ['#a03c20', '#d8622c', '#b5701c', '#6b2418', '#96243a', '#4a2a22']));
  for (let x = ri(r, 40, 90); x < w; x += ri(r, 90, 150)) { // pumpkins and toadstools
    cv.disc(x, GY - 2, 3, '#d8622c'); cv.rect(x - 1, GY - 5, 1, 7, '#a03c20'); cv.rect(x + 2, GY - 4, 1, 5, '#a03c20'); cv.rect(x, GY - 7, 1, 2, '#4a6a2a');
    const m = x + ri(r, 20, 40); cv.rect(m, GY - 3, 2, 3, '#f0dccb'); cv.rect(m - 2, GY - 5, 6, 2, '#cf2f44'); cv.rect(m - 1, GY - 6, 4, 1, '#cf2f44'); cv.px(m, GY - 5, '#ffe9e0'); cv.px(m + 2, GY - 6, '#ffe9e0');
  }
  const a = fall('lfA', r, 45, ['#d8622c', '#e9a93a', '#cf4456'], 14, -50), b = fall('lfB', r, 18, ['#ffb35c', '#ff7a5a'], 8, -70);
  return { defs: a.defs + b.defs, css: a.css + b.css + S.FLUTTER_CSS, layers: [[0.05, far], [0.25, mid.svg()], [0.6, near.svg()], [0.85, fence.svg()], [1, cv.svg()]], fg: [], fixedFg: a.svg + b.svg + S.butterfly(r, '#ffb35c', '#cf4456') };
}

// ---------- the aquarium: a very big window full of dinner ----------
function aquarium(r, len) {
  const FISH = [['.oo....o', 'owoooooo', 'ooooooo.', '.oo...oo'], ['..oo..', 'owoo.o', 'oooooo', '..oo.o'], ['oo.o', 'wooo', 'oo.o']];
  const COL = ['#ff8a5c', '#ffcf5c', '#ff7aa8', '#8fe0d8', '#ffe0e8', '#c79aff'];
  let swim = '', css = '';
  for (let k = 0; k < 13; k++) {
    const cv = canvas(), right = r() < 0.5, kind = FISH[k % 3], c = pick(r, COL), n = k % 3 === 2 ? 5 : 1;
    for (let q = 0; q < n; q++) stamp(cv, q * 6 + (q % 2), (q * 3) % 7, kind, { o: q ? mix(c, '#000000', 0.12) : c, w: '#1a0a14' }, right);
    const [g, s] = cross(`fs${k}`, cv.svg(), right ? -40 : VW + 10, right ? VW + 10 : -40, ri(r, 24, 60), ri(r, 0, 60));
    swim += `<g transform="translate(0 ${ri(r, 8, 44)})">${g}</g>`; css += s;
  }
  // One whale shark, taking its time.
  const ws = canvas();
  for (let x = 0; x < 46; x++) { const h = Math.max(1, Math.round(5.5 * Math.sin(Math.min(1, (x + 4) / 26) * Math.PI * 0.5) * (x > 26 ? 1 - (x - 26) / 24 : 1))); ws.rect(x, 9 - h, 1, h, '#3f4f86'); ws.rect(x, 9, 1, Math.ceil(h * 0.6), '#8fa0cc'); if (x % 3 === 0 && h > 2) ws.px(x, 9 - ri(r, 1, h - 1), '#a8b8e0'); }
  ws.rect(44, 2, 2, 12, '#3f4f86'); ws.rect(42, 5, 2, 6, '#3f4f86'); ws.rect(20, 0, 3, 5, '#3f4f86'); ws.rect(16, 13, 6, 2, '#3f4f86'); ws.px(4, 8, '#0a0a14');
  const [shark, sc] = cross('whs', ws.svg(), VW + 20, -80, 74, ri(r, 5, 40));
  const jelly = Array.from({ length: 5 }, (_, k) => {
    const cv = canvas(), c = pick(r, ['#ff9cc0', '#ffc2d8', '#d8a0ff']);
    cv.rect(1, 0, 5, 1, c); cv.rect(0, 1, 7, 2, c); cv.rect(1, 1, 2, 1, '#ffffff|0.7'); for (const [x, h] of [[1, 5], [3, 7], [5, 4]]) for (let y = 0; y < h; y++) cv.px(x + (y % 3 === 1 ? 1 : 0), 3 + y, `${c}|0.7`);
    return `<g transform="translate(${ri(r, 0, VW - 8)} ${ri(r, 8, 34)})"><g class="jl" style="animation-delay:-${(k * 1.1).toFixed(1)}s">${cv.svg()}</g></g>`;
  }).join('');
  const back = canvas();
  ['#0e1238', '#121a4a', '#16245c', '#1a2e6c', '#152656'].forEach((c, i) => back.rect(0, i * 11, VW, 12, c));
  for (let k = 0; k < 6; k++) { const x = ri(r, 0, VW); for (let y = 0; y < 50; y++) back.rect(x - y * 0.5, y, 7, 1, '#7da0ff|0.07'); }
  const reef = canvas(), rw = W(len, 0.35);
  for (let x = 0; x < rw; x++) reef.rect(x, 51 - Math.round(2 * Math.sin(x / 11) + 1.5 * Math.sin(x / 4.3)), 1, 12, '#2a1f4a');
  for (let x = ri(r, 0, 8); x < rw; x += ri(r, 7, 15)) {
    const c = pick(r, ['#ff7a9c', '#e0507c', '#ffb35c', '#8a4fb0', '#3f9a8c']), k = ri(r, 0, 2);
    if (k === 0) { reef.rect(x, 43, 1, 9, c); reef.rect(x - 2, 45, 1, 4, c); reef.rect(x - 2, 48, 3, 1, c); reef.rect(x + 2, 42, 1, 5, c); reef.rect(x, 46, 3, 1, c); } else if (k === 1) { reef.disc(x, 49, 3, c); reef.px(x - 1, 47, mix(c, '#ffffff', 0.5)); } else for (let y = 0; y < 12; y++) reef.px(x + Math.round(Math.sin(y / 2)), 51 - y, '#3f9a8c');
  }
  const bub = canvas(); for (let i = 0; i < 26; i++) bub.px(ri(r, 0, VW), ri(r, 0, VH - 1), '#d8e8ff|0.6');
  // The hall: pillars, a rail and a shiny floor with the tank's light on it.
  const w = W(len, 1), cv = canvas();
  for (let x = ri(r, 60, 100); x < w; x += 118) { cv.rect(x, 0, 6, GY, '#150a18'); cv.rect(x, 0, 1, GY, '#3a2440'); }
  cv.rect(0, GY - 3, w, 3, '#1d0f20'); cv.rect(0, GY - 3, w, 1, '#4a3252'); cv.rect(0, GY, w, VH, '#221428'); cv.rect(0, GY, w, 1, '#3f2a4a');
  for (let i = 0; i < w * 0.9; i++) cv.rect(ri(r, 0, w), ri(r, GY + 1, VH - 1), ri(r, 2, 7), 1, pick(r, ['#2c1a36', '#33204a', '#3a2a5c']));
  css += sc + '.jl{animation:jl 5s ease-in-out infinite}@keyframes jl{50%{transform:translateY(-5px)}}.bu{animation:bu 11s linear infinite}@keyframes bu{to{transform:translateY(-80px)}}';
  return { css, layers: [[null, back.svg() + shark], [0.35, reef.svg()], [null, swim + jelly + `<g class="bu">${bub.svg()}<g transform="translate(0 ${VH})">${bub.svg()}</g></g>`], [1, cv.svg()]], fg: [] };
}

// ---------- Ali's desk ----------
function desk(r, len) {
  const room = canvas(), rw = W(len, 0.3);
  room.rect(0, 0, rw, VH, '#3a2440');
  for (let i = 0; i < rw; i += 12) room.rect(i, 0, 1, VH, '#422a49');
  for (let x = ri(r, 6, 20), k = ri(r, 0, 2); x < rw; k++) {
    if (k % 3 === 0) { // the window, with the city outside
      room.rect(x, 6, 40, 34, '#4a2c3c'); room.rect(x + 2, 8, 36, 30, '#0d1024');
      for (let q = 0; q < 6; q++) { const h = ri(r, 7, 19); room.rect(x + 2 + q * 6, 38 - h, 6, h, pick(r, ['#171d33', '#1c2340'])); for (let y = 40 - h; y < 37; y += 3) if (r() < 0.5) room.px(x + 4 + q * 6, y, '#ffcf73'); }
      for (let q = 0; q < 7; q++) room.px(x + ri(r, 4, 36), ri(r, 9, 18), '#ffffff|0.7');
      room.rect(x + 19, 8, 2, 30, '#4a2c3c'); room.rect(x - 1, 40, 42, 2, '#5c3a4a');
      for (const c of [x - 3, x + 36]) { room.rect(c, 4, 7, 38, '#a83256'); room.rect(c + 2, 4, 1, 38, '#8a2444'); room.rect(c + 5, 4, 1, 38, '#c74a70'); }
      x += 58;
    } else if (k % 3 === 1) { // shelves
      for (const y of [18, 34]) { room.rect(x, y, 44, 2, '#5c3a30'); room.rect(x, y, 44, 1, '#7a5040'); for (let q = 1; q < 40;) { const h = ri(r, 6, 11), b = ri(r, 2, 3); if (r() < 0.82) { const c = pick(r, ['#d8344c', '#ff6f91', '#e0a02e', '#7a4fb0', '#2f8f88', '#ffe0e8', '#8a2444']); room.rect(x + q, y - h, b, h, c); room.px(x + q, y - h + 2, '#ffffff|0.5'); } q += b + (r() < 0.15 ? 4 : 0); } }
      room.disc(x + 38, 11, 3, '#3f7a4a'); room.disc(x + 35, 13, 2, '#2f6038'); room.rect(x + 36, 14, 5, 4, '#c96a4a');
      x += 56;
    } else { // a poster of a familiar cat
      room.rect(x, 9, 22, 28, '#ffe0e8'); room.rect(x + 1, 10, 20, 26, '#ff6f91'); room.disc(x + 11, 25, 6, '#2a0a18'); room.rect(x + 5, 16, 3, 5, '#2a0a18'); room.rect(x + 14, 16, 3, 5, '#2a0a18'); room.rect(x + 8, 24, 2, 2, '#ffcc33'); room.rect(x + 13, 24, 2, 2, '#ffcc33');
      x += 36;
    }
  }
  // On the desk: screens full of code, and the usual clutter.
  const cv = canvas(), lit = canvas(), nw = W(len, 0.75);
  let code = '', puffs = [], css = STEAM + GLOW + '.cd{animation:cd 14s steps(24,end) infinite}@keyframes cd{to{transform:translateY(-24px)}}.cu{animation:cu 1.1s steps(1,end) infinite}@keyframes cu{50%{opacity:0}}', defs = '';
  for (let x = ri(r, 14, 40), k = 0; x < nw; k++) {
    lit.disc(x + 22, 34, 19, '#ff6f91|0.07');
    cv.rect(x, 20, 45, 28, '#120810'); cv.rect(x, 20, 45, 1, '#3a2434'); cv.rect(x + 1, 21, 43, 25, '#2c1c3a'); cv.rect(x + 19, 48, 7, 6, '#120810'); cv.rect(x + 13, 54, 19, 2, '#1d0f1a');
    const text = canvas();
    for (let y = 0; y < 24; y += 2) { let q = pick(r, [0, 2, 2, 4, 6]); for (let n = ri(r, 1, 4); n-- && q < 32;) { const w = ri(r, 2, 9), c = pick(r, ['#ff6f91', '#ffcc33', '#ffe0e8', '#ff2266', '#8fe0d8', '#a8456a']); text.rect(q, y, w, 1, c); text.rect(q, y + 24, w, 1, c); text.rect(q, y + 48, w, 1, c); q += w + 1; } }
    defs += `<clipPath id="scr${k}"><rect x="${x + 4}" y="22" width="39" height="23"/></clipPath>`;
    for (let y = 22; y < 45; y += 2) cv.px(x + 2, y, '#5a2c44');
    code += `<g clip-path="url(#scr${k})"><g transform="translate(${x + 5} 22)"><g class="cd">${text.svg()}</g></g></g><rect class="cu" x="${x + 30}" y="42" width="2" height="2" fill="#ffcc33"/>`;
    // keyboard, a mug, a duck to explain bugs to
    cv.rect(x + 3, 53, 32, 3, '#3a2434'); for (let q = 0; q < 30; q += 2) cv.rect(x + 4 + q, 53, 1, 1, q % 7 === 0 ? '#ff6f91' : '#8a6a7c');
    const m = x + 52; cv.rect(m, 49, 6, 7, '#ff2266'); cv.rect(m, 49, 6, 1, '#ff8fab'); cv.rect(m + 6, 51, 2, 3, '#ff2266'); cv.px(m + 6, 52, '#2a1626'); puffs.push([m + 2, 45]);
    const d = x + 64; cv.rect(d, 52, 7, 4, '#ffcc33'); cv.rect(d + 4, 48, 4, 4, '#ffcc33'); cv.px(d + 6, 49, '#1b0a16'); cv.rect(d + 8, 50, 2, 1, '#ff8a2a'); cv.px(d - 1, 51, '#ffcc33');
    if (r() < 0.7) { const l = x + 80; cv.rect(l, 54, 8, 2, '#5c2a40'); cv.rect(l + 4, 36, 1, 18, '#7a3a56'); cv.rect(l - 4, 32, 11, 1, '#c74a70'); cv.rect(l - 5, 33, 13, 4, '#c74a70'); lit.rect(l - 4, 37, 11, 1, '#fff0cc'); for (let y = 38; y < 56; y++) lit.rect(l - 4 - (y - 38) * 0.5, y, 11 + (y - 38), 1, '#ffd27a|0.12'); }
    x += ri(r, 98, 120);
  }
  const w = W(len, 1), top = canvas();
  top.rect(0, GY, w, 1, '#b0705a'); top.rect(0, GY + 1, w, 3, '#8a4f40'); top.rect(0, GY + 4, w, 1, '#3a1c1a'); top.rect(0, GY + 5, w, VH, '#5c3230');
  for (let i = 0; i < w * 0.7; i++) top.rect(ri(r, 0, w), ri(r, GY + 6, VH - 1), ri(r, 3, 12), 1, pick(r, ['#522b2a', '#673a36']));
  for (let x = ri(r, 10, 40); x < w; x += 74) { top.rect(x, GY + 8, 52, 13, '#4a2626'); top.rect(x + 1, GY + 9, 50, 11, '#643834'); top.rect(x + 22, GY + 13, 8, 2, '#e0a02e'); }
  for (let x = ri(r, 40, 80); x < w; x += ri(r, 90, 140)) { const c = pick(r, ['#ffe08a', '#ffb3c6', '#ff8fab']); top.rect(x, GY + 1, 7, 7, c); top.rect(x + 1, GY + 3, 5, 1, mix(c, '#5a1a30', 0.5)); top.rect(x + 1, GY + 5, 3, 1, mix(c, '#5a1a30', 0.5)); } // sticky notes
  return { css, defs, layers: [[0.3, room.svg()], [0.75, cv.svg() + `<g class="gw">${lit.svg()}</g>` + code + steam(puffs)], [1, top.svg()]], fg: [] };
}

// ---------- the Thar desert, also known as the big litter box ----------
function desert(r, len) {
  const dune = (w, base, amp, k, col, lit) => {
    const cv = canvas(), p = r() * 6.3, h = x => amp * (0.55 + 0.45 * Math.sin(x / k + p)) + amp * 0.25 * Math.sin(x / (k * 0.43) + p * 2);
    for (let x = 0; x < w; x++) { const y = Math.round(base - h(x)); cv.rect(x, y, 1, VH - y, col); if (h(x + 1) > h(x)) { cv.rect(x, y, 1, 2, lit); if (x % 2) cv.px(x, y + 2, lit); } }
    return cv;
  };
  const far = dune(W(len, 0.06), 48, 12, 31, '#3a1f38', '#5c3450'), mid = dune(W(len, 0.2), 54, 9, 24, '#4f2a3c', '#7a4650');
  const CAMEL = ['...........cc.', '...cc......ccc', '..cccc.....c..', '.cccccc...cc..', 'cccccccccccc..', 'ccccccccccc...', 'c.cc....cc....', '..c.c...c.c...', '..c.c...c.c...', '..c.c...c.c...'];
  const cam = canvas();
  for (let k = 0; k < 4; k++) { stamp(cam, k * 21, 0, CAMEL, { c: '#1c0c18' }); if (k < 3) cam.rect(k * 21 + 13, 2, 9, 1, '#1c0c18'); cam.rect(k * 21 + 3, 1, 3, 2, pick(r, ['#c2437c', '#e0a02e', '#d8344c'])); }
  const [walk, css] = cross('cml', cam.svg(), -95, VW + 20, 120, ri(r, 20, 60));
  const camp = canvas(), glow = canvas(), cw = W(len, 0.5);
  for (let x = ri(r, 50, 100); x < cw; x += ri(r, 150, 210)) {
    glow.disc(x + 22, GY - 3, 11, '#ff9a4a|0.16');
    for (let k = 0; k < 13; k++) camp.rect(x + 6 - k / 2, GY - 13 + k, 2 + k, 1, k % 4 < 2 ? '#a83256' : '#e7c9a0'); camp.rect(x + 5, GY - 6, 4, 6, '#2a1018');
    camp.rect(x + 19, GY - 1, 7, 1, '#3a2018'); glow.rect(x + 21, GY - 4, 3, 3, '#ff8a2a'); glow.rect(x + 22, GY - 6, 1, 3, '#ffd34d');
    const t = x + ri(r, 50, 80); camp.rect(t, GY - 14, 2, 15, '#1c1018'); camp.rect(t - 9, GY - 18, 20, 3, '#24301f'); camp.rect(t - 6, GY - 20, 14, 2, '#2f3f28'); camp.rect(t - 4, GY - 15, 4, 1, '#1c1018'); // a khejri tree
  }
  const w = W(len, 1), cv = canvas();
  cv.rect(0, GY, w, VH - GY, '#7a4a48'); cv.rect(0, GY, w, 1, '#b07a68');
  for (let y = GY + 3; y < VH; y += 3) for (let x = 0; x < w; x++) if (Math.sin(x / 7 + y * 1.9) > 0.35) cv.px(x, y + Math.round(Math.sin(x / 9 + y)), '#8f5a54');
  for (let i = 0; i < w * 0.6; i++) cv.px(ri(r, 0, w), ri(r, GY + 1, VH - 1), pick(r, ['#a06a5c', '#6a3e40']));
  return { css: css + GLOW, layers: [[0.06, far.svg()], [0.2, mid.svg()], [null, `<g transform="translate(0 ${GY - 14})">${walk}</g>`], [0.5, `<g class="gw">${glow.svg()}</g>` + camp.svg()], [1, cv.svg()]], fg: [] };
}

// ---------- the moon ----------
function moon(r, len) {
  const sky = canvas(), tw = canvas();
  for (let i = 0; i < 130; i++) sky.px(ri(r, 0, VW - 1), ri(r, 0, 50), `#ffffff|${(0.3 + r() * 0.6).toFixed(2)}`);
  for (let i = 0; i < 16; i++) { const x = ri(r, 2, VW - 3), y = ri(r, 3, 40); tw.rect(x - 1, y, 3, 1, '#ffe0e8'); tw.rect(x, y - 1, 1, 3, '#ffe0e8'); }
  const [ex, ey] = [168, 22]; // home
  sky.disc(ex, ey, 17, '#7db4ff|0.12'); sky.disc(ex, ey, 13, '#3f7fd0'); sky.disc(ex - 1, ey - 1, 11, '#5a9ce4');
  for (const [x, y, q] of [[-6, -5, 4], [-3, -2, 3], [5, 3, 4], [3, 7, 2], [7, -6, 2]]) sky.disc(ex + x, ey + y, q, '#6fbf7a');
  for (const [x, y, w] of [[-9, 1, 9], [0, -8, 8], [-4, 8, 7], [4, -1, 7]]) sky.rect(ex + x, ey + y, w, 1, '#ffffff|0.85');
  for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) if (x * x + y * y <= 174 && (x + 6) ** 2 + (y + 5) ** 2 > 190 && (x + y) % 2 === 0) sky.px(ex + x, ey + y, '#12030b|0.6');
  const hills = canvas(), hw = W(len, 0.15);
  for (let x = 0; x < hw; x++) { const h = 6 + 4 * Math.sin(x / 19) + 2 * Math.sin(x / 7.3); hills.rect(x, 54 - h, 1, 30, '#54435a'); hills.rect(x, 54 - h, 1, 1, '#7a6580'); }
  const mid = canvas(), mw = W(len, 0.5);
  for (let x = ri(r, 40, 80), k = ri(r, 0, 1); x < mw; x += ri(r, 110, 150), k++) {
    if (k % 2) { // a rocket that has seen better days
      mid.rect(x, 30, 9, 22, '#ffe0e8'); mid.rect(x + 1, 27, 7, 3, '#ff2266'); mid.rect(x + 2, 25, 5, 2, '#ff2266'); mid.rect(x + 4, 23, 1, 2, '#ff2266'); mid.rect(x + 7, 30, 2, 22, '#d8a8b8'); mid.disc(x + 4, 36, 2, '#3f7fd0'); mid.rect(x, 43, 9, 2, '#ff6f91'); mid.rect(x - 4, 47, 4, 8, '#ff2266'); mid.rect(x + 9, 47, 4, 8, '#ff2266'); mid.rect(x + 2, 52, 5, 2, '#54435a');
    } else { mid.rect(x, 36, 1, 20, '#d8c8d8'); mid.rect(x + 1, 36, 13, 8, '#ff6f91'); mid.rect(x + 4, 39, 2, 3, '#ffe0e8'); mid.rect(x + 9, 39, 2, 3, '#ffe0e8'); mid.rect(x + 6, 40, 3, 3, '#ffe0e8'); mid.px(x + 6, 38, '#ffe0e8'); mid.px(x + 8, 38, '#ffe0e8'); } // her flag
  }
  const w = W(len, 1), cv = canvas();
  mid.rect(0, 54, mw, VH, '#6a566e');
  cv.rect(0, GY, w, VH - GY, '#8a7488'); cv.rect(0, GY, w, 1, '#c4aebe'); cv.rect(0, GY + 1, w, 1, '#a08a9c');
  for (let i = 0; i < w * 1.1; i++) cv.px(ri(r, 0, w), ri(r, GY + 2, VH - 1), pick(r, ['#7a6478', '#9c8698', '#6a566a']));
  for (let x = ri(r, 0, 20); x < w; x += ri(r, 18, 38)) { const y = ri(r, GY + 5, VH - 6), q = ri(r, 3, 8); cv.rect(x - q, y, q * 2, 3, '#665064'); cv.rect(x - q + 1, y - 1, q * 2 - 2, 1, '#584456'); cv.rect(x - q + 1, y + 3, q * 2 - 2, 1, '#b49eae'); }
  return { css: '', night: true, layers: [[null, wall(S.SKY[0], 0, 60) + sky.svg() + `<g class="tw">${tw.svg()}</g>`], [0.15, hills.svg()], [0.5, mid.svg()], [1, cv.svg()]], fg: [] };
}

module.exports = { bazaar, train, autumn, aquarium, desk, desert, moon };
