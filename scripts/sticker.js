// assets/stickers/<login>.svg: a "friend of Billo" window for each visitor, with a cat coloured from their username.
// Visitors paste it into their own README; it links back to this profile.
const M = require('./scene/cat-model');
const B = require('./building');
const { BLINK_CSS } = require('./scene/stage');

const hash = s => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const hslHex = (h, s, l) => {
  l = Math.max(0, Math.min(1, l)); s = Math.max(0, Math.min(1, s));
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
  return '#' + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join('');
};

// Same username, same cat: fur hue and shade, eye colour and card colour all come from the hash.
function palette(user) {
  const h = hash(user.toLowerCase());
  const hue = h % 360, sat = 0.15 + ((h >>> 9) % 50) / 100, base = [0.08, 0.2, 0.34, 0.5][(h >>> 15) % 4];
  const eye = (hue + 140 + ((h >>> 19) % 80)) % 360;
  return {
    hue,
    pal: {
      0: hslHex(hue, sat, base), 1: hslHex(hue, sat, base + 0.06), 2: hslHex(hue, sat, base + 0.12), 3: hslHex(hue, sat, base + 0.2),
      4: hslHex(hue, sat + 0.2, base + 0.38), e: hslHex(eye, 0.85, 0.6), E: hslHex(eye, 0.85, 0.42),
    },
  };
}

// A window of the building with the visitor's own cat in it, and their nameplate beside it.
function renderSticker({ user, no, visits, since, badges, avatar, profile }) {
  const { hue, pal } = palette(user), t = B.NIGHT, cv = B.canvas(), f = M.frame(M.POSES.sitFront, { pal });
  const room = hslHex(hue + 180, 0.45, 0.62), roomLo = hslHex(hue + 180, 0.42, 0.52);
  cv.rect(0, 0, 140, 50, t.wall); cv.rect(0, 0, 140, 1, t.slabHi); cv.rect(0, 1, 140, 2, t.slab); cv.rect(0, 3, 140, 1, t.slabLo);
  cv.rect(0, 47, 140, 1, t.slabHi); cv.rect(0, 48, 140, 2, t.slab);
  cv.rect(5, 7, 42, 36, '#3b2418'); cv.rect(5, 7, 42, 1, '#6b4630'); cv.rect(7, 9, 38, 32, room); cv.rect(7, 9, 38, 8, roomLo); cv.rect(4, 42, 44, 2, t.slabHi); cv.rect(4, 44, 44, 1, t.slabLo);
  cv.rect(119, 8, 14, 14, '#3b2418');
  badges.forEach((id, i) => B.icon(cv, id, 53 + i * 10, 31));
  const pic = avatar ? avatar(363, 27, 3.0) : '';
  const words = B.text(B.clip(user, 190, 'sign', B.SIGN.s), 159, 42, { font: 'sign', size: B.SIGN.s, fill: t.text })
    + B.text(`Friend no. ${no} of Billo`, 159, 64, { font: 'bold', size: 15, fill: t.gold })
    + B.text(`${visits} visit${visits === 1 ? '' : 's'} since ${new Date(since).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}`, 159, 84, { size: 14, fill: t.soft })
    + B.text(`Feed her too: github.com/${profile}`, 159, 132, { size: 13, fill: t.soft });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="150" viewBox="0 0 420 150">
<title>${B.esc(user)} is friend no. ${no} of Billo the cat</title>
<style>${BLINK_CSS}</style>
<defs>${B.letterDefs(words)}</defs>
${B.px(cv)}
<g transform="translate(-12 21) scale(3)" shape-rendering="crispEdges">${f.body}<g class="hb">${f.blink}</g></g>
${pic}${words}
</svg>
`;
}

module.exports = { renderSticker };
