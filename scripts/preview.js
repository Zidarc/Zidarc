// Takes pictures of the finished page in a real browser, in the ways people see it. A browser is heavy, so check.yml does
// this on GitHub's computers. By hand: npm i --no-save playwright-core, then node scripts/preview.js <folder>.
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright-core');
const { ROOT } = require('./paper');

const out = path.resolve(process.argv[2] || 'pictures');
const DESKTOP = 1012, PHONE = 390, dark = { colorScheme: 'dark' }, light = { colorScheme: 'light' };
// [name, how the visitor's system is set up, width of the window, how long to wait]
const LOOKS = [
  ['dark', dark, DESKTOP, 5000], ['light', light, DESKTOP, 5000], ['dark-phone', dark, PHONE, 5000], ['light-phone', light, PHONE, 5000],
  ['opening', dark, DESKTOP, 700], ['less-motion', { ...dark, reducedMotion: 'reduce' }, DESKTOP, 700],
];

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const page = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8').match(/<!-- page -->([\s\S]*)<!-- \/page -->/)[1].replace(/https:\/\/raw\.githubusercontent\.com\/[^"]*?\/main/g, pathToFileURL(ROOT).href);
  const file = path.join(out, 'page.html');
  fs.writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>:root{color-scheme:dark light}body{max-width:846px;margin:0 auto}p{margin:0}img{max-width:100%}</style>${page}`);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const [name, look, width, wait] of LOOKS) {
      // Tall enough to show the whole page at once: a picture starts moving when it's first seen.
      const tab = await browser.newPage({ ...look, viewport: { width, height: 4200 }, deviceScaleFactor: 1.5 });
      await tab.goto(pathToFileURL(file).href);
      await tab.waitForTimeout(wait);
      const missing = await tab.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.currentSrc || i.src));
      if (missing.length) throw new Error(`${name}: these pictures don't load: ${missing.join(', ')}`);
      await tab.locator('p').screenshot({ path: path.join(out, `${name}.png`) });
      await tab.close();
    }
  } finally { await browser.close(); }
  console.log(`${LOOKS.length} pictures in ${out}`);
})().catch(e => { console.error(e); process.exit(1); });
