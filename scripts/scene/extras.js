// Things layered onto Billo's walk from the real world: the viewer's theme (day/night), Karachi's weather, the season,
// secret-command effects and party confetti, plus whatever happens to be in the sky.
// Each effect returns { back, front, css, defs, lines }: back sits over the sky, front over everything but her speech.
const S = require('./scenes');

const { VW, VH, GY } = S;
const CELL = 3, W = VW * CELL, H = VH * CELL;

// ---------- day mode: the same night scene, relit ----------
function hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function rgb([h, s, l]) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [r, g, b].map(v => (v + m) * 255);
}
const GLASS = new Set(['#ffcf73', '#ffe3a1', '#f2b257', '#fff0cc', '#e9a654', '#f2bd6c']); // lit windows reflect the sky by day
function dayColor(c) {
  if (GLASS.has(c)) return '#d6e6f2';
  const [h, s, l] = hsl(S.hex(c));
  if (l > 0.62) return c;
  if (s > 0.42 && l > 0.3) return S.toHex(rgb([h, s, Math.min(0.68, l + 0.1)])); // paint stays paint
  return S.toHex(rgb([h, s * 0.62 + 0.03, 0.27 + 0.62 * (1 - (1 - l) ** 2.2)]));
}
// The scenes keep their own colours. By night the darkest parts pick up a little of the plum paper around them.
const cache = new Map();
function paperColor(c, day) {
  const k = c + day;
  if (!cache.has(k)) cache.set(k, day ? dayColor(c) : S.mix(c, '#2a0f24', 0.26 * Math.max(0, 1 - hsl(S.hex(c))[2] / 0.42)));
  return cache.get(k);
}
const relight = (svg, day) => svg.replace(/#[0-9a-fA-F]{6}\b/g, c => paperColor(c, day));
// Night-only glows that make no sense at noon.
const DAY_CSS = '.dayst .ff,.dayst .lhA,.dayst .lhB,.dayst .au,.dayst .au2,.dayst .lg,.dayst .fl,.dayst .tw{display:none}';

// ---------- helpers ----------
const scaled = s => `<g transform="scale(${CELL})">${s}</g>`;
const empty = () => ({ back: '', front: '', css: '', defs: '', lines: [] });

// ---------- weather (Open-Meteo WMO codes) ----------
function weatherKind(code) {
  if (code == null) return null;
  if (code >= 95) return 'storm';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code === 45 || code === 48) return 'fog';
  if (code === 3) return 'cloudy';
  return code <= 1 ? 'clear' : 'partly';
}
const WEATHER_LABEL = { clear: 'clear', partly: 'partly cloudy', cloudy: 'overcast', fog: 'hazy', rain: 'raining, on her walk too', storm: 'stormy', snow: 'somehow snowing' };
const WEATHER_LINES = {
  rain: ['rain in karachi!', 'wet paws…', 'drip drop', 'i hate rain'],
  storm: ['*hides from thunder*', 'BOOM?!', 'scary sky…'],
  snow: ['snow in karachi?!', 'cold paws!'],
  fog: ['so foggy…', 'where did the city go'],
  cloudy: ['grey sky today', 'cloudy…'],
  clear: [], partly: [],
};

function streaks(id, r, n, col, dur, dx, len = 3) {
  const cv = S.canvas();
  for (let i = 0; i < n; i++) cv.rect(S.ri(r, 0, VW + Math.abs(dx)), S.ri(r, 0, VH - 1), 1, len, col);
  return {
    defs: `<g id="${id}">${cv.svg()}</g>`,
    svg: scaled(`<g class="${id}"><use href="#${id}"/><use href="#${id}" y="-${VH}"/></g>`),
    css: `.${id}{animation:${id} ${dur}s linear infinite}@keyframes ${id}{to{transform:translate(${dx}px,${VH}px)}}`,
  };
}

function weatherFx(r, kind, day) {
  const fx = empty();
  if (!kind) return fx;
  fx.lines = WEATHER_LINES[kind] || [];
  const dim = (o, col = '#05060c') => `<rect width="${W}" height="${H}" fill="${day ? '#5a6a80' : col}" opacity="${o}"/>`;
  if (kind === 'rain' || kind === 'storm') {
    const a = streaks('rnA', r, 140, day ? '#e8f2ff|0.55' : '#9fb4d8|0.45', 0.9, -10), b = streaks('rnB', r, 60, day ? '#ffffff|0.7' : '#c6d4ee|0.6', 0.6, -16, 4);
    fx.back = dim(day ? 0.35 : 0.3);
    fx.front = dim(day ? 0.12 : 0.15) + a.svg + b.svg;
    fx.defs = a.defs + b.defs;
    fx.css = a.css + b.css;
    if (kind === 'storm') {
      fx.front += `<rect class="lt" width="${W}" height="${H}" fill="#eef2ff"/>`;
      fx.css += '.lt{opacity:0;animation:lt 7.3s linear infinite}@keyframes lt{0%,90%,100%{opacity:0}91%{opacity:.55}92%{opacity:0}93.5%{opacity:.35}95%{opacity:0}}';
    }
  } else if (kind === 'snow') {
    const a = S.fall('wsA', r, 120, ['#ffffff|0.8', '#dfe8ff|0.6'], 11, -14);
    fx.front = a.svg; fx.defs = a.defs; fx.css = a.css;
  } else if (kind === 'fog') {
    fx.front = [0, 1, 2].map(i => `<rect class="fog fog${i}" x="-${W}" y="${60 + i * 46}" width="${W * 3}" height="${36 + i * 10}" fill="${day ? '#ffffff' : '#8a94b0'}" opacity="${(day ? 0.05 : 0.06) + i * (day ? 0.02 : 0.025)}"/>`).join('') + `<rect width="${W}" height="${H}" fill="${day ? '#eef2f6' : '#6a7290'}" opacity="${day ? 0.03 : 0.04}"/>`;
    fx.css = '.fog{animation:fog 40s ease-in-out infinite alternate}.fog1{animation-duration:55s}.fog2{animation-duration:33s}@keyframes fog{to{transform:translateX(220px)}}';
  } else if (kind === 'cloudy') {
    fx.back = dim(day ? 0.25 : 0.2);
  }
  return fx;
}

// ---------- seasons (Pakistan time) ----------
const EID = ['2026-03-20', '2026-05-27', '2027-03-10', '2027-05-17', '2028-02-27', '2028-05-05', '2029-02-14', '2029-04-24', '2030-02-04', '2030-04-13'];
function season(now, birthday) {
  const d = new Date(now.getTime() + 5 * 3600000).toISOString(), ymd = d.slice(0, 10), md = d.slice(5, 10);
  if (birthday && md === birthday) return { id: 'birthday', hat: 'party', label: "it's my birthday!" };
  if (md >= '12-31' || md <= '01-02') return { id: 'newyear', hat: 'party', label: 'happy new year!' };
  if (EID.some(e => { const dd = (new Date(ymd) - new Date(e)) / 86400000; return dd >= -1 && dd <= 2; })) return { id: 'eid', hat: 'cap', label: 'eid mubarak!' };
  if (md >= '08-13' && md <= '08-15') return { id: 'azadi', hat: null, label: 'jashn-e-azadi mubarak!' };
  if (md >= '10-15' && md <= '10-31') return { id: 'halloween', hat: 'witch', label: 'it is spooky season.' };
  if (md >= '12-01') return { id: 'winter', hat: md >= '12-15' ? 'santa' : null, label: 'the winter lights are up.' };
  return null;
}
const SEASON_LINES = {
  birthday: ['happy birthday Ali!', 'cake?!', 'birthday purrs ♥'],
  newyear: ['happy new year!', 'new year, new fish', 'ooh fireworks'],
  eid: ['eid mubarak!', 'eidi pls?', 'chaand raat ✧'],
  azadi: ['pakistan zindabad!', 'happy 14 august', 'green and white ♥'],
  halloween: ['boo!', 'trick or treat?', 'i am a witch now', 'spooky~'],
  winter: ['cold nose', 'merry meowmas', 'cozy season'],
};

function bats(r) {
  const bat = k => `<g class="bt${k}"><path class="wA" d="M-6 -2 l3 2 l2 -1 l1 1 l1 -1 l2 1 l3 -2 l-1 3 l-3 0 l-2 1 l-2 -1 l-3 0z" fill="#120a14"/><path class="wB" d="M-6 2 l3 -1 l2 -1 l1 1 l1 -1 l2 1 l3 1 l-3 1 l-2 0 l-2 1 l-2 -1 l-2 0z" fill="#120a14"/></g>`;
  let svg = '', css = '.wB{opacity:0}.wA{animation:wf .36s steps(1,end) infinite}.wB{animation:wf .36s steps(1,end) -.18s infinite}@keyframes wf{50%{opacity:0}0%{opacity:1}}';
  for (let k = 0; k < 3; k++) {
    const y = S.ri(r, 30, 80), dur = (16 + r() * 10).toFixed(1), delay = -(r() * 20).toFixed(1);
    svg += `<g transform="translate(0 ${y})">${bat(k)}</g>`;
    css += `.bt${k}{animation:bt${k} ${dur}s linear ${delay}s infinite}@keyframes bt${k}{0%{transform:translate(-20px,0)}25%{transform:translate(${W * 0.25}px,-8px)}50%{transform:translate(${W * 0.5}px,6px)}75%{transform:translate(${W * 0.75}px,-6px)}100%{transform:translate(${W + 20}px,0)}}`;
  }
  return { svg, css };
}
function fireworks(r) {
  const cols = ['#ff6f91', '#ffd34d', '#59d0e8', '#9cff8a', '#ffffff'];
  let svg = '', css = '.fw{opacity:0;animation:fw 3.4s ease-out infinite}@keyframes fw{0%{opacity:0;transform:scale(.1)}8%{opacity:1}70%{opacity:.8;transform:scale(1)}100%{opacity:0;transform:scale(1.15) translateY(6px)}}';
  for (let k = 0; k < 4; k++) {
    const x = S.ri(r, 260, 800), y = S.ri(r, 25, 70), col = cols[k % cols.length];
    const dots = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<rect x="${(Math.cos(a) * 18).toFixed(1)}" y="${(Math.sin(a) * 18).toFixed(1)}" width="3" height="3" fill="${col}"/>`; }).join('');
    svg += `<g transform="translate(${x} ${y})"><g class="fw" style="animation-delay:-${(k * 0.85).toFixed(2)}s">${dots}</g></g>`;
  }
  return { svg, css };
}
function confetti(r, id = 'cfA') {
  const f = S.fall(id, r, 70, ['#ff6f91', '#ffd34d', '#59d0e8', '#9cff8a', '#c77dff'], 9, -20);
  return f;
}

// The garland over the scene (lights, flags, lanterns…) is crayon: see billo.js.
function seasonFx(r, sz) {
  const fx = empty();
  if (!sz) return fx;
  fx.lines = SEASON_LINES[sz.id] || [];
  const add = (where, f) => { fx[where] += f.svg; fx.css += f.css; fx.defs += f.defs || ''; };
  if (sz.id === 'halloween') add('back', bats(r));
  if (sz.id === 'winter') add('front', S.fall('xmA', r, 90, ['#ffffff|0.8', '#dfe8ff|0.6'], 12, -12));
  if (sz.id === 'newyear') add('back', fireworks(r));
  if (sz.id === 'birthday') add('front', confetti(r, 'cfB'));
  return fx;
}

// ---------- whatever is in the sky today ----------
const KITE = ['..a..', '.aba.', 'abbba', '.aba.', '..a..'];
const px = (rows, pal) => rows.map((row, y) => [...row].map((ch, x) => (pal[ch] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${pal[ch]}"/>` : '')).join('')).join('');
const SKY_LIFE = {
  kites: r => {
    const cols = [['#ff2266', '#ffcc33'], ['#ffe0e8', '#ff6f91'], ['#ffcc33', '#1f8a78'], ['#ff6f91', '#7a4fb0']];
    return {
      svg: cols.map(([a, b], i) => {
        const x = 30 + i * 64 + S.ri(r, 0, 24), y = S.ri(r, 7, 24);
        return `<g transform="translate(${x} ${y})"><g class="kt" style="animation-delay:-${(i * 1.7).toFixed(1)}s"><path d="M2.5 5q-4 14 -14 40" stroke="#ffe0e8" stroke-opacity=".35" stroke-width=".35" fill="none"/>${px(KITE, { a, b })}<rect x="2" y="5" width="1" height="1" fill="${a}"/><rect x="1" y="6" width="3" height="1" fill="${b}"/></g></g>`;
      }).join(''),
      css: '.kt{animation:kt 7s ease-in-out infinite}@keyframes kt{0%,100%{transform:none}25%{transform:translate(7px,-3px) rotate(9deg)}50%{transform:translate(2px,3px) rotate(-6deg)}75%{transform:translate(-6px,-2px) rotate(5deg)}}',
      lines: ['kites!', 'can i catch it?'],
    };
  },
  balloon: r => ({
    svg: `<g transform="translate(0 ${S.ri(r, 4, 12)})"><g class="bl">${px(['...aabaa...', '..aabbbaa..', '.aabbcbbaa.', '.aabbcbbaa.', '.aabbcbbaa.', '..aabbbaa..', '...aabaa...', '...d...d...', '....ddd....', '....eee....', '....eee....'], { a: '#ff2266', b: '#ffb3c6', c: '#ffcc33', d: '#8a5a48', e: '#6b4030' })}</g></g>`,
    css: `.bl{animation:bl 95s linear -${S.ri(r, 10, 60)}s infinite}@keyframes bl{from{transform:translate(-14px,3px)}30%{transform:translate(80px,-2px)}60%{transform:translate(170px,4px)}to{transform:translate(${VW + 6}px,0)}}`,
    lines: ['who lives up there?', 'big balloon…'],
  }),
  stars: r => ({
    svg: [0, 1, 2].map(i => `<g transform="translate(${S.ri(r, 60, 250)} ${S.ri(r, 2, 14)})"><g class="ss" style="animation-delay:-${(i * 4.1 + r() * 2).toFixed(1)}s"><path d="M0 0L11 -5.5" stroke="#ffe0e8" stroke-width=".7" stroke-opacity=".55"/><rect x="-1" y="-.5" width="1.6" height="1.6" fill="#ffffff"/></g></g>`).join(''),
    css: '.ss{opacity:0;animation:ss 12.3s linear infinite}@keyframes ss{0%{opacity:0;transform:none}1%{opacity:1}7%{opacity:.9}9%,100%{opacity:0;transform:translate(-64px,32px)}}',
    lines: ['make a wish!', 'i wish for tuna'],
  }),
  birds: r => ({
    svg: `<g transform="translate(0 ${S.ri(r, 8, 18)})"><g class="bd">${[[0, 0], [6, 3], [12, 6], [6, -4], [12, -7], [19, -10]].map(([x, y], i) => `<g transform="translate(${-x} ${y})"><path class="bdA" style="animation-delay:-${(i * 0.13).toFixed(2)}s" d="M0 0h1v1h-1zM1 1h1v1h-1zM2 0h1v1h-1z" fill="#ffb3c6"/><path class="bdB" style="animation-delay:-${(i * 0.13).toFixed(2)}s" d="M0 1h3v1h-3z" fill="#ffb3c6"/></g>`).join('')}</g></g>`,
    css: `.bd{animation:bd 48s linear -${S.ri(r, 4, 30)}s infinite}@keyframes bd{from{transform:translate(-8px,6px)}to{transform:translate(${VW + 30}px,-6px)}}.bdA{animation:bw .7s steps(1,end) infinite}.bdB{animation:bw .7s steps(1,end) infinite reverse}@keyframes bw{0%{opacity:1}50%{opacity:0}}`,
    lines: ['birds…', '*chatters at birds*'],
  }),
};
// Two of them per walk; shooting stars only come out at night.
function lifeFx(r, day) {
  const names = Object.keys(SKY_LIFE).sort(() => r() - 0.5).slice(0, 2).map(n => (n === 'stars' && day ? 'birds' : n)), fx = empty();
  for (const n of new Set(names)) { const f = SKY_LIFE[n](r); fx.back += scaled(f.svg); fx.css += f.css; fx.lines.push(f.lines[S.ri(r, 0, 1)]); }
  return fx;
}

// ---------- party (daily community goal reached) ----------
function partyFx(r) {
  const c = confetti(r), f = fireworks(r);
  return { back: f.svg, front: c.svg, css: c.css + f.css, defs: c.defs, lines: ['party!!', 'yay friends!', 'best day ever', 'confetti!'] };
}

// ---------- secret commands ----------
const SPECIAL_LINES = {
  catnip: ['✧ catnip!!! ✧', 'WHEEE', 'i can see sounds', 'everything is sparkly', 'zoomies!!'],
  laser: ['dot!!', 'DOT!!!', 'i will get u', 'red dot… mine', '*wiggles butt*'],
};
function specialFx(r, kind) {
  const fx = empty();
  if (!kind) return fx;
  fx.lines = SPECIAL_LINES[kind] || [];
  if (kind === 'catnip') {
    const sparks = Array.from({ length: 14 }, (_, i) => {
      const x = S.ri(r, 10, W - 10), y = S.ri(r, 10, H - 40);
      return `<g transform="translate(${x} ${y})"><g class="spk" style="animation-delay:-${(r() * 2.4).toFixed(2)}s"><rect x="-1" y="-4" width="2" height="8" fill="#fff2a8"/><rect x="-4" y="-1" width="8" height="2" fill="#fff2a8"/></g></g>`;
    }).join('');
    fx.front = `<rect class="nip" width="${W}" height="${H}"/>` + sparks;
    fx.css = '.nip{mix-blend-mode:hue;opacity:.55;animation:nip 5s linear infinite}@keyframes nip{0%,100%{fill:#ff3b6b}25%{fill:#ffd33b}50%{fill:#3bff9a}75%{fill:#3bb8ff}}'
      + '.spk{opacity:0;animation:spk 2.4s ease-in-out infinite}@keyframes spk{0%,100%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1) rotate(45deg)}}';
  } else if (kind === 'laser') {
    const gy = GY * CELL - 3;
    fx.front = `<g class="lz"><circle r="12" fill="#ff2a2a" opacity=".18"/><circle r="6" fill="#ff2a2a" opacity=".35"/><rect x="-3" y="-3" width="6" height="6" fill="#ff4040"/><rect x="-1.5" y="-1.5" width="3" height="3" fill="#ffe0e0"/></g>`;
    const pts = [[470, gy], [560, gy - 10], [520, gy], [700, gy - 4], [610, gy], [780, gy - 8], [480, gy]];
    fx.css = `.lz{animation:lz 6.5s ease-in-out infinite}@keyframes lz{${pts.map(([x, y], i) => `${Math.round(i / (pts.length - 1) * 100)}%{transform:translate(${x}px,${y}px)}`).join('')}}`;
  }
  return fx;
}

module.exports = { CELL, relight, DAY_CSS, weatherKind, WEATHER_LABEL, weatherFx, season, seasonFx, lifeFx, partyFx, specialFx };
