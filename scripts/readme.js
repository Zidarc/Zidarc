// Stacks the floors in README.md, between the <!-- building --> markers. The rest of the README is written by hand.
// Alt text comes from each SVG's <title>, so screen readers get Billo's real mood and the real numbers.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { ROOT, ASSETS, file } = require('./building');

const REPO = process.env.GITHUB_REPOSITORY || 'Zidarc/Zidarc';
const RAW = `https://raw.githubusercontent.com/${REPO}`;
const issue = (action, gift) => `https://github.com/${REPO}/issues/new?title=${encodeURIComponent(`cat|${action}`)}&body=${encodeURIComponent(`Just press "Create" and Billo gets ${gift}\n\nThen refresh the profile in about 30 seconds to see Billo react.`)}`;

// Top to bottom: [file, link]. A nested list is one row of images side by side.
const FLOORS = [
  ['roof', 'https://alihussain.codes'],
  ['flat'],
  ['sign-projects'],
  ['shop-cyber-loop', 'https://github.com/Zidarc/Cyber-Loop'],
  ['shop-portfolio', 'https://github.com/Zidarc/Portfolio'],
  ['shop-ishara', 'https://github.com/Zidarc/Ishara'],
  ['shop-zidarc', '#how-this-profile-works'],
  ['sign-wins'],
  ['win-tankernow', 'https://github.com/Zidarc/tankernow'],
  ['win-tiny-fast', 'https://github.com/AbdulRahmanAzam/Tiny-Fast-Game'],
  ['win-coastlens', 'https://github.com/AhmedMustafa-0817/CoastLens_NasaSpaceAppChallenge'],
  ['cat-flat'],
  ['billo'],
  [['btn-1', issue('feed', 'a fish 🐟')], ['btn-2', issue('play', 'a yarn ball 🧶')], ['btn-3', issue('pet', 'pets 🐾')]],
  ['neighbours'],
  ['meters'],
  ['snake'],
  ['board', 'https://github.com/Zidarc?tab=repositories'],
  ['street'],
];
// The snake is drawn by its own workflow and lives on the output branch.
const SNAKE_ALT = 'A year of contributions as the windows of the building, lit on the days Ali pushed something. A snake switches them off one by one.';

// GitHub caches README images for 5 minutes, so every URL carries a hash of its file: a changed floor gets a URL no
// cache has seen and shows up as soon as it's committed.
function url(name, day, phone, still) {
  const f = file(name, day, phone, still);
  if (name === 'snake') return `${RAW}/output/${f}`;
  return `${RAW}/main/assets/${f}?v=${crypto.createHash('sha1').update(fs.readFileSync(path.join(ASSETS, f))).digest('hex').slice(0, 8)}`;
}
// The phone layout also serves small tablets, where GitHub's sidebar leaves the README a narrow column.
function picture([name, link], width = '100%') {
  const alt = name === 'snake' ? SNAKE_ALT : fs.readFileSync(path.join(ASSETS, `${name}.svg`), 'utf8').match(/<title>([\s\S]*?)<\/title>/)[1];
  const small = '(max-width: 900px)', light = '(prefers-color-scheme: light)', calm = '(prefers-reduced-motion: reduce)';
  const moves = name === 'snake' || fs.existsSync(path.join(ASSETS, file(name, false, false, true)));
  // Browsers take the first source that matches, so the most specific come first.
  const sources = [true, false].filter(still => moves || !still).flatMap(still => [[true, true], [false, true], [true, false], [false, false]].map(([day, phone]) => {
    const media = [still && calm, phone && small, day && light].filter(Boolean).join(' and ');
    return media && `<source media="${media}" srcset="${url(name, day, phone, still)}">`;
  })).filter(Boolean).join('');
  const pic = `<picture>${sources}<img align="top" width="${width}" alt="${alt}" src="${url(name, false, false)}"></picture>`;
  return link ? `<a href="${link.replace(/&/g, '&amp;')}">${pic}</a>` : pic;
}

module.exports = () => {
  const p = path.join(ROOT, 'README.md'), src = fs.readFileSync(p, 'utf8');
  // No spaces between images: a gap would show as a crack in the wall.
  const rows = FLOORS.map(f => Array.isArray(f[0]) ? f.map(b => picture(b, '33.33%')).join('') : picture(f)).join('\n');
  const out = src.replace(/(<!-- building -->)[\s\S]*(<!-- \/building -->)/, (_, a, b) => `${a}\n<p align="center">\n${rows}\n</p>\n${b}`);
  if (out !== src) fs.writeFileSync(p, out);
};
if (require.main === module) module.exports();
