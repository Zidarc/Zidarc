// assets/stickers/<login>.svg: a "friend of Billo" card for each visitor, with their own crayon cat and
// their photo in pixels on it.
// Visitors paste it into their own README; it links back to this profile. It brings its own paper, so it works anywhere.
const { DARK: ink, sheet, snip, esc, clip, run, letters, wobbler } = require('./paper');
const K = require('./kitties');

const W = 420, H = 150;
function renderSticker({ user, no, visits, since, avatar, profile }) {
  const v = K.visitorCat(user, no), s = sheet(W, H, 3), k = v.pose === 'sit' ? 0.54 : 0.62, q = wobbler(no);
  s.from(user);
  s.line([[22, 131], [70, 129], [140, 132]], ink.dim, 3.4);
  s.draw(K.POSES[v.pose](K.coat(v.coat, false), v.mood), 82, 130 - K.FEET[v.pose] * k, { k, flip: v.flip, line: 2.8 });
  s.write(`friend no. ${no}`, 160, 82, 19, ink.pink, { line: 3.4, wordSpacing: 0.8 });
  const date = new Date(since).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const words = run(clip(user, 200, 25), 160, 44, 25, ink.text) + run(`of billo the cat. ${visits} visit${visits === 1 ? '' : 's'} since ${date.toLowerCase()}`, 160, 107, 16, ink.soft) + run(`feed her too: github.com/${profile}`, 160, 130, 15, ink.faint);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<title>${esc(user)} is friend no. ${no} of Billo the cat</title>
<defs>${letters(words)}</defs>
<path fill="${ink.paper}" stroke="${ink.dim}" stroke-width="2" d="${q.box(3, 3, W - 6, H - 6)}"/>
${snip(s, 0, 0, W, H)}
${avatar ? `${avatar(370, 18, 3)}<path fill="none" stroke="${ink.pale}" stroke-width="2" d="${q.box(369, 17, 32, 32)}"/>` : ''}
${words}
</svg>
`;
}

module.exports = { renderSticker };
