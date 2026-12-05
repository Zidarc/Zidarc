// assets/wins.svg — `cat ~/hackathons/wins.log`: one pixel trophy per win. Edit WINS below.
const L = require('./lib');
const { C, X0, esc } = L;

// [place, event, project shown on the portfolio, one-line note, when]
const WINS = [
  ['WINNER', 'Buildathon 02 (Designers), Road to DevFest Karachi', 'tankernow', 'auto-book water tankers, track them live', 'Nov 2026'],
  ['WINNER', "Coders Cup '26: Game Dev", 'tiny-fast', 'our FAST campus, shrunk to a tiny world', 'Nov 2026'],
  ['RUNNER-UP', 'NASA Space Apps Challenge, Karachi', 'coastlens', "Karachi's mangroves seen by radar", 'Oct 2026'],
];

const TROPHY = [
  'GGGGGGG',
  'GYGGGYG',
  '.GGGGG.',
  '..GGG..',
  '...G...',
  '..GGG..',
  '.BBBBB.',
];
const TROPHY_COL = { G: C.gold, Y: '#fff1b3', B: C.dim };

function renderWins() {
  const T = L.typer();
  const TOP = 112, ROW = 62, TX = X0 + 44;
  const rows = WINS.map(([place, event, project, note, when], i) => {
    const y = TOP + i * ROW, d = (1 + i * 0.3).toFixed(2);
    const tag = `[${place}]`;
    return `<g class="slide" style="animation-delay:${d}s"><g shape-rendering="crispEdges">${L.pixels(TROPHY, X0 + 4, y - 18, 4, TROPHY_COL)}</g>
<text x="${TX}" y="${y}" font-weight="700"><tspan fill="${C.gold}">${esc(tag)}</tspan><tspan fill="${C.text}"> ${esc(event)}</tspan></text>
<text x="${TX}" y="${y + 22}" font-size="13"><tspan fill="${C.dim}">└─ </tspan><tspan fill="${C.key}">${esc(project)}/</tspan><tspan fill="${C.pink}"> ${esc(note)}</tspan><tspan fill="${C.dim}"> · ${esc(when)}</tspan></text></g>`;
  }).join('\n');

  const H = TOP + WINS.length * ROW;
  const body = `
${T.command(74, 'cat ~/hackathons/wins.log', 0.2, 0.7, 1)}
${rows}`;
  return L.chrome({ w: 900, h: H, title: `~/hackathons — ali@${L.HOST}`, body, css: T.css(), emberCount: 8, seed: 47 });
}

module.exports = renderWins;
if (require.main === module) L.write('assets/wins.svg', renderWins());
