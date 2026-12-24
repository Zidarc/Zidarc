// Billo's walk: she keeps walking to the right through a chain of scenes (the camera follows and the
// background scrolls in parallax), and every so often she stops to sit, yawn or lie down. On a ledge she lies
// with her tail hanging over the edge; on grass she curls into a loaf. While she walks, one scene crossfades
// into the next. A seeded script is baked into CSS keyframes on one shared loop.
const M = require('./cat-model');
const S = require('./scenes');
const X = require('./extras');
const P = require('../paper');
const { BEAT } = require('../beat');

const PLACES = { ...S.SCENES, ...require('./places') };
const LEDGES = ['rooftop', 'balcony', 'seaside', 'bazaar', 'train', 'desk']; // she can hang her tail over these

const CELL = 3;
// Everything starts and stops on the beat (see beat.js): the camera moves on every beat, she changes pose on every second one.
const TICK = BEAT * 2;
const onTick = d => Math.round(d / TICK) * TICK;
const WALK_T = TICK * 8; // seconds per stride cycle (an unhurried stroll)
const SPEED = M.STRIDE / (M.DUTY * WALK_T); // cells per second, so planted paws don't slide
const STEP = TICK; // seconds per in-between frame
const FADE = onTick(3.2); // scene crossfade, eased, always while she's walking
const PER_WALK = 6; // scenes visited per loop

// Things she says. Picked by what she's doing, where she is and how she feels.
const LINES = {
  sit: ['meow.', 'meow~', 'mrrp?', 'mew!', 'meow meow', 'mrow.', 'nya~', 'prrrt?', '...', '*stares*', '*slow blink*', 'hi there ♥', 'pet me?', 'mrrrow!', 'what u lookin at', 'i am very cute',
    'i dream of catnip…', 'where did the red dot go?'],
  walk: ['♪', 'trot trot', 'where to next?', '♪ la la la', 'adventure!', 'tip tap tip tap', 'follow me!'],
  lie: ['purr~', 'prrrrr…', 'so comfy', '*kneads*', 'purr purr', 'mmm…'],
  snooze: ['zzz…', 'z z z', '*snore*', 'mrr… zzz'],
  yawn: ['*yaaawn*'],
  scene: {
    rooftop: ['my city.', 'so many lights', 'up high ♪'],
    balcony: ['nice view~', 'pretty lights!', 'hello city'],
    meadow: ['fireflies!', 'soft grass', 'smells like flowers'],
    lake: ['fishies…?', 'shiny moon', 'is it cold?'],
    sakura: ['petals!', 'so pretty ✿', '*chases petal*'],
    snowfield: ['cold paws!', 'snow!!', 'brrr…', 'ooh, lights in the sky'],
    seaside: ['smells like fish', 'big water…', 'boats!', 'the light goes round'],
    bazaar: ['is that biryani?', 'one chai pls', 'honk honk!', 'rickshaw!', 'smells like bun kebab'],
    train: ['choo choo!', 'so fast!!', 'next stop: fish', 'i have no ticket', 'wheee'],
    autumn: ['crunch crunch', 'leaf!', 'got one! a leaf!', 'so many leaves'],
    aquarium: ['so much dinner', 'FISHIES', 'i will take that one', '*taps on the glass*', 'a big one!!'],
    desk: ['asdfghjkl', 'i fixed ur code', 'is this a bug?', 'nice warm laptop', '*steps on enter*', 'who is that cat?'],
    desert: ['big litter box!!', 'hello camel', 'sand in my paws', 'where is the sea'],
    moon: ['one small step for cat', 'is it cheese?', 'hi earth!', 'no birds here…', 'i can see my bowl'],
  },
  mood: {
    hungry: ['feed me!!', 'is that tuna?', 'hungry…', 'food pls', 'my bowl is empty'],
    happy: ['purr~ ♥', '♥', 'love you!', 'best day'],
    bored: ['play with me?', 'so bored…', 'yarn?', 'entertain me'],
    sleepy: ['sleepy…', 'so tired'],
    normal: [],
  },
};
// Where her head is in each pose, for placing the speech bubble.
const HEADS = { walk: M.STAND.head, sit: M.SIT.head, ledge: M.LEDGE.head, loaf: M.LOAF.head };

const WEIGHTS = {
  normal: { sit: 3, lie: 2, yawn: 0.7 },
  happy: { sit: 3, lie: 1, yawn: 0.4 },
  hungry: { sit: 3, lie: 0.6, yawn: 0.6 },
  bored: { sit: 2, lie: 3, yawn: 1.2 },
  sleepy: { sit: 1, lie: 4, yawn: 1.5 },
};

function choreograph(r, mood, names, extra = []) {
  const vis = {}, scenes = [], says = [];
  let t = 0, state = 'walk', quietUntil = 0;
  const say = (pool, at, d, pose) => {
    if (at < quietUntil || !pool.length) return;
    let text = pool[Math.floor(r() * pool.length)];
    if (pool.length > 1 && text === says[says.length - 1]?.text) text = pool[(pool.indexOf(text) + 1) % pool.length];
    says.push({ text, t: onTick(at), d: onTick(d), pose });
    quietUntil = at + d + 1;
  };
  const show = (el, d) => { (vis[el] ||= []).push([t, t + d]); };
  const hold = (el, d, tailEl) => { show(el, d); if (tailEl) show(tailEl, d); t += d; };
  const seq = els => els.forEach(el => hold(el, STEP));
  const rand = (a, b) => onTick(a + r() * (b - a));
  const W = WEIGHTS[mood] || WEIGHTS.normal;
  const pickAction = () => {
    let k = r() * Object.values(W).reduce((a, b) => a + b, 0);
    for (const [name, w] of Object.entries(W)) if ((k -= w) < 0) return name;
    return 'sit';
  };

  names.forEach((name, i) => {
    const ledge = LEDGES.includes(name);
    const sc = { start: i ? t - FADE : -FADE, walks: [] };
    scenes.push(sc);
    const sitTail = ledge ? 'tailH' : 'tailG', up = ledge ? ['sh3', 'sh2', 'sh1'] : ['ss3', 'ss2', 'ss1'];
    const chatter = () => {
      const k = r();
      if (k < 0.3 && LINES.mood[mood]?.length) return LINES.mood[mood];
      if (k < 0.58 && extra.length) return extra;
      return k < 0.76 ? LINES.scene[name] : LINES.sit;
    };
    const walk = d => {
      if (state === 'sit') seq(up);
      if (d > 2.5 && r() < 0.55) say(LINES.walk, t + 0.6, 2.2, 'walk');
      sc.walks.push([t, t + d]); show('walk', d); t += d; state = 'walk';
    };
    const sitDown = () => { if (state === 'walk') seq(up.slice().reverse()); state = 'sit'; };
    const sitIdle = d => {
      sitDown();
      const end = t + d;
      let front = r() < 0.5;
      while (t < end - 0.01) {
        const dd = onTick(Math.min(end - t, rand(2.5, 5)));
        if (dd > 2.2 && r() < 0.85) say(chatter(), t + 0.4, Math.min(2.8, dd - 0.6), 'sit');
        hold(front ? 'sitFront' : 'sit', dd, sitTail); front = !front;
      }
    };
    const actions = {
      sit: () => sitIdle(rand(6, 11)),
      yawn: () => { sitIdle(rand(2.5, 4)); quietUntil = 0; say(LINES.yawn, t, 1.4, 'sit'); hold('yawn', onTick(1.4), sitTail); sitIdle(rand(3, 5)); },
      lie: () => {
        sitIdle(rand(2, 3.5));
        const down = ledge ? ['sl1', 'sl2', 'sl3'] : ['sf1', 'sf2', 'sf3'];
        seq(down);
        const end = t + rand(9, mood === 'sleepy' || mood === 'bored' ? 18 : 14);
        let k = 0;
        while (t < end - 0.01) {
          const el = ledge ? (k % 2 ? 'ledgeFront' : 'ledge') : (k % 2 ? 'loafSnooze' : 'loaf');
          const dd = onTick(Math.min(end - t, rand(3, 6)));
          if (dd > 2.2 && r() < 0.7) say(el === 'loafSnooze' ? LINES.snooze : LINES.lie, t + 0.5, Math.min(2.6, dd - 0.7), ledge ? 'ledge' : 'loaf');
          hold(el, dd, ledge ? 'tailL' : 'tailF');
          k++;
        }
        seq(down.slice().reverse());
      },
    };
    walk(i ? rand(3, 4.5) : rand(2, 3));
    const n = i % 3 === 2 ? 2 : 1; // she doesn't stay long anywhere: there's more to see
    for (let k = 0; k < n; k++) {
      let a = pickAction();
      if (k === n - 1 && !scenes.some(s => s.lay) && a !== 'lie' && r() < 0.6) a = 'lie';
      if (a === 'lie') sc.lay = true;
      actions[a]();
      if (k < n - 1) walk(rand(2, 3.5));
    }
    walk(rand(4.5, 5.5));
    sc.end = t;
  });
  return { L: t, vis, scenes, says };
}

// ---------- keyframes ----------
const pct = (t, L) => `${+(Math.min(Math.max(t, 0), L) / L * 100).toFixed(4)}%`;
function visKeyframes(name, wins, L) {
  wins = wins.slice().sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const w of wins) {
    const p = merged[merged.length - 1];
    if (p && w[0] <= p[1] + 1e-6) p[1] = Math.max(p[1], w[1]); else merged.push([...w]);
  }
  const on0 = merged.some(([a, b]) => a <= 1e-6 && b > 0);
  const kf = [`0%{visibility:${on0 ? 'visible' : 'hidden'}}`];
  for (const [a, b] of merged) {
    if (a > 1e-6) kf.push(`${pct(a, L)}{visibility:visible}`);
    if (b < L - 1e-6) kf.push(`${pct(b, L)}{visibility:hidden}`);
  }
  return `@keyframes ${name}{${kf.join('')}}.${name}{animation:${name} ${L.toFixed(2)}s step-end infinite}`;
}
// Smoothstep from a to b over FADE seconds starting at t, as keyframe points.
const ease = (t, a, b) => [0, 0.2, 0.4, 0.6, 0.8, 1].map(u => [t + u * FADE, a + (b - a) * u * u * (3 - 2 * u)]);
// Opacity that also hides the element while fully transparent, so the browser skips painting it.
const fade = v => `opacity:${+v.toFixed(3)};visibility:${v > 0 ? 'visible' : 'hidden'}`;
// A keyframe track from [time, value] points: it moves from one to the next a beat at a time. Two points on the same beat
// make a jump.
function track(name, pts, L, fmt) {
  const on = [];
  for (const [t, v] of pts) { const beat = Math.round(t / BEAT), jump = on.at(-1)?.[0] === beat && on.pop(); on.push([beat, fmt(v), !!jump]); }
  const kf = on.map(([beat, v], i) => i && on[i - 1][1] === v && (!on[i + 1] || on[i + 1][1] === v) ? '' : `${pct(beat * BEAT, L)}{${v}${on[i + 1] && on[i + 1][1] !== v && !on[i + 1][2] ? `;animation-timing-function:steps(${on[i + 1][0] - beat})` : ''}}`);
  return `@keyframes ${name}{${kf.join('')}}.${name}{animation:${name} ${L.toFixed(2)}s step-end infinite}`;
}

// Camera position (cells travelled) of one scene over the loop. Scene 0 starts FADE seconds before the loop wraps.
function cameraPoints(sc, L, first) {
  const walks = sc.walks.map(([a, b]) => [a, b]);
  if (first) walks.unshift([-FADE, 0]);
  const pts = [];
  let x = 0;
  for (const [a, b] of walks) { pts.push([a, x]); x += (b - a) * SPEED; pts.push([b, x]); }
  if (!first) return { pts: [[0, 0], ...pts, [L, x]], len: x };
  // Shift the pre-roll to the end of the loop: hold at the far end, jump back, walk in again.
  const shifted = pts.filter(([t]) => t >= 0);
  return { pts: [[0, FADE * SPEED], ...shifted, [L - FADE - 1e-3, x], [L - FADE, 0], [L, FADE * SPEED]], len: x };
}

// ---------- frames ----------
function sway(base, offs) {
  return offs.map(o => { const p = { ...base, tail: base.tail.slice() }; p.tail[4] += o * 0.5; p.tail[6] += o; return p; });
}
function flick(base) {
  const b = base.tail.slice(), c = base.tail.slice();
  b[6] -= 1; b[7] += 2.2; c[6] -= 2; c[7] += 4; c[5] += 1;
  return [base.tail, b, c, b].map(tail => ({ ...base, tail }));
}
// Kept per hat: drawing every pose is the slow part, and each floor is rendered several times over.
const drawn = {};
function buildFrames(hat) {
  if (drawn[hat]) return drawn[hat];
  const F = drawn[hat] = {}, Q = M.POSES;
  F.walk = Array.from({ length: 8 }, (_, i) => M.frame(M.walkPose(i / 8), { hat }));
  for (const k of ['sit', 'sitFront', 'yawn', 'ledge', 'ledgeFront', 'loaf', 'loafSnooze']) F[k] = M.frame(Q[k], { withTail: false, hat });
  [1, 2, 3].forEach(i => {
    F[`ss${i}`] = M.frame(M.blend(Q.stand, Q.sit, i / 4), { hat });
    F[`sh${i}`] = M.frame(M.blend(Q.stand, Q.sitHang, i / 4), { hat });
    F[`sl${i}`] = M.frame(M.blend(Q.sitHang, Q.ledge, i / 4), { hat });
    F[`sf${i}`] = M.frame(M.blend(Q.sit, Q.loaf, i / 4), { hat });
  });
  const tails = ps => ps.map(p => M.frame(p, { tailOnly: true }));
  const pend = [0, 0.8, 1.5, 0.8, 0, -0.8, -1.5, -0.8];
  F.tailG = tails(flick(Q.sit));
  F.tailH = tails(sway(Q.sitHang, pend));
  F.tailL = tails(sway(Q.ledge, pend));
  F.tailF = tails(flick(Q.loaf));
  return F;
}

const BLINK_CSS = '.hb{opacity:0;animation:hb 4.7s steps(1,end) infinite}@keyframes hb{0%{opacity:0}91%{opacity:1}94%{opacity:0}}';
// A film strip: pictures stacked far enough apart that only one is on stage, and one animation that moves the strip.
// (Showing and hiding each picture on its own would be dozens of animations for the browser to keep up with.)
const APART = 400; // px; the stage is 240 high
const strip = (cls, list, apart) => `<g class="${cls}">${list.map((f, i) => (i ? `<g transform="translate(0 ${i * apart})">${f}</g>` : f)).join('')}</g>`;
const roll = (cls, stops, dur, apart) => `@keyframes ${cls}{${stops.map(([p, i]) => `${p}{transform:translateY(${-i * apart}px)}`).join('')}}.${cls}{animation:${cls} ${dur.toFixed(2)}s step-end infinite}`;
// Frames on a short loop of their own: the walk cycle, tail sways and flicks. ticks: how long each one stays.
function cycle(cls, frames, ticks) {
  const total = ticks.reduce((a, b) => a + b, 0), apart = APART / CELL;
  let at = 0;
  const stops = frames.map((_, i) => { const stop = [`${+(at / total * 100).toFixed(3)}%`, i]; at += ticks[i]; return stop; });
  return { body: strip(cls, frames.map(f => f.body), apart), css: roll(cls, stops, total * TICK, apart) };
}
// Pictures shown at set times in the walk: list has [picture, [[from, to], ...]]. In between, the stage is empty.
function film(cls, list, L, apart) {
  const turns = list.flatMap(([, times], i) => times.map(([a, b]) => [a, b, i])).sort((a, b) => a[0] - b[0]), stops = [];
  let end = 0;
  for (const [a, b, i] of turns) { if (a - end > 1e-6) stops.push([pct(end, L), list.length]); if (b - a > 1e-6) stops.push([pct(a, L), i]); end = Math.max(end, b); }
  if (L - end > 1e-6) stops.push([pct(end, L), list.length]);
  return { body: strip(cls, list.map(l => l[0]), apart), css: roll(cls, stops, L, apart) };
}

// x, y: where the scene's own origin lands in the card; view: the [start, width] in px that is visible of it.
// day relights everything for light-mode viewers; hat goes on her head; fx are extra layers from scene/extras.js
// ({ back, front, css, defs, lines }); home is where today's walk starts, if anywhere in particular;
// moon: { x, svg } the crayon sun or moon, x in cells; ink: the page's colours, for her speech.
function renderStage({ x: VX, y: VY, view, seed, mood, day = false, still = false, hat = null, fx = [], home = null, moon, ink }) {
  const r = S.rng(seed);
  const all = Object.keys(PLACES);
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  if (home) all.unshift(...all.splice(all.indexOf(home), 1));
  const names = all.slice(0, PER_WALK);
  const plan = choreograph(r, mood, names, fx.flatMap(f => f.lines || []));
  const { L } = plan;
  const W = S.VW * CELL, H = S.VH * CELL;
  const sky = S.sky(r, day);
  let css = sky.css + fx.map(f => f.css || '').join('') + (day ? X.DAY_CSS : ''), defs = sky.defs + fx.map(f => f.defs || '').join('');

  // Scenes stack in order. Each fades in over the previous one while she walks; the last one fades out to reveal the first.
  // still: just the first scene, with her sitting in it and nothing to say.
  if (still) {
    const pose = ['sitFront', 'sit'].find(k => plan.vis[k]), tail = LEDGES.includes(names[0]) ? 'tailH' : 'tailG';
    plan.vis = { [pose]: [[0, L]], [tail]: [[0, L]] };
    plan.says = [];
  }
  const scenesSvg = names.slice(0, still ? 1 : PER_WALK).map((name, i) => {
    const sc = plan.scenes[i];
    const cam = cameraPoints(sc, L, i === 0);
    const built = PLACES[name](r, cam.len, moon.x);
    css += built.css || '';
    const relight = svg => X.relight(svg, day && !built.night);
    defs += relight(built.defs || '');
    const ops = i === 0
      ? [[0, 1], [sc.end, 1], [sc.end + 1e-3, 0], [L - FADE - 1e-3, 0], [L - FADE, 1], [L, 1]]
      : i === names.length - 1
        ? [[0, 0], ...ease(sc.start, 0, 1), ...ease(L - FADE, 1, 0)]
        : [[0, 0], ...ease(sc.start, 0, 1), [sc.end, 1], [sc.end + 1e-3, 0], [L, 0]];
    css += track(`sc${i}`, ops, L, fade);
    const layer = ([f, svg], k) => {
      svg = relight(svg);
      if (f === null) return `<g transform="scale(${CELL})">${svg}</g>`;
      css += track(`c${i}_${k}`, cam.pts, L, x => `transform:translateX(${(-x * f * CELL).toFixed(1)}px)`);
      return `<g class="c${i}_${k}"><g transform="scale(${CELL})">${svg}</g></g>`;
    };
    const back = built.layers.map(layer).join('');
    const front = built.fg.map((l, k) => layer(l, 10 + k)).join('') + relight(built.fixedFg || '');
    return { back: `<g class="sc${i}">${back}</g>`, front: front && `<g class="sc${i}">${front}</g>` };
  });

  const F = buildFrames(hat);
  const parts = [], play = ({ body, css: more }) => { css += more; return body; };
  const vis = (name, inner) => { css += visKeyframes(`v${name}`, plan.vis[name], L); parts.push(`<g class="v${name}">${inner}</g>`); };
  if (!still) vis('walk', play(cycle('wc', F.walk, F.walk.map(() => 1))));
  const poses = ['sit', 'sitFront', 'yawn', 'ledge', 'ledgeFront', 'loaf', 'loafSnooze', 'ss1', 'ss2', 'ss3', 'sh1', 'sh2', 'sh3', 'sl1', 'sl2', 'sl3', 'sf1', 'sf2', 'sf3'].filter(k => plan.vis[k]);
  // She blinks, except in the in-between poses: those are gone before you'd see it.
  parts.push(play(film('ps', poses.map(k => [F[k].body + (F[k].blink && !/\d/.test(k) ? `<g class="hb">${F[k].blink}</g>` : ''), plan.vis[k]]), L, APART / CELL)));
  const sway = F.tailH.map(() => 3), lazy = F.tailL.map(() => 4);
  for (const [k, cls, ticks] of [['tailG', 'tg', [32, 2, 4, 2]], ['tailH', 'th', sway], ['tailL', 'tl', lazy], ['tailF', 'tf', [28, 2, 4, 2]]]) if (plan.vis[k]) vis(k, play(cycle(cls, F[k], ticks)));
  css += BLINK_CSS;

  const catX = 300, sy = S.GY * CELL - M.TOP * CELL;
  const shadow = `<ellipse cx="${catX + M.OX * CELL - 6}" cy="${S.GY * CELL + 1}" rx="42" ry="3" fill="#000" opacity=".35"/>`;
  const cat = `<g transform="translate(${catX} ${sy}) scale(${CELL})" shape-rendering="crispEdges">${parts.join('\n')}</g>`;

  // Z's float up whenever she's lying down and sleepy.
  let extra = '';
  const [v0, vw] = view;
  if (mood === 'sleepy') {
    const lying = ['ledge', 'ledgeFront', 'loaf', 'loafSnooze'].flatMap(k => plan.vis[k] || []);
    css += visKeyframes('vzz', lying, L);
    extra += `<g class="vzz">${[[11, 0], [14, 1.2], [17, 2.4]].map(([s, d], i) =>
      `<g class="zz" style="animation-delay:${d}s">${P.run('z', catX + M.OX * CELL + 44 + i * 10, sy + 50 - i * 6, s * 2, ink.pale)}</g>`).join('')}</g>`;
    css += '.zz{opacity:0;animation:zz 3.6s ease-out infinite}@keyframes zz{0%{opacity:0;transform:none}20%{opacity:.9}100%{opacity:0;transform:translate(14px,-22px)}}';
  }
  // Speech bubbles pop up over her head, one line at a time. They're drawn by hand, like the page.
  const bubbles = plan.says.map((s, k) => {
    const [hx, hy] = HEADS[s.pose], size = 21;
    const words = P.clip(s.text, vw - 70, size), tw = P.width(words, size), bw = tw + 28;
    const cx = catX + (M.OX + hx) * CELL, by = sy + (M.TOP - hy - 10) * CELL - 45, bx = Math.max(v0 + 24, Math.min(v0 + vw - bw - 24, cx - bw / 2 + 12));
    const q = P.wobbler(seed + k * 7);
    const shape = q.bubble(bx, by, bw, 35, cx);
    return [`<path d="${shape}" fill="${ink.bubble}" stroke="${ink.hot}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="${q.bubble(bx, by, bw, 35, cx)}" fill="none" stroke="${ink.hot}" stroke-width="1.3" stroke-opacity=".6"/>${P.run(words, bx + 14, by + 24, size, ink.said)}`, [[s.t, Math.min(s.t + s.d, L)]]];
  });
  if (bubbles.length) extra += play(film('say', bubbles, L, APART));

  defs += `<clipPath id="stage"><rect x="${v0}" width="${vw}" height="${H}"/></clipPath>`;
  const svg = `<g transform="translate(${VX} ${VY})"${day ? ' class="dayst"' : ''}><g shape-rendering="crispEdges" clip-path="url(#stage)">
${sky.svg}
${moon.svg}
${fx.map(f => f.back || '').join('')}
${scenesSvg.map(s => s.back).join('\n')}
${shadow}
${cat}
${scenesSvg.map(s => s.front).join('\n')}
${fx.map(f => f.front || '').join('')}
<g shape-rendering="auto">${extra}</g>
</g></g>`;
  return { svg, css, defs, names };
}

module.exports = { renderStage, PLACES };
