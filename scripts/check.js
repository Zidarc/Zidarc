// npm test: Billo's rules, and the whole page drawn for the awkward cases. Writes to temp folders, never to assets/.
// The parts don't depend on each other, so they run side by side.
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert/strict');
const { spawn } = require('child_process');

const part = process.argv[2];
const dir = part ? fs.mkdtempSync(path.join(os.tmpdir(), 'billo-')) : null;
if (dir) process.env.ASSETS_DIR = dir;

const T0 = new Date('2026-06-10T10:00:00Z'); // 3 pm in Karachi
const at = mins => new Date(T0.getTime() + mins * 60000);
const cat = require('./cat-core');
const { BEAT } = require('./beat');
const fresh = (over = {}) => cat.norm({ name: 'Billo', fullness: 50, happiness: 50, updated: T0.toISOString(), ...over });
const long = 'a-very-long-github-username-of-39-chars';

// Every picture so far: nothing broken in it, and all of its versions exist.
function clean(when) {
  const files = fs.readdirSync(dir, { recursive: true }).filter(f => f.endsWith('.svg'));
  assert.ok(files.length, 'something was drawn');
  for (const f of files) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    assert.doesNotMatch(s.replace(/base64,[^"]+/g, ''), /undefined|NaN|Infinity|\[object/, `${f}: ${when}`);
    assert.equal(s.match(/<g[ >]/g)?.length || 0, s.match(/<\/g>/g)?.length || 0, `${f}: unbalanced groups, ${when}`);
    assert.match(s, /<title>[^<]{3,}<\/title>/, `${f}: no alt text, ${when}`);
    for (const [, id] of s.matchAll(/(?:href="|url\()#([^")]+)/g)) assert.ok(s.includes(`id="${id}"`), `${f}: missing #${id}, ${when}`);
    if (f.includes('-still')) assert.doesNotMatch(s, /@keyframes|animation:/, `${f}: moves although it's the still copy, ${when}`);
    // Everything that moves does so on the shared beat; one smooth animation would make browsers repaint all the time.
    for (const [, how] of s.matchAll(/animation:([^;}"]+)/g)) {
      assert.match(how, / step-end /, `${f}: off the beat: ${how}, ${when}`);
      for (const [, t] of how.matchAll(/(-?[\d.]+)s\b/g)) assert.ok(Math.abs(t / BEAT - Math.round(t / BEAT)) < 0.01, `${f}: ${how} is between beats, ${when}`);
    }
    const [, name, still = ''] = f.match(/^(.+?)(?:-day)?(?:-phone)?(-still)?\.svg$/);
    if (!f.includes('stickers')) for (const v of ['', '-day', '-phone', '-day-phone']) assert.ok(files.includes(`${name}${v}${still}.svg`), `${name}${v}${still}.svg was never drawn, but ${f} was`);
  }
}

const billo = (when, over) => {
  const now = new Date(when), s = fresh({ updated: when, party: new Date(+now + 9e6).toISOString(), ...over });
  for (const [i, a] of Object.keys(cat.ALL).entries()) cat.apply(s, a, i ? `user-${i}` : long, now);
  s.lastInteraction = null;
  require('./billo')(cat.info(s, now)); cat.writeSticker(s, long); clean(when); bars(s, "it's on!");
};
// The bars say what her state says.
const bars = (st, party) => assert.ok(fs.readFileSync(path.join(dir, 'mood.svg'), 'utf8').includes(`fed: ${st.fullness}%, happy: ${st.happiness}%, party: ${party}`), `her bars show ${st.fullness}, ${st.happiness} and ${party}`);

const PARTS = {
  rules() {
    let st = fresh();
    assert.match(cat.apply(st, 'feed', 'ada', T0), /friend \*\*#1\*\*/);
    assert.equal(st.fullness, 80);
    for (let i = 1; i < 5; i++) cat.apply(st, 'pet', 'ada', at(i));
    assert.match(cat.apply(st, 'pet', 'ada', at(5)), /still purring/, 'the sixth visit in 10 minutes does not count');
    assert.equal(st.friends.ada, 5);
    cat.apply(st, 'pet', 'ada', at(30));
    assert.equal(st.friends.ada, 6, 'and she can come back later');

    st = fresh();
    let reply;
    for (let i = 0; i < 10; i++) reply = cat.apply(st, 'play', `friend${i}`, at(i));
    assert.match(reply, /threw Billo a party/);
    assert.ok(cat.info(st, at(20)).party && st.badges.friend9.includes('party'));

    st = fresh({ fullness: 100, happiness: 100 });
    cat.decay(st, at(60 * 24));
    assert.deepEqual([st.fullness, st.happiness], [88, 92]);
    for (let i = 1; i <= 24 * 6; i++) cat.decay(st, at(60 * 24 + i * 10));
    assert.deepEqual([st.fullness, st.happiness], [76, 84], 'lots of small refreshes cost the same as one long wait');
  },
  // Every place she can walk through, by night and by day, and enough of her walks to see them all.
  places() {
    const { renderStage, PLACES } = require('./scene/stage'), { DARK } = require('./paper'), seen = new Set();
    const stage = (home, seed, day) => renderStage({ x: 0, y: 0, view: [0, 840], seed, mood: 'happy', day, home, moon: { x: 226, svg: '' }, ink: DARK });
    for (const [i, name] of Object.keys(PLACES).entries()) for (const day of [false, true]) {
      const s = stage(name, i, day);
      assert.equal(s.names[0], name, 'a walk starts where it should');
      assert.equal(new Set(s.names).size, s.names.length, 'and never goes to the same place twice');
      assert.doesNotMatch(s.svg + s.css + s.defs, /undefined|NaN|Infinity/, name);
      s.names.forEach(n => seen.add(n));
    }
    assert.equal(seen.size, Object.keys(PLACES).length);
  },
  page() {
    const page = require('./page'), { PIECES } = require('./readme');
    page.top(); page.made(); page.wins();
    page.end({ langs: [], commits: 0 }, [], T0); clean('nothing on GitHub');
    const longest = page.QUOTES.reduce((best, q, i) => (q[0].length > page.QUOTES[best][0].length ? i : best), 0), today = Math.floor(T0 / 864e5);
    page.end({ langs: [{ name: 'Jupyter Notebook' }], commits: 123456 }, [{ did: 'Opened issue #12345 in', what: `${long}/a-repo-with-an-extremely-long-name-that-never-ends` }], new Date(T0.getTime() + (longest + page.QUOTES.length - (today % page.QUOTES.length)) * 864e5));
    require('./billo')(cat.info(fresh(), T0)); clean('brand new cat'); bars(fresh(), '0 of 10 visits today.');
    // The README shows every piece exactly once.
    const listed = PIECES.flatMap(p => (Array.isArray(p[0]) ? p.map(q => q[0]) : [p[0]])), drawn = fs.readdirSync(dir).filter(f => /^[\w-]+\.svg$/.test(f) && !/-(day|phone|still)\./.test(f)).map(f => f.slice(0, -4));
    assert.deepEqual([...listed].sort(), drawn.sort());
  },
  hungry: () => billo('2026-10-20T10:00:00Z', { fullness: 5 }),
  newyear: () => billo('2026-12-31T10:00:00Z', { happiness: 5, weather: { code: 65, temp: 14, at: '2026-12-31T09:00:00Z' } }),
  azadi: () => billo('2026-08-14T10:00:00Z', { fullness: 95, happiness: 95 }),
  eid: () => billo('2026-05-27T22:00:00Z', {}),
  storm: () => billo('2026-12-20T10:00:00Z', { weather: { code: 95, temp: 9.6, at: '2026-12-20T09:00:00Z' } }),
};

if (part) {
  try { PARTS[part](); } finally { fs.rmSync(dir, { recursive: true }); }
} else {
  const names = Object.keys(PARTS), lanes = Array.from({ length: Math.min(4, os.cpus().length) }, async () => {
    for (let name; (name = names.shift());) await new Promise(done => spawn(process.execPath, [__filename, name], { stdio: 'inherit' }).on('exit', code => { console.log(`${code ? 'FAILED' : 'ok'}  ${name}`); if (code) process.exitCode = 1; done(); }));
  });
  Promise.all(lanes).then(() => console.log(process.exitCode ? 'something is broken' : 'all good'));
}
