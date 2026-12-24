// Scheduled refresh: redraws every floor of the building with today's quote, fresh GitHub numbers, Karachi's weather
// and Ali's latest commits (which feed Billo), plus the bot's reaction GIFs, then points the README at the new files.
// Locally without a token it renders everything except the GitHub data (DEMO=1 fills in sample numbers).
const fs = require('fs');
const path = require('path');
const { ASSETS } = require('./building');
const { fetchStats, fetchActivity } = require('./stats');
const { renderStats, renderActivity } = require('./lobby');
const cat = require('./cat-core');
const { REACTIONS, render: renderReaction } = require('./reactions');

// Karachi right now, from Open-Meteo (no key needed). Rain there means rain in her scene.
async function fetchWeather(now) {
  try {
    const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=24.86&longitude=67.01&current=temperature_2m,weather_code,is_day&timezone=Asia%2FKarachi');
    const { current: c } = await res.json();
    return { code: c.weather_code, temp: c.temperature_2m, isDay: !!c.is_day, at: now.toISOString() };
  } catch (e) {
    console.log('weather unavailable:', e.message);
    return null;
  }
}

const LOGIN = process.env.LOGIN || 'Zidarc';
const TOKEN = process.env.GITHUB_TOKEN;
const DEMO = {
  langs: [['TypeScript', 38.2], ['C++', 21.5], ['C', 16.9], ['JavaScript', 12.4], ['Python', 6.1], ['CSS', 4.9]].map(([name, pct]) => ({ name, pct })),
  repos: 24, stars: 37, commits: 612, prs: 18, issues: 9, followers: 42, contributions: 701, current: 6, longest: 23, years: 2,
};
const DEMO_ACTIVITY = [
  ['2026-10-24', 'Pushed 4 commits to', 'Zidarc/Cyber-Loop'], ['2026-10-23', 'Merged PR #12 in', 'Zidarc/Ishara'], ['2026-10-21', 'Starred', 'raysan5/raylib'],
  ['2026-10-20', 'Started', 'Zidarc/Portfolio'], ['2026-10-18', 'Released v1.2.0 of', 'Zidarc/Cyber-Loop'], ['2026-10-15', 'Forked', 'Platane/snk'],
].map(([date, did, what]) => ({ date, did, what }));

(async () => {
  const now = new Date();
  for (const floor of ['./roof', './shops', './wins', './cat-flat']) require(floor)();
  require('./street')(now);

  const st = cat.load();
  cat.decay(st, now);
  st.weather = (await fetchWeather(now)) || st.weather;

  if (TOKEN) {
    const stats = await fetchStats(LOGIN, TOKEN);
    cat.feedFromCode(st, stats.calendar, now);
    renderStats(stats);
    renderActivity(await fetchActivity(LOGIN, TOKEN));
  } else if (process.env.DEMO) {
    renderStats(DEMO);
    renderActivity(DEMO_ACTIVITY);
  } else {
    console.log('No GITHUB_TOKEN: skipped stats and activity.');
  }
  cat.writeAll(st, now);
  fs.mkdirSync(path.join(ASSETS, 'reactions'), { recursive: true });
  for (const name of REACTIONS) fs.writeFileSync(path.join(ASSETS, 'reactions', `${name}.gif`), renderReaction(name));
  require('./readme')();
  console.log('profile rebuilt');
})().catch(e => { console.error(e); process.exit(1); });
