// The trophy floor: one lit niche per hackathon win. Edit WINS here.
const B = require('./building');
const { fascia } = require('./shops');
const { CELL, SIGN, text, para, measure } = B;

const WINS = [
  { id: 'tankernow', place: 'Winner', event: 'Buildathon 02 (Designers), Road to DevFest Karachi', project: 'TankerNow', note: 'books water tankers for a building and tracks them live.', when: 'Nov 2026' },
  { id: 'tiny-fast', place: 'Winner', event: "Coders Cup '26, Game Dev", project: 'Tiny Fast', note: 'our FAST campus, shrunk to a tiny floating world.', when: 'Nov 2026' },
  { id: 'coastlens', place: 'Runner-up', event: 'NASA Space Apps Challenge, Karachi', project: 'CoastLens', note: "Karachi's mangroves, watched by radar.", when: 'Oct 2026' },
];
const SILVER = { ...B.INK, g: '#d5dbe6', G: '#8f9bb0', w: '#ffffff' };

const win = w => c => {
  const { cv, phone, t, L, R } = c, x = Math.round(L / CELL), first = w.place === 'Winner';
  const nw = phone ? 19 : 23, nh = 22, y = 6;
  // Arched niche with a light above the cup.
  cv.rect(x, y + 3, nw, nh - 3, '#4a2c1c'); cv.rect(x + 2, y + 1, nw - 4, 2, '#4a2c1c'); cv.rect(x + 4, y, nw - 8, 1, '#4a2c1c');
  cv.rect(x + 2, y + 4, nw - 4, nh - 6, '#8a4f2a'); cv.rect(x + 4, y + 2, nw - 8, 2, '#8a4f2a');
  for (let k = 0; k < nh - 8; k++) { const g = 3 + Math.floor(k / 3); cv.rect(x + Math.floor(nw / 2) - g, y + 4 + k, g * 2 + 1, 1, '#c07a3c'); }
  cv.rect(x + Math.floor(nw / 2) - 1, y + 2, 3, 1, '#fff2c4');
  B.icon(cv, 'trophy', x + Math.floor(nw / 2) - 4, y + 7, null, first ? B.INK : SILVER);
  cv.rect(x - 1, y + nh - 2, nw + 2, 2, t.slabHi); cv.rect(x - 1, y + nh, nw + 2, 1, t.slabLo);

  const tx = (x + nw + 6) * CELL, tw = R - tx, placeW = measure(w.place, 'sign', SIGN.s);
  let svg = text(w.place, tx, 41, { font: 'sign', size: SIGN.s, fill: t.gold });
  svg += phone ? text(w.when, tx + tw, 41, { size: 15, fill: t.soft, anchor: 'end' }) : text(w.when, R, 41, { size: 16, fill: t.soft, anchor: 'end' });
  if (phone) {
    const e = para(w.event, tx, 63, tw, { font: 'bold', size: 16, lh: 21, fill: t.text });
    const p = para(`${w.project}: ${w.note}`, tx, e.end + 23, tw, { size: 15, lh: 21, fill: t.soft });
    return { flush: true, svg: svg + e.svg + p.svg, h: Math.max(y + nh + 5, Math.ceil(p.end / CELL) + 6) };
  }
  svg += text(w.event, tx + placeW + 14, 40, { font: 'bold', size: 18, fill: t.text });
  svg += text(w.project, tx, 67, { font: 'bold', size: 16, fill: t.text }) + text(w.note, tx + measure(`${w.project}  `, 'bold', 16), 67, { size: 16, fill: t.soft });
  return { flush: true, svg, h: y + nh + 4 };
};

module.exports = () => {
  B.floor('sign-wins', 'Hackathon wins: what my teams took home', fascia('Won with my teams', 'gold', ['plants', 'wash']));
  for (const w of WINS) B.floor(`win-${w.id}`, `${w.place}, ${w.event}, ${w.when}. ${w.project}: ${w.note}`, win(w));
};
if (require.main === module) module.exports();
