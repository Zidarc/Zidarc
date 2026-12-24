// The lower floors, drawn from GitHub data: the meter room (stats) and the lobby noticeboard (recent activity).
const B = require('./building');
const { CELL, SIGN, text, para, measure, clip } = B;

const num = n => n.toLocaleString('en-US');
const LAMP = ['   |   ', '  _|_  ', ' /___\\ ', '  * *  '];
const PEEK = [' /\\_/\\ ', '( o.o )', ' > ^ < '];
const JARS = [['#e2483d', '#a92c2c'], ['#ffb52e', '#c98a1c'], ['#4f8cc4', '#2f659a'], ['#5db36f', '#3a8450'], ['#ff8fab', '#cf5877'], ['#a274e0', '#7748b5']];

const meters = s => c => {
  const { cv, phone, t, L, R } = c, gx = Math.round(L / CELL), w = phone ? 102 : 240;
  let svg = text('Meter room', L, 58, { font: 'sign', size: SIGN.m, fill: t.text }), spin = '';
  // A lamp on its wire, drawn on the wall in ASCII.
  svg += B.ascii(LAMP, R - 7 * 9 - (phone ? 0 : 42), 15, { bold: true, fill: t.chalk, paint: q => q === '*' ? t.gold : null });
  // Electricity meters: a glass window, number wheels and a turning disc.
  const list = [[s.contributions, 'contributions this year'], [s.commits, 'commits this year'], [s.current, `day streak (best: ${s.longest})`], [s.repos, 'repositories']];
  const cols = phone ? 2 : 4, mw = phone ? 47 : 51, gap = Math.floor((w - cols * mw) / (cols - 1)), mh = 35, top = 26, rh = mh + 17;
  let low = 0;
  list.forEach(([value, label], i) => {
    const x = gx + (i % cols) * (mw + gap), y = top + Math.floor(i / cols) * rh;
    cv.rect(x, y, mw, mh, '#2b2a33'); cv.rect(x, y, mw, 1, '#6b6a78'); cv.rect(x + 1, y + 1, mw - 2, mh - 3, '#474653');
    cv.rect(x + 4, y + 4, mw - 8, mh - 9, '#e9e4d0'); cv.rect(x + 4, y + 4, mw - 8, 1, '#fffdf0'); cv.rect(x + 4, y + mh - 6, mw - 8, 1, '#b9b294');
    for (const [a, b] of [[2, 2], [mw - 3, 2], [2, mh - 4], [mw - 3, mh - 4]]) cv.px(x + a, y + b, '#9a99a8');
    const digits = String(value).padStart(4, '0'), dw = 8, dx = x + ((mw - digits.length * dw) >> 1);
    [...digits].forEach((d, k) => {
      const idle = k < digits.length - String(value).length, px = dx + k * dw;
      cv.rect(px, y + 8, dw - 1, 12, '#17161d'); cv.rect(px, y + 13, dw - 1, 1, '#24232c');
      svg += text(d, (px + (dw - 1) / 2) * CELL + 1, (y + 17) * CELL + 2, { font: 'sign', size: SIGN.m, fill: idle ? '#77738a' : '#fff3d6', anchor: 'middle' });
    });
    cv.rect(x + 8, y + 23, mw - 16, 3, '#8f8a78'); cv.rect(x + 8, y + 23, mw - 16, 1, '#c9c3ab');
    spin += `<rect class="disc" x="${(x + 8) * CELL}" y="${(y + 23) * CELL}" width="12" height="9" fill="#c9372f" style="animation-duration:${[5, 6, 9, 14][i]}s"/>`;
    const lab = para(label, (x + mw / 2) * CELL, (y + mh) * CELL + 21, mw * CELL + 6, { size: 15, lh: 19, fill: t.text, anchor: 'middle' });
    svg += lab.svg; low = Math.max(low, lab.end);
  });
  svg += `<g shape-rendering="crispEdges">${spin}</g>`;

  // Sweet jars, filled by how much of the code is in each language.
  const jt = Math.ceil(low / CELL) + (phone ? 12 : 13), jc = phone ? 3 : 6, jw = phone ? 24 : 26, jh = 24, step = Math.floor((w - jw) / (jc - 1)), jr = jh + 21, max = Math.max(...s.langs.map(l => l.pct));
  for (let r = 0; r < Math.ceil(s.langs.length / jc); r++) { cv.rect(gx - 2, jt + r * jr + jh + 1, w + 4, 2, '#7c4d30'); cv.rect(gx - 2, jt + r * jr + jh + 1, w + 4, 1, '#a0683f'); cv.rect(gx - 2, jt + r * jr + jh + 3, w + 4, 1, t.slabLo); }
  s.langs.forEach((l, i) => {
    const x = gx + (i % jc) * step, y = jt + Math.floor(i / jc) * jr, [hi, lo] = JARS[i % JARS.length];
    cv.rect(x + 3, y, jw - 6, 3, '#a92c2c'); cv.rect(x + 3, y, jw - 6, 1, '#d1584f');
    cv.rect(x + 1, y + 3, jw - 2, jh - 2, '#cfe6ea'); cv.rect(x, y + 5, jw, jh - 5, '#cfe6ea'); cv.rect(x + jw - 2, y + 5, 2, jh - 5, '#a5c6ce');
    const fill = Math.max(2, Math.round((l.pct / max) * (jh - 7)));
    for (let k = 0; k < fill; k++) for (let j = 1; j < jw - 2; j++) cv.px(x + j, y + jh - 1 - k, (j + k * 2) % 5 < 2 || (k % 3 === 0 && j % 4 === 1) ? lo : hi);
    cv.rect(x + 2, y + 6, 1, jh - 9, '#ffffff');
    const mx = (x + jw / 2) * CELL, ty = (y + jh + 4) * CELL + 17;
    svg += text(clip(l.name, step * CELL, 'bold', 15), mx, ty, { font: 'bold', size: 15, fill: t.text, anchor: 'middle' }) + text(`${l.pct.toFixed(0)}%`, mx, ty + 19, { size: 15, fill: t.soft, anchor: 'middle' });
  });
  const y = (jt + Math.ceil(s.langs.length / jc) * jr) * CELL + 21;
  const rest = para(`Also ${num(s.stars)} stars, ${num(s.prs)} pull requests, ${num(s.issues)} issues and ${num(s.followers)} followers, over ${s.years} years on GitHub.`, L, y, R - L, { size: 16, lh: 22, fill: t.soft });
  return { svg: svg + rest.svg, h: Math.ceil(rest.end / CELL) + 8, freeze: '.disc{transform:translateX(30px)}', css: '.disc{animation:disc 6s linear infinite}' + `@keyframes disc{0%{transform:none;opacity:0}5%,95%{opacity:1}100%{transform:translateX(${(mw - 20) * CELL}px);opacity:0}}` };
};

const PAPER = ['#fff3d6', '#ffe08a', '#ffd3dc', '#d6ecd0', '#fff3d6', '#cfe4f2'];
const board = items => c => {
  const { cv, phone, t, L, R } = c, gx = Math.round(L / CELL), w = phone ? 102 : 240, cols = phone ? 2 : 3, rows = Math.max(1, Math.ceil(items.length / cols));
  const nh = phone ? 32 : 29, top = 26, cw = Math.floor((w - 6) / cols), h = rows * (nh + 4) + 7;
  let svg = text('Lobby noticeboard', L, 58, { font: 'sign', size: SIGN.m, fill: t.text });
  // An ASCII Billo on top of the board, reading along.
  const px = R - 7 * 9 - (phone ? 0 : 30);
  svg += B.shape(PEEK, px, top * CELL - 45, { fill: '#0c0a14' }) + B.ascii(PEEK, px, top * CELL - 45, { fill: '#aeb4ec', paint: (q, x, y) => y === 1 && q === 'o' ? '#ffc53d' : (y === 1 && q === '.') || q === '^' ? '#ff7d9c' : null });
  cv.rect(gx, top, w, h, '#6b3e24'); cv.rect(gx, top, w, 1, '#a0683f'); cv.rect(gx + 2, top + 2, w - 4, h - 4, '#b98350');
  for (let i = 0; i < w * 1.4; i++) cv.px(B.ri(c.r, gx + 2, gx + w - 3), B.ri(c.r, top + 2, top + h - 3), i % 2 ? '#a87142' : '#c99462');
  cv.rect(gx, top + h, w, 1, t.slabLo);
  if (!items.length) svg += text('Nothing pinned up lately. Probably deep in a refactor.', L + 24, (top + 20) * CELL, { font: 'bold', size: 16, fill: '#2a1a12' });
  items.forEach((it, i) => {
    // Pinned by hand, so never quite level.
    const x = gx + 4 + (i % cols) * cw, y = top + 5 + Math.floor(i / cols) * (nh + 4) + [0, 1, 0, 1, 0, 1][i], nw = cw - 3, tx = (x + 4) * CELL, max = (nw - 7) * CELL;
    cv.rect(x + 1, y + 1, nw, nh, '#8a5a34'); cv.rect(x, y, nw, nh, PAPER[i % PAPER.length]);
    cv.rect(x + (nw >> 1) - 1, y - 1, 3, 3, i % 2 ? '#12666a' : '#c9372f'); cv.px(x + (nw >> 1) - 1, y - 1, '#ffffff');
    const [owner, repo] = it.what.split('/'), mine = owner === 'Zidarc';
    const when = new Date(it.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
    const lh = phone ? 20 : 21, y0 = y * CELL + (phone ? 27 : 26);
    svg += text(clip(it.did, max, 'body', 14), tx, y0, { size: 14, fill: '#5a3a26' }) + text(clip(repo, max, 'bold', phone ? 15 : 17), tx, y0 + lh, { font: 'bold', size: phone ? 15 : 17, fill: '#2a1a12' })
      + text(clip(mine ? when : `by ${owner}`, max, 'body', 14), tx, y0 + lh * 2, { size: 14, fill: '#5a3a26' }) + (mine ? '' : text(when, tx + (phone ? 0 : max), y0 + lh * (phone ? 3 : 2), { size: 14, fill: '#5a3a26', anchor: phone ? undefined : 'end' }));
  });
  return { svg, h: top + h + 9 };
};

module.exports = {
  renderStats: s => B.floor('meters', `Meter room: ${num(s.contributions)} contributions and ${num(s.commits)} commits this year, ${s.current} day streak (best ${s.longest}), ${s.repos} repositories, ${s.stars} stars, ${s.prs} pull requests, ${s.issues} issues, ${s.followers} followers. Languages: ${s.langs.map(l => `${l.name} ${l.pct.toFixed(0)}%`).join(', ')}.`, meters(s)),
  renderActivity: items => B.floor('board', `Lobby noticeboard, recent public activity: ${items.map(i => `${i.did} ${i.what} on ${i.date}`).join('; ') || 'nothing lately'}.`, board(items)),
};
