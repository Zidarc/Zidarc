// npm test: Billo's rules, and every floor drawn for the awkward cases. Writes to a temp folder, never to assets/.
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert/strict');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'billo-'));
process.env.ASSETS_DIR = dir;
const cat = require('./cat-core');
const renderBillo = require('./billo');
const { renderStats, renderActivity } = require('./lobby');

const T0 = new Date('2026-06-10T10:00:00Z'); // 3 pm in Karachi
const at = mins => new Date(T0.getTime() + mins * 60000);
const fresh = (over = {}) => cat.norm({ name: 'Billo', fullness: 50, happiness: 50, updated: T0.toISOString(), ...over });
const clean = when => {
  for (const f of fs.readdirSync(dir, { recursive: true })) {
    if (!f.endsWith('.svg')) continue;
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    assert.doesNotMatch(s, /undefined|NaN|\[object/, `${f}: ${when}`);
    assert.equal(s.match(/<g[ >]/g)?.length || 0, s.match(/<\/g>/g)?.length || 0, `${f}: unbalanced groups, ${when}`);
    for (const [, id] of s.matchAll(/href="#([^"]+)"/g)) assert.ok(s.includes(`id="${id}"`), `${f}: missing #${id}, ${when}`);
  }
};

// ---------- rules ----------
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

// ---------- floors ----------
const long = 'a-very-long-github-username-of-39-chars';
renderBillo(cat.info(fresh(), T0)); clean('brand new cat');
for (const [when, over] of [
  ['2026-10-20T10:00:00Z', { fullness: 5 }], ['2026-12-31T10:00:00Z', { happiness: 5 }], ['2026-08-14T10:00:00Z', { fullness: 95, happiness: 95 }],
  ['2026-05-27T22:00:00Z', {}], ['2026-12-20T10:00:00Z', { weather: { code: 95, temp: 9.6, at: '2026-12-20T09:00:00Z' } }],
]) {
  const now = new Date(when), s = fresh({ updated: when, party: new Date(+now + 9e6).toISOString(), ...over });
  for (const [i, a] of Object.keys(cat.ALL).entries()) cat.apply(s, a, i ? `user-${i}` : long, now);
  s.lastInteraction = null;
  renderBillo(cat.info(s, now)); cat.writeSticker(s, long); clean(when);
}
renderStats({ langs: [{ name: 'Jupyter Notebook', pct: 100 }], repos: 1, stars: 0, commits: 12345, prs: 0, issues: 0, followers: 0, contributions: 0, current: 0, longest: 0, years: 0 });
renderActivity([]); clean('almost nothing on GitHub');
renderActivity([{ date: '2026-01-02', did: 'Opened issue #12345 in', what: `${long}/a-repo-with-an-extremely-long-name-that-never-ends` }]);
for (const f of ['./roof', './shops', './wins', './cat-flat']) require(f)();
for (let d = 0; d < 23; d++) require('./street')(new Date(Date.UTC(2026, 0, 1 + d)));
clean('static floors and every quote');
// Two floors with one name overwrite each other's pictures without a word.
const names = fs.readdirSync(__dirname).filter(f => f.endsWith('.js')).flatMap(f => [...fs.readFileSync(path.join(__dirname, f), 'utf8').matchAll(/\bfloor\('([\w-]+)'/g)].map(m => m[1]));
assert.ok(names.length > 5, 'found the floor names'); assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], 'two floors share a name');
const stacked = fs.readFileSync(path.join(__dirname, 'readme.js'), 'utf8').match(/const FLOORS = \[([\s\S]*?)\n\];/)[1].match(/(?<=\[')[\w-]+/g);
assert.deepEqual(stacked.filter((n, i) => stacked.indexOf(n) !== i), [], 'a floor is in the README twice');
for (const f of fs.readdirSync(dir)) {
  const [, name, still] = f.match(/^(.+?)(?:-day)?(?:-phone)?(-still)?\.svg$/) || [];
  if (name) for (const v of ['', '-day', '-phone', '-day-phone']) assert.ok(fs.existsSync(path.join(dir, `${name}${v}${still || ''}.svg`)), `${name}${v}${still || ''}.svg was never drawn, but ${f} was`);
}

fs.rmSync(dir, { recursive: true });
console.log('all good: rules, floors, stickers');
