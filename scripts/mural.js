// The mural: Billo and Karachi in ASCII, painted at dusk over a wall that lost its plaster. It keeps its own colours
// day and night, like the shop signs. Repaint it by editing the drawings here.
const B = require('./building');
const D = require('./decor');
const { CELL } = B;

const MOON = [
  '   _..._        ',
  " .'  .::`.     *",
  ' :  :::::    .  ',
  " `.  `::.'      ",
  "   `-..'        ",
  '      *         ',
  '             .  ',
];
const KITE = ['  /\\  ', ' /##\\ ', ' \\##/ ', '  \\/  ', '   ~  ', '  ~   ', '   ~  '];
// Quaid's mausoleum, Habib Bank Plaza, the Merewether clock tower and the sea.
const CITY = [
  "                       _|_                   ",
  "  .        *          |:::|     .            ",
  "                      |:::|            *     ",
  "         ___          |:::|                  ",
  "      .-'   `-.       |:::|___      /^\\      ",
  "    .'         `.   . |:::|:::|     |_|    . ",
  "    |___________|     |:::|:::|     |o|      ",
  "   /    .---.    \\  __|:::|:::|  ___|_|___   ",
  "  /    /     \\    \\|[]|:::|:::| |: : : : :|__",
  " /     |     |     \\[]|:::|:::|_|: :.-.: :|[]",
  "/______|_____|______\\]|:::|:::|[]|: | | : |[]",
];
const SEA = [
  "=================================================================================",
  " ~    ~~   ~    ~~~    ~   ~~    ~  ~~~    ~   ~~  ~    ~~~   ~    ~~   ~   ~~  ~",
  "   ~~    ~   ~~     ~    ~    ~~    ~   ~~    ~    ~~  ~    ~    ~~~   ~    ~~   ",
];
const BILLO = [
  "      |\\               /|          ",
  "      | \\_____________/ |          ",
  "      |  \\           /  |          ",
  "     /                   \\         ",
  "    |   .---.     .---.   |        ",
  "    |  ( @@@ )   ( @@@ )  |        ",
  "  --|   `---'  _  `---'   |--      ",
  "  --|         `v'         |--      ",
  "     \\       `-^-'       /         ",
  "      `-._           _.-'          ",
  "         |`-._____.-'|       .--.  ",
  "        /    `:::'    \\     /  . \\ ",
  "       /      `:'      \\    \\_/ | |",
  "      |                 |       | |",
  "      |    |       |    |      / / ",
  "      |    |       |    |____.' /  ",
  "      |    |       |    |     .'   ",
  "      (_,_,)-------(_,_,)----'     ",
];
const DUSK = ['#15173a', '#231d4c', '#3b2459', '#5c2c60', '#86375d', '#b04f55'];
const mural = c => {
  const { cv, phone, t, W, M: side, L, R, r } = c, k = phone ? 1 : 1.5, cw = 6 * k, ch = 10 * k, h = phone ? 92 : 112;
  B.neighbours(cv, c, h); B.wall(cv, c, h);
  // Bare brick round the edges, then the painted dusk, with brush strokes running out over the brick.
  const x0 = side + (phone ? 4 : 9), w = W - side - (phone ? 6 : 10) - x0, rag = Array.from({ length: h }, () => [0, 1, 2, 3].map(() => B.ri(r, 0, phone ? 1 : 3)));
  const edge = (j, m) => Math.max(0, m - Math.min(j - 4, h - 1 - j)) * (phone ? 1 : 2);
  D.bricks(cv, t, x0, 0, w, h, r, (i, j) => j > 4 && i >= rag[j][0] + edge(j, 4) && i < w - rag[j][1] - edge(j, 4));
  const horizon = h - (phone ? 13 : 19), pad = phone ? 3 : 8, y0 = 10, y1 = h - 4, inset = j => pad + edge(j, 9);
  for (let j = y0; j < y1; j++) {
    const a = x0 + inset(j) + rag[j][2], b = x0 + w - inset(j) - rag[j][3];
    if (j >= horizon) { cv.rect(a, j, b - a, 1, '#123b4a'); continue; }
    const p = ((j - y0) / (horizon - y0)) * (DUSK.length - 1), i = Math.floor(p);
    cv.rect(a, j, b - a, 1, DUSK[i]); D.dither(cv, a, j, b - a, 1, DUSK[i + 1], p - i);
  }
  // The joints between the bricks still show through the paint.
  for (let j = y0; j < y1; j++) {
    const a = x0 + inset(j) + 1 + rag[j][2], b = x0 + w - inset(j) - 1 - rag[j][3], row = Math.floor(j / 4);
    if (j % 4 === 3) cv.rect(a, j, b - a, 1, '#0000002e'); else for (let x = x0 - (row % 2) * 4 + 7; x < b; x += 8) if (x > a) cv.px(x, j, '#0000002e');
  }
  B.slab(cv, c);

  const ground = horizon * CELL, cityX = L + (phone ? 0 : 27), cityY = ground - CITY.length * ch;
  const bx = phone ? R - 34 * cw : R - 35 * cw - 21, by = (h - (phone ? 7 : 9)) * CELL - BILLO.length * ch;
  const seaW = Math.floor((R - L - (phone ? 0 : 40)) / cw), star = (q, x) => q === '*' || (q === '.' && [2, 20, 32, 43, 44].includes(x));
  const [kx, ky] = phone ? [L + 84, y0 * CELL + 22] : [L + 27 + 32 * cw, y0 * CELL + 14];
  const svg = [
    B.ascii(MOON, L + (phone ? 6 : 27), y0 * CELL + (phone ? 9 : 14), { k, fill: '#ffd36b', paint: (q, x, y) => x > 11 || y > 4 ? '#c9b8e0' : null }),
    B.ascii(KITE, kx, ky, { k, fill: '#fff0cf', paint: q => q === '#' ? '#ff7d9c' : null }),
    B.shape(CITY.map(l => [...l].map((q, x) => star(q, x) ? ' ' : q).join('')), cityX, cityY, { k, fill: '#1d1636', sealed: true }),
    B.ascii(CITY, cityX, cityY, { k, fill: '#fff0cf', paint: (q, x) => star(q, x) ? '#c9b8e0' : x > 20 && x < 31 ? '#ffc857' : x >= 31 && x < 42 ? '#ff9db5' : null }),
    B.ascii(SEA.map(l => l.slice(0, seaW)), L + (phone ? 0 : 20), ground - ch * 0.35, { k, fill: '#5fc4bd', paint: q => q === '=' ? '#ffc857' : null }),
    B.shape(BILLO.map(l => l.replace(/^  --/, '    ').replace(/-- {6}$/, '        ')), bx, by, { k, fill: '#0c0a14' }),
    B.ascii(BILLO, bx, by, { k, fill: '#aeb4ec', paint: (q, x, y) => q === ':' ? '#ffffff' : (y === 2 && (x === 9 || x === 21)) || (y > 5 && y < 8 && x > 13 && x < 17) ? '#ff7d9c' : y > 3 && y < 7 && x > 6 && x < 24 ? '#ffc53d' : null }),
  ];
  return { open: true, h, svg: svg.join('') };
};

module.exports = () => B.floor('mural', "A mural in ASCII art: Billo the cat sitting by the sea at dusk, with Quaid's mausoleum, Habib Bank Plaza and the Merewether clock tower behind her.", mural);
if (require.main === module) module.exports();
