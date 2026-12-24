// Street level: the chai stall, a rickshaw going past, and the street cat with a new quote every day.
// Add your own to QUOTES.
const B = require('./building');
const D = require('./decor');
const K = require('./kittens');
const M = require('./scene/cat-model');
const { BLINK_CSS } = require('./scene/stage');
const { CELL, SIGN, PAINT, text, wrap, measure, lettering } = B;

const QUOTES = [
  ['Talk is cheap. Show me the code.', 'Linus Torvalds'],
  ['First, solve the problem. Then, write the code.', 'John Johnson'],
  ['Simplicity is prerequisite for reliability.', 'Edsger W. Dijkstra'],
  ['Make it work, make it right, make it fast.', 'Kent Beck'],
  ['Premature optimization is the root of all evil.', 'Donald Knuth'],
  ['Any fool can write code that a computer can understand. Good programmers write code that humans can understand.', 'Martin Fowler'],
  ['Deleted code is debugged code.', 'Jeff Sickel'],
  ['Programs must be written for people to read, and only incidentally for machines to execute.', 'Harold Abelson'],
  ['It works on my machine.', 'every developer, ever'],
  ['Weeks of coding can save you hours of planning.', 'ancient proverb'],
  ['There is no place like 127.0.0.1', 'sysadmin wisdom'],
  ['The best code is the code that ships.', 'Ali Hussain'],
  ['A lesson without pain is meaningless.', 'Edward Elric, Fullmetal Alchemist'],
  ['Whatever happens, happens.', 'Spike Spiegel, Cowboy Bebop'],
  ['You should enjoy the little detours to the fullest.', 'Ging Freecss, Hunter x Hunter'],
  ['If you don\'t take risks, you can\'t create a future.', 'Monkey D. Luffy, One Piece'],
  ['El Psy Kongroo.', 'Okabe Rintaro, Steins;Gate'],
  ['Plus Ultra!', 'All Might, My Hero Academia'],
  ['I\'m not gonna run away, I never go back on my word!', 'Naruto Uzumaki, Naruto'],
  ['Push through the pain. Giving up hurts more.', 'Vegeta, Dragon Ball Z'],
  ['People\'s dreams... never end!', 'Marshall D. Teach, One Piece'],
  ['If you win, you live. If you lose, you die. Fight!', 'Eren Yeager, Attack on Titan'],
  ['meow.', 'Billo, resident cat'],
];

const GINGER = { 0: '#7a3a10', 1: '#b05a1a', 2: '#d67a2a', 3: '#ec9a47', 4: '#ffcf96', e: '#a5e07c', E: '#5fa843' };

// The stall: striped awning, painted board, counter with a steaming kettle and glasses. x: left cell, g: ground row.
function stall(cv, x, g, w) {
  const top = g - 46;
  cv.rect(x + 2, top + 12, w - 4, 34, '#2b1a14'); cv.rect(x + 4, top + 14, w - 8, 18, '#e0964a'); cv.rect(x + 4, top + 14, w - 8, 3, '#b8702f');
  // Shelf of biscuit tins, a hanging bulb.
  cv.rect(x + 23, top + 26, w - 42, 1, '#5a3420');
  for (let k = 0, i = 0; k < w - 46; k += 7, i++) { const col = ['#a92c2c', '#12666a', '#f3e2bd', '#24603a', '#63294f'][i % 5]; cv.rect(x + 25 + k, top + 21, 5, 5, col); cv.rect(x + 25 + k, top + 20, 5, 1, '#c9c3ab'); }
  cv.rect(x + w - 14, top + 12, 1, 7, '#2b1a14'); cv.rect(x + w - 15, top + 19, 3, 3, '#fff2c4');
  // Counter.
  cv.rect(x, g - 16, w, 2, '#a0683f'); cv.rect(x, g - 14, w, 14, '#12666a'); cv.rect(x, g - 14, w, 1, '#0a4246');
  for (let k = 3; k < w - 6; k += 10) { cv.rect(x + k + 3, g - 11, 1, 7, '#f0b13c'); cv.rect(x + k, g - 8, 7, 1, '#f0b13c'); cv.rect(x + k + 2, g - 9, 3, 3, '#e2483d'); }
  cv.rect(x, g - 1, w, 1, '#0a4246');
  // Kettle and glasses of chai.
  const kx = x + 9;
  cv.rect(kx, g - 24, 10, 8, '#c3c9d4'); cv.rect(kx, g - 24, 3, 8, '#eef2f8'); cv.rect(kx + 8, g - 24, 2, 8, '#8a90a0'); cv.rect(kx + 2, g - 26, 6, 2, '#c3c9d4'); cv.rect(kx + 4, g - 27, 2, 1, '#2b1a14'); cv.rect(kx + 10, g - 22, 2, 1, '#c3c9d4'); cv.rect(kx + 12, g - 24, 1, 2, '#c3c9d4');
  for (const k of [26, 31, 36]) { cv.rect(x + k, g - 20, 3, 4, '#c98148'); cv.rect(x + k, g - 20, 3, 1, '#f3e2bd'); }
  // Awning.
  for (let k = 0; k < w + 6; k++) { const col = Math.floor(k / 5) % 2 ? '#fff3d6' : '#c9372f'; cv.rect(x - 3 + k, top + 5, 1, 8 + (k % 5 > 0 && k % 5 < 4 ? 1 : 0), col); }
  cv.rect(x - 3, top + 4, w + 6, 1, '#7a1f1f'); cv.rect(x - 3, top + 5, w + 6, 1, '#ffffff');
  return { kettle: [kx + 13, g - 26], sign: [x + (w >> 1), top] };
}
function rickshaw(cv) {
  cv.rect(5, 0, 23, 2, '#2a2a34'); cv.rect(3, 2, 27, 1, '#1a1a22'); cv.rect(2, 3, 9, 13, '#1f7a45'); cv.rect(2, 3, 2, 13, '#145c32'); cv.rect(11, 3, 11, 9, '#241712');
  cv.rect(14, 5, 4, 4, '#8a5a3c'); cv.rect(13, 9, 6, 3, '#dfe4ec'); cv.rect(14, 4, 4, 1, '#1c1410');
  cv.rect(22, 3, 2, 9, '#1f7a45'); cv.rect(24, 3, 5, 8, '#a8d4e8'); cv.rect(24, 3, 2, 3, '#e4f4fb'); cv.rect(29, 4, 1, 8, '#1f7a45');
  cv.rect(2, 12, 32, 5, '#1f7a45'); cv.rect(2, 12, 32, 1, '#f0b13c'); cv.rect(2, 16, 32, 1, '#f0b13c');
  for (let k = 4; k < 32; k += 5) { cv.rect(k, 14, 2, 1, '#e2483d'); cv.px(k + 3, 14, '#fff3d6'); }
  cv.rect(33, 12, 2, 3, '#fff2b0'); cv.rect(1, 13, 1, 2, '#e2483d');
  for (const wx of [8, 28]) { cv.disc(wx, 18, 3, '#08080c'); cv.disc(wx, 18, 2, '#3a3944'); cv.disc(wx, 18, 1, '#9a99a8'); }
}

const street = (quote, author) => c => {
  const { cv, phone, day, t, W, M: side, L, R } = c, gx = Math.round(L / CELL);
  const size = phone ? 18 : 20, lh = phone ? 25 : 28, bw = phone ? 102 : 148, bx = phone ? gx : gx + 92, by = phone ? 28 : 10;
  const lines = wrap(quote, (bw - 14) * CELL, 'bold', size), bh = Math.ceil((lines.length * lh + 48) / CELL) + 4;
  // The cat sits under the tip of the bubble; the ground follows from whichever stack is taller.
  const g = phone ? by + bh + 58 : Math.max(by + bh + 38, 80), catX = phone ? gx + 82 : bx + 32;
  cv.rect(bx + 1, by, bw - 2, bh, '#fff3d6'); cv.rect(bx, by + 1, bw, bh - 2, '#fff3d6'); cv.rect(bx + 1, by + bh - 1, bw - 2, 1, '#d8c49a');
  for (let k = 0; k < 6; k++) cv.rect(catX + 2, by + bh - 1 + k, 7 - k, 1, '#fff3d6');
  let svg = text('Word on the street', L, 58, { font: 'sign', size: SIGN.m, fill: t.text });
  lines.forEach((l, i) => { svg += text(l, (bx + 7) * CELL, by * CELL + 33 + i * lh, { font: 'bold', size, fill: '#2a1a12' }); });
  svg += text(author, (bx + 7) * CELL, by * CELL + 33 + lines.length * lh + 1, { size: 16, fill: '#6b4a32' });

  const s = stall(cv, phone ? gx + 3 : gx + 4, g, phone ? 56 : 72), sw = phone ? 34 : 40;
  B.board(cv, s.sign[0] - (sw >> 1), s.sign[1] - 10, sw, 16, PAINT.gold);
  svg += lettering('Chai', s.sign[0] * CELL, s.sign[1] * CELL + 4, SIGN.m, PAINT.gold, 'middle');
  svg += `<g shape-rendering="crispEdges">${[0, 1, 2].map(i => `<rect class="steam" x="${s.kettle[0] * CELL + (i % 2) * 5}" y="${s.kettle[1] * CELL}" width="4" height="7" fill="#fff6e0" style="animation-delay:-${i * 1.1}s"/>`).join('')}</g>`;
  const f = M.frame(M.POSES.sitFront, { pal: GINGER });
  svg += `<g transform="translate(${(catX - M.OX) * CELL} ${(g - M.TOP) * CELL}) scale(${CELL})" shape-rendering="crispEdges">${f.body}<g class="hb">${f.blink}</g></g>`;

  // Billo's down here too, sharing a glass of chai. Only where there's room.
  if (!phone) {
    const kx = Math.round(R / CELL) - 50, cx = kx + 27;
    K.sit(cv, 'billo', kx, g - 24, 'happy');
    cv.rect(cx, g - 1, 11, 1, '#c3c9d4'); cv.rect(cx + 2, g - 9, 7, 8, '#c98148'); cv.rect(cx + 2, g - 9, 7, 2, '#f3e2bd'); cv.rect(cx + 2, g - 10, 7, 1, '#e4f4fb'); cv.rect(cx + 3, g - 6, 1, 4, '#e8ae78');
    svg += `<g shape-rendering="crispEdges">${[0, 1].map(i => `<rect class="steam" x="${(cx + 3 + i * 3) * CELL}" y="${(g - 13) * CELL}" width="3" height="6" fill="${day ? '#8f9d8a' : '#fff6e0'}" style="animation-delay:-${i * 1.5}s"/>`).join('')}</g>`;
  }
  const px = W - side - (phone ? 9 : 12); D.pot(cv, px, g, phone ? 9 : 12, phone ? 7 : 10);

  // Pavement and road run the full width, past our wall.
  const h = g + 30, low = B.canvas();
  low.rect(0, g, W, 7, day ? '#d9d2c2' : '#4a4d58'); low.rect(0, g, W, 1, day ? '#f1ecdf' : '#666a78');
  for (let x = 5; x < W; x += 14) low.rect(x, g + 1, 1, 5, day ? '#c2baa7' : '#3b3e48');
  for (let x = 0; x < W; x += 12) low.rect(x, g + 6, 6, 2, '#f0b13c'); for (let x = 6; x < W; x += 12) low.rect(x, g + 6, 6, 2, '#2a2a34');
  low.rect(0, g + 8, W, h - g - 8, day ? '#85868f' : '#1c1e27');
  for (let i = 0; i < W; i++) low.px(B.ri(c.r, 0, W - 1), B.ri(c.r, g + 9, h - 1), day ? '#7a7b84' : '#23252f');
  for (let x = 4; x < W; x += 22) low.rect(x, h - 4, 11, 1, day ? '#f4f1e6' : '#8b8d97');
  const rk = B.canvas(); rickshaw(rk);
  const beam = day ? '' : `<path d="M105 37l130-16v40z" fill="#fff2b0" opacity=".13"/>`;
  svg += `<g class="rick"><g transform="translate(0 ${(h - 25) * CELL})"><g class="jolt">${beam}${B.px(rk)}</g></g></g>`;
  return {
    h, ground: g - 6, svg: B.px(low) + svg,
    css: `${BLINK_CSS}.steam{animation:steam 3.3s ease-out infinite}@keyframes steam{0%{opacity:0;transform:none}25%{opacity:.8}100%{opacity:0;transform:translate(5px,-30px)}}`
      + `.rick{animation:rick 17s linear infinite}@keyframes rick{0%{transform:translateX(-120px)}70%,100%{transform:translateX(${W * CELL + 20}px)}}.jolt{animation:jolt .4s steps(2,end) infinite}@keyframes jolt{50%{transform:translateY(-3px)}}`,
    freeze: `.rick{transform:translateX(${phone ? 30 : 480}px)}.steam{opacity:.4}`,
  };
};

module.exports = (date = new Date()) => {
  const [quote, author] = QUOTES[Math.floor(date.getTime() / 86400000) % QUOTES.length];
  B.floor('street', `Street level: a chai stall, a rickshaw driving past, and a ginger street cat who says: "${quote}" (${author})`, street(quote, author));
};
if (require.main === module) module.exports();
