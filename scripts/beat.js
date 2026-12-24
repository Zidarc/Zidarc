// Puts everything that moves in a picture on one beat, like the frames of a cartoon.
// A browser repaints the whole picture whenever anything in it changes. Left alone, a dozen smooth little movements make
// that 60 times a second, forever, and the page starts to lag. On a shared beat they all change together, a few times a
// second, and between beats there is nothing to do.
//
// The rest of the code writes ordinary CSS (animation:name 3s ease-in-out infinite) and this rewrites it as steps.
// Things change every second beat; --beat:1 in a rule makes it every beat, for what has to look smooth.
// Rules that say step-end are on the beat already and stay as they are.
const BEAT = 0.07;

const bezier = (x1, y1, x2, y2) => x => {
  const f = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let lo = 0, hi = 1;
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (f(x1, x2, mid) < x) lo = mid; else hi = mid; }
  return f(y1, y2, lo);
};
function easing(s) {
  const n = (s.match(/\(([^)]*)\)/)?.[1] || '').split(',').map(parseFloat);
  if (s.startsWith('steps')) return u => Math.min(1, Math.floor(u * n[0] + 1e-9) / n[0]);
  if (s.startsWith('cubic')) return bezier(...n);
  return { linear: u => u, ease: bezier(0.25, 0.1, 0.25, 1), 'ease-in-out': bezier(0.42, 0, 0.58, 1), 'ease-out': bezier(0, 0, 0.58, 1), 'ease-in': bezier(0.42, 0, 1, 1) }[s];
}

// ---------- values ----------
const ROUND = { translate: 1, rotate: 0.5, scale: 0.005, inset: 0.5 };
const functions = s => s === 'none' ? [] : [...s.matchAll(/([a-z]+)([XY]?)\(([^)]*)\)/g)].map(([, name, axis, args]) => ({ name, axis, args: args.trim().split(/[\s,]+/).map(a => [parseFloat(a), a.replace(/^[-\d.]+/, '')]) }));
const tidy = (v, step) => +(Math.round(v / step) * step).toFixed(3);
function between(a, b, u) {
  if (a === b) return a;
  if (/^#/.test(a)) return `#${[1, 3, 5].map(i => { const [p, q] = [a, b].map(c => parseInt(c.slice(i, i + 2), 16)); return Math.round(p + (q - p) * u).toString(16).padStart(2, '0'); }).join('')}`;
  if (!Number.isNaN(+a)) return String(tidy(+a + (b - a) * u, 0.1));
  const A = functions(a), B = functions(b), long = A.length > B.length ? A : B;
  return long.map((f, i) => {
    const rest = f.name === 'scale' ? 1 : 0;
    const args = f.args.map((_, k) => { const [p, q] = [A, B].map(l => l[i] ? l[i].args[k] || (f.name === 'scale' ? l[i].args[0] : [0, '']) : [rest, '']); return `${tidy(p[0] + (q[0] - p[0]) * u, ROUND[f.name])}${p[1] || q[1]}`; });
    return `${f.name}${f.axis}(${args.join(f.name === 'inset' ? ' ' : ',')})`;
  }).join(' ');
}

// ---------- one animation ----------
const percent = p => `${+(p * 100).toFixed(3)}%`;
// Returns the keyframes and how to play them. rule: { frames, dur, ease, delay, count, dir, fill, opacity, every }.
function step({ frames, dur, ease, delay, count, dir, fill, opacity, every }) {
  const props = [...new Set(frames.flatMap(([, d]) => Object.keys(d)))];
  const lines = Object.fromEntries(props.map(p => { // each property's own points in time, from 0 to 1
    const pts = frames.filter(([, d]) => p in d).map(([at, d]) => [at, d[p]]), base = p === 'opacity' ? opacity : 'none';
    if (pts[0][0] > 0) pts.unshift([0, base]);
    if (pts.at(-1)[0] < 1) pts.push([1, base]);
    return [p, pts];
  }));
  const curve = easing(ease), whole = dir.startsWith('alternate') ? dur * 2 : dur, jumps = ease.startsWith('steps');
  const show = u => {
    let p = dir.startsWith('alternate') ? 1 - Math.abs(1 - u * 2) : u;
    if (dir === 'reverse') p = 1 - p;
    return props.map(k => { const pts = lines[k], i = Math.max(0, pts.findLastIndex(([at]) => at <= p)), a = pts[i], b = pts[i + 1] || a; return `${k}:${between(a[1], b[1], b === a ? 0 : curve((p - a[0]) / (b[0] - a[0])))}`; }).join(';');
  };
  // How far something travels in a loop. Slow things move one pixel (of the pixel art) at a time instead of on every beat.
  const reach = lines.transform && ease === 'linear' ? lines.transform.slice(1).reduce((sum, [, v], i) => { const [a, b] = [lines.transform[i][1], v].map(t => functions(t).find(f => f.name === 'translate')?.args.map(q => q[0]) || [0, 0]); return sum + Math.max(...[0, 1].map(k => Math.abs((a[k] || 0) - (b[k] || 0)))); }, 0) : 0;
  let gap = every || 2;
  if (!every && reach > 40) gap = Math.max(gap, Math.floor(whole / reach / BEAT));
  let n = Math.max(2, Math.round(whole / BEAT / gap));
  if (n < 8 && jumps) n += n % 2; // wings: up as long as down
  if (reach && Math.abs(n - reach) < reach * 0.15 && lines.transform.length === 2) n = Math.round(reach);
  const times = lines[props[0]].map(([at]) => at), straight = ease === 'linear' && n > 40 && dir === 'normal' && props.every(p => lines[p].map(([at]) => at).join() === times.join());
  if (!straight && n > 110) { gap = Math.ceil(whole / BEAT / 110); n = Math.round(whole / BEAT / gap); }
  let kf = '';
  if (straight) {
    const at = times.map(p => Math.round(p * n));
    at.forEach((_, i) => { if (at[i] === at[i + 1]) return; kf += `${percent(at[i] / n)}{${props.map(p => `${p}:${lines[p][i][1]}`).join(';')}${i < at.length - 1 ? `;animation-timing-function:steps(${at[i + 1] - at[i]})` : ''}}`; });
  } else {
    let last = null;
    for (let i = 0; i < n; i++) { const now = show((i + (jumps ? 0.5 : 0)) / n); if (now !== last) kf += `${percent(i / n)}{${now}}`; last = now; }
    if (count === 'infinite') kf += `100%{${last}}`;
  }
  const beat = gap * BEAT;
  return { kf, play: `${+(n * beat).toFixed(2)}s step-end ${+(Math.round(delay / beat) * beat).toFixed(2)}s ${count}${fill ? ` ${fill}` : ''}`, snap: d => +(Math.round(d / beat) * beat).toFixed(2) };
}

// ---------- a whole picture ----------
const FRAMES = /@keyframes ([\w-]+)\{((?:[^{}]*\{[^{}]*\})*)\}/g;
const declarations = s => Object.fromEntries(s.split(';').filter(Boolean).map(d => { const i = d.indexOf(':'); return [d.slice(0, i).trim(), d.slice(i + 1).trim()]; }));
function beat(svg) {
  const css = svg.match(/<style>([\s\S]*?)<\/style>/)?.[1];
  if (!css?.includes('animation:')) return svg;
  const frames = new Map([...css.matchAll(FRAMES)].map(([, name, body]) => [name, body])), rules = [...css.replace(FRAMES, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, sel, body]) => [sel.trim(), declarations(body)]);
  const done = new Map(), kept = new Set(), animated = new Map();
  const parsed = name => frames.get(name) && [...frames.get(name).matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, at, d]) => at.split(',').map(p => [p.trim() === 'from' ? 0 : p.trim() === 'to' ? 1 : parseFloat(p) / 100, declarations(d)])).sort((a, b) => a[0] - b[0]);
  const read = (sel, own) => {
    const words = own.animation.match(/[\w-]+\([^)]*\)|\S+/g), [name, ...more] = words, secs = more.filter(w => /^-?[\d.]+s$/.test(w)).map(parseFloat);
    const opacity = rules.filter(([s, d]) => s === sel && 'opacity' in d).at(-1)?.[1].opacity ?? '1';
    return { name, frames: parsed(name), dur: secs[0], delay: secs[1] || 0, ease: more.find(w => /^(linear|ease|steps|cubic)/.test(w)) || 'ease', count: more.includes('infinite') ? 'infinite' : '1', dir: more.find(w => /^(alternate|reverse)/.test(w)) || 'normal', fill: more.find(w => /^(both|backwards|forwards)$/.test(w)), opacity, every: +own['--beat'] || 0 };
  };
  const play = rule => {
    const s = step(rule), id = `${rule.name}\n${s.kf}`;
    if (!done.has(id)) { const twins = [...done.keys()].filter(k => k.startsWith(`${rule.name}\n`)).length; done.set(id, twins ? `${rule.name}_${twins}` : rule.name); }
    return { ...s, animation: `${done.get(id)} ${s.play}` };
  };
  const out = rules.map(([sel, own]) => {
    if (!own.animation) return [sel, own];
    if (own.animation.includes('step-end')) { kept.add(own.animation.split(' ')[0]); return [sel, own]; }
    const rule = read(sel, own), { '--beat': _, ...rest } = own;
    if (/^\.[\w-]+$/.test(sel)) animated.set(sel.slice(1), rule);
    return [sel, { ...rest, animation: play(rule).animation }];
  });
  // Elements that start later than the rest of their kind, or take longer.
  const body = svg.replace(/<style>[\s\S]*?<\/style>/, '<style></style>').replace(/class="([\w -]+)"([^<>]*?) style="([^"]*animation-[^"]*)"/g, (all, cls, mid, style) => {
    const rule = cls.split(' ').map(c => animated.get(c)).find(Boolean), { 'animation-delay': delay, 'animation-duration': dur, ...own } = declarations(style);
    if (!rule) return all;
    const p = play({ ...rule, delay: delay ? parseFloat(delay) : rule.delay, dur: dur ? parseFloat(dur) : rule.dur });
    return `class="${cls}"${mid} style="${Object.entries({ ...own, ...(dur ? { animation: p.animation } : { 'animation-delay': `${p.snap(parseFloat(delay))}s` }) }).map(d => d.join(':')).join(';')}"`;
  });
  const style = out.map(([sel, own]) => `${sel}{${Object.entries(own).map(d => d.join(':')).join(';')}}`).join('') + [...kept].map(n => `@keyframes ${n}{${frames.get(n)}}`).join('') + [...done].map(([id, name]) => `@keyframes ${name}{${id.slice(id.indexOf('\n') + 1)}}`).join('');
  return body.replace('<style></style>', () => `<style>${style}</style>`);
}

module.exports = { BEAT, beat };
