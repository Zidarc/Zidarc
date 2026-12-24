// The shops: one floor per featured project, each with a painted board and something going on in its window.
// Edit PROJECTS here. Matches the pinned repos on github.com/Zidarc.
const B = require('./building');
const D = require('./decor');
const M = require('./scene/cat-model');
const { CELL, SIGN, PAINT, para, measure, lettering } = B;

const PROJECTS = [
  { id: 'cyber-loop', name: 'Cyber-Loop', paint: 'teal', art: arcade, sees: 'two arcade cabinets under a glowing puzzle graph',
    desc: "A real-time puzzle game for teams, made for DevDay'26. Everyone races through graph puzzles on one live leaderboard.",
    tech: 'React, Vite, TypeScript, Express, Supabase' },
  { id: 'portfolio', name: 'Portfolio', paint: 'red', art: studio, sees: 'an easel with a crayon drawing of a house and a cat',
    desc: 'A portfolio drawn in crayon, stroke by stroke. Write a question on its sketchpad and an AI reads your handwriting and answers from my repos and blog.',
    tech: 'React, TypeScript, SVG, RAG with Groq and Gemini' },
  { id: 'ishara', name: 'Ishara', paint: 'gold', art: campus, sees: 'a student with a white cane following a tactile path across campus',
    desc: 'Helps blind and low-vision students get around campus. It spots obstacles on the phone itself and warns with sound and vibration.',
    tech: 'Python, on-device vision, Unity AR, C#' },
  { id: 'zidarc', name: 'This building', paint: 'plum', art: billoWindow, sees: 'Billo the cat looking out between pink curtains',
    desc: 'The profile you are looking at. GitHub Actions redraws it every 3 hours, and Billo is a real pet you feed by opening an issue. No server: the repo is her database.',
    tech: 'Node.js, SVG, GitHub Actions' },
];

// ---------- window displays (x, y, w, h in cells) ----------
function arcade(cv, x, y, w, h, r) {
  cv.rect(x, y, w, h, '#123039'); cv.rect(x, y + h - 6, w, 6, '#0b2028'); cv.rect(x, y + h - 6, w, 1, '#1f4a55');
  // The puzzle, projected on the back wall.
  const nodes = [[6, 10], [15, 4], [25, 9], [36, 4], [47, 8], [w - 6, 4]].filter(([nx]) => nx < w - 2);
  nodes.slice(1).forEach(([bx, by], i) => { const [ax, ay] = nodes[i], n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); for (let k = 0; k <= n; k += 1) if (k % 3) cv.px(x + ax + Math.round((bx - ax) * k / n), y + ay + Math.round((by - ay) * k / n), '#4fb8b0'); });
  nodes.forEach(([nx, ny], i) => { cv.rect(x + nx - 1, y + ny - 1, 3, 3, i % 2 ? '#ff8fab' : '#ffc857'); cv.px(x + nx, y + ny, '#fff6e0'); });
  const cab = (cx, body, lo, scr) => {
    const t = y + h - 25;
    cv.rect(cx, t, 14, 23, body); cv.rect(cx + 12, t, 2, 23, lo); cv.rect(cx, t, 14, 4, '#ffc857'); cv.rect(cx + 2, t + 1, 9, 2, '#a92c2c');
    cv.rect(cx + 1, t + 5, 11, 8, '#0b0e18'); cv.rect(cx + 2, t + 6, 9, 6, scr[0]);
    for (let k = 0; k < 9; k++) cv.px(cx + 2 + B.ri(r, 0, 8), t + 6 + B.ri(r, 0, 5), scr[1]);
    cv.rect(cx - 1, t + 13, 15, 3, lo); cv.rect(cx + 2, t + 12, 1, 2, '#e2483d'); cv.px(cx + 7, t + 13, '#ffd34d'); cv.px(cx + 9, t + 13, '#7fb6e6');
    cv.rect(cx, t + 23, 3, 1, '#07141a'); cv.rect(cx + 11, t + 23, 3, 1, '#07141a');
  };
  cab(x + Math.round(w * 0.16), '#a92c2c', '#6e1a1e', ['#2b1240', '#ff8fab']);
  cab(x + Math.round(w * 0.56), '#e8dcc0', '#b3a37f', ['#0f3a2a', '#9fe0c0']);
}
function studio(cv, x, y, w, h) {
  cv.rect(x, y, w, h, '#ead9b8'); cv.rect(x, y, w, 5, '#dcc79e'); cv.rect(x, y + h - 6, w, 6, '#a0683f'); cv.rect(x, y + h - 6, w, 1, '#c08a58');
  const ex = x + Math.round(w / 2) - 14, ey = y + 4;
  // Easel legs splay out from behind the paper.
  for (let k = 0; k < h - 5; k++) { const o = Math.round(k * 0.45); cv.rect(ex + 12 - o, y + 1 + k, 2, 1, '#6b3e24'); cv.rect(ex + 14 + o, y + 1 + k, 2, 1, '#6b3e24'); }
  cv.rect(ex - 1, ey + 20, 30, 2, '#7c4d30');
  cv.rect(ex, ey, 28, 20, '#fffdf4'); cv.rect(ex + 27, ey, 1, 20, '#d5c8a8'); cv.rect(ex, ey + 19, 28, 1, '#d5c8a8');
  // Crayon drawing: sun, house, grass, black cat.
  cv.rect(ex + 21, ey + 3, 3, 3, '#ffb52e'); cv.px(ex + 22, ey + 1, '#ffb52e'); cv.px(ex + 25, ey + 4, '#ffb52e'); cv.px(ex + 19, ey + 4, '#ffb52e'); cv.px(ex + 22, ey + 7, '#ffb52e');
  for (let k = 0; k < 5; k++) cv.rect(ex + 7 - k, ey + 4 + k, 1 + k * 2, 1, k % 2 ? '#e2483d' : '#c9372f');
  cv.rect(ex + 4, ey + 9, 7, 7, '#7fb6e6'); cv.rect(ex + 6, ey + 12, 3, 4, '#8a5a34');
  for (let k = 0; k < 24; k++) cv.rect(ex + 2 + k, ey + 16 - (k % 3 === 0), 1, 2, k % 2 ? '#3f9a55' : '#5db36f');
  cv.rect(ex + 16, ey + 11, 6, 5, '#1c1c27'); cv.px(ex + 16, ey + 10, '#1c1c27'); cv.px(ex + 21, ey + 10, '#1c1c27'); cv.px(ex + 17, ey + 12, '#ffc857'); cv.px(ex + 20, ey + 12, '#ffc857');
  // Crayons standing in a jar, and a few dropped ones.
  const jar = x + w - 11, cols = ['#e2483d', '#ffb52e', '#3f9a55', '#4f8cc4'];
  cols.forEach((c, i) => { const t = y + h - 15 - (i % 2) * 2; cv.rect(jar + i * 2, t, 2, 8, c); cv.px(jar + i * 2, t - 1, c); });
  cv.rect(jar - 1, y + h - 10, 10, 7, '#9fc6d8'); cv.rect(jar - 1, y + h - 10, 2, 7, '#cfe6ef');
  cv.rect(x + 3, y + h - 4, 7, 2, '#e2483d'); cv.px(x + 10, y + h - 4, '#e2483d'); cv.rect(x + 5, y + h - 4, 1, 2, '#fff3d6');
}
function campus(cv, x, y, w, h, r) {
  cv.rect(x, y, w, h, '#f3b877'); cv.rect(x, y, w, 8, '#e79a68'); cv.rect(x, y + 8, w, 6, '#efaa70');
  cv.disc(x + w - 12, y + 9, 4, '#fff0c4');
  // Campus block, trees, path with a yellow tactile strip.
  cv.rect(x + 2, y + 9, 27, h - 17, '#b5654a'); cv.rect(x + 2, y + 9, 27, 2, '#d18463');
  for (let a = 0; a < 5; a++) for (let b = 0; b < 2; b++) { cv.rect(x + 5 + a * 5, y + 13 + b * 6, 3, 4, '#5a2c28'); cv.rect(x + 5 + a * 5, y + 13 + b * 6, 3, 1, '#ffd98a'); }
  for (const tx of [x + 33, x + w - 5]) { cv.rect(tx, y + h - 17, 1, 9, '#5a3420'); cv.disc(tx, y + h - 19, 4, '#2f6e45'); cv.disc(tx - 1, y + h - 20, 2, '#4a8f5c'); }
  cv.rect(x, y + h - 8, w, 8, '#8d7f78'); cv.rect(x, y + h - 8, w, 1, '#b3a59c');
  cv.rect(x, y + h - 4, w, 2, '#ffc83d'); for (let k = 1; k < w; k += 3) cv.px(x + k, y + h - 4, '#c98a1c');
  // The student: backpack, phone in a chest pocket, white cane sweeping ahead.
  const sx = x + Math.round(w * 0.6), sy = y + h - 4;
  cv.rect(sx + 1, sy - 20, 4, 5, '#7a4a30'); cv.rect(sx, sy - 21, 5, 2, '#1c1410'); cv.rect(sx, sy - 19, 1, 2, '#1c1410'); cv.rect(sx + 3, sy - 18, 3, 1, '#1c1c27');
  cv.rect(sx, sy - 15, 6, 8, '#12666a'); cv.rect(sx - 2, sy - 14, 2, 6, '#a92c2c'); cv.rect(sx + 4, sy - 13, 2, 3, '#e8f4ff');
  cv.rect(sx, sy - 7, 2, 7, '#2b3350'); cv.rect(sx + 4, sy - 7, 2, 6, '#2b3350'); cv.rect(sx, sy - 1, 3, 1, '#120e14'); cv.rect(sx + 4, sy - 1, 3, 1, '#120e14');
  cv.rect(sx + 6, sy - 11, 2, 1, '#7a4a30');
  for (let k = 0; k < 11; k++) cv.px(sx + 8 + Math.round(k * 0.7), sy - 11 + k, k > 8 ? '#e2483d' : '#ffffff');
}
function billoWindow(cv, x, y, w, h) {
  cv.rect(x, y, w, h, '#e7a14d'); cv.rect(x, y, w, 10, '#d68c42'); cv.rect(x, y + h - 3, w, 3, '#7c4a2c');
  cv.rect(x + 13, y + 5, 9, 8, '#7c4a2c'); cv.rect(x + 14, y + 6, 7, 6, '#fff3d6'); B.icon(cv, 'fish', x + 13, y + 6);
  for (const [cx, d] of [[x, 1], [x + w - 9, -1]]) for (let k = 0; k < 9; k++) {
    const e = d > 0 ? k : 8 - k, len = h - 3 - (e > 5 ? 6 : 0);
    cv.rect(cx + k, y, 1, len, k % 3 === 0 ? '#c04a72' : k % 3 === 1 ? '#a93a60' : '#8f2d50');
  }
  cv.rect(x, y, w, 2, '#5a2036');
}

// ---------- one shop ----------
function shop(p, i) {
  return c => {
    const { cv, phone, t, L, R } = c, paint = PAINT[p.paint];
    const gx = Math.round(L / CELL), aw = phone ? 102 : 74, ah = 36;
    // On desktop the window swaps sides from one shop to the next.
    const right = !phone && i % 2 === 1, ax = right ? Math.round(R / CELL) - aw : gx;
    const boardH = 17, by = 9, ay = phone ? by + boardH + 7 : 15;
    const tx = phone || right ? L : L + (aw + 12) * CELL, tw = phone ? R - L : R - L - (aw + 14) * CELL;
    const nameW = measure(p.name, 'sign', SIGN.m);
    const bx = Math.round(tx / CELL), bw = phone ? aw : Math.round(nameW / CELL) + 14;

    // Display window: frame, glass, sill and a striped awning.
    cv.rect(ax - 2, ay - 2, aw + 4, ah + 4, '#3b2418'); cv.rect(ax - 2, ay - 2, aw + 4, 1, '#6b4630');
    p.art(cv, ax, ay, aw, ah, c.r);
    D.dither(cv, ax, ay, aw, 5, '#1a0f14', (_, j) => 0.6 - j * 0.6);
    D.awning(cv, ax - 4, ay - 6, aw + 8, paint);
    cv.rect(ax - 3, ay + ah + 2, aw + 6, 2, t.slabHi); cv.rect(ax - 3, ay + ah + 4, aw + 6, 1, t.slabLo);
    let cat = '';
    if (p.art === billoWindow) {
      const f = M.frame(M.POSES.sitFront);
      cat = `<g transform="translate(${(ax + Math.round(aw / 2) - M.OX - 3) * CELL} ${(ay + ah - 3 - M.TOP) * CELL}) scale(${CELL})" shape-rendering="crispEdges">${f.body}<g class="hb">${f.blink}</g></g>`;
    }

    B.board(cv, bx, by, bw, boardH, paint);
    const name = phone ? lettering(p.name, (bx + bw / 2) * CELL, (by + 11) * CELL + 2, SIGN.m, paint, 'middle') : lettering(p.name, (bx + 7) * CELL, (by + 11) * CELL + 2, SIGN.m, paint);
    const d = para(p.desc, tx, phone ? (ay + ah + 13) * CELL : (by + boardH + 8) * CELL, tw, { size: 16, lh: 23, fill: t.text });
    const tech = para(p.tech, tx, d.end + 29, tw, { font: 'bold', size: 15, lh: 21, fill: t.gold });
    return {
      h: Math.max(phone ? 0 : ay + ah + 9, Math.ceil(tech.end / CELL) + 8), svg: cat + name + d.svg + tech.svg,
      css: cat && require('./scene/stage').BLINK_CSS,
    };
  };
}

// A painted fascia that names the floors below it, done up like a truck: teeth round the rim and big flowers.
// The neighbours' windows are either side of it, or underneath on a phone.
function fascia(title, paint, homes) {
  return c => {
    const { cv, phone, L, R } = c, gx = Math.round(L / CELL), size = phone ? SIGN.m : SIGN.l, p = PAINT[paint];
    const w = phone ? 102 : 166, x = phone ? gx : gx + 37, y = phone ? 11 : 14, h = phone ? 23 : 30, tw = measure(title, 'sign', size) / CELL;
    B.board(cv, x, y, w, h, p);
    const cols = paint === 'red' ? ['#ffc857', '#2fa07a', '#ff9db5'] : ['#a92c2c', '#12666a', '#63294f'];
    D.teeth(cv, x + 3, y + 1, w - 6, false, cols); D.teeth(cv, x + 3, y + h - 4, w - 6, true, cols);
    const mid = y + (h >> 1) - 1, room = (w - tw) / 2, flowers = paint === 'red' ? ['#ff9db5', '#fff3d6', '#c43d6a'] : ['#c9372f', '#fff3d6', '#7a1f1f'];
    if (room > 34) { D.peacock(cv, x + room - 23, mid - 8); D.peacock(cv, x + w - room + 3, mid - 8, true); }
    if (room > 18) for (const fx of [x + 11, x + w - 12]) D.flower(cv, fx, mid, flowers, room > 24);
    // Bulbs along the rim, taking turns.
    const a = B.canvas(), b = B.canvas();
    for (let k = 4, i = 0; k < w - 3; k += 6, i++) for (const by of [y - 1, y + h]) (i % 2 ? a : b).rect(x + k, by, 1, 1, c.day ? '#fff8dc' : '#fff2c4');
    if (phone) { D.flatWindow(cv, c, gx + 5, y + h + 5, homes[0]); D.ac(cv, c, gx + 42, y + h + 16); D.flatWindow(cv, c, gx + 69, y + h + 5, homes[1]); }
    else { D.flatWindow(cv, c, gx + 4, 11, homes[0]); D.flatWindow(cv, c, gx + 210, 11, homes[1]); }
    return {
      h: phone ? y + h + 47 : 55, svg: `<g class="ba">${B.px(a)}</g><g class="bb">${B.px(b)}</g>${lettering(title, (x + w / 2) * CELL, (mid + (phone ? 5 : 7)) * CELL, size, p, 'middle')}`,
      css: '.ba,.bb{animation:bulb 2.4s steps(1,end) infinite}.bb{animation-delay:-1.2s}@keyframes bulb{50%{opacity:.25}}',
    };
  };
}

module.exports = () => {
  B.floor('sign-projects', 'Projects: things I built', fascia('Things I built', 'red', ['wash', 'cat']));
  PROJECTS.forEach((p, i) => B.floor(`shop-${p.id}`, `${p.name}. ${p.desc} Built with ${p.tech}. In the shop window: ${p.sees}.`, shop(p, i)));
};
module.exports.fascia = fascia;
if (require.main === module) module.exports();
