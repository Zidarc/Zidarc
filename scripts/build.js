// Scheduled refresh: redraws the whole page with today's quote, fresh GitHub numbers, Karachi's weather and Ali's
// latest commits (which feed Billo), plus the bot's reaction GIFs, then points the README at the new files.
// Locally without a token it renders everything except the GitHub data (DEMO=1 fills in sample numbers).
const fs = require('fs');
const path = require('path');
const { ASSETS } = require('./paper');
const { fetchStats, fetchActivity } = require('./stats');
const page = require('./page');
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
const DEMO = [{ langs: [{ name: 'TypeScript', pct: 38 }], commits: 612 }, [{ date: '2026-10-24', did: 'Pushed 4 commits to', what: 'Zidarc/Cyber-Loop' }]];

(async () => {
  const now = new Date();
  page.top(); page.made(); page.wins();

  const st = cat.load();
  cat.decay(st, now);
  st.weather = (await fetchWeather(now)) || st.weather;

  if (TOKEN) {
    const stats = await fetchStats(LOGIN, TOKEN);
    cat.feedFromCode(st, stats.calendar, now);
    page.end(stats, await fetchActivity(LOGIN, TOKEN), now);
  } else if (process.env.DEMO) {
    page.end(...DEMO, now);
  } else {
    console.log('No GITHUB_TOKEN: skipped stats and activity.');
  }
  cat.writeAll(st, now);
  fs.mkdirSync(path.join(ASSETS, 'reactions'), { recursive: true });
  for (const name of REACTIONS) fs.writeFileSync(path.join(ASSETS, 'reactions', `${name}.gif`), renderReaction(name));
  require('./readme')();
  console.log('profile rebuilt');
})().catch(e => { console.error(e); process.exit(1); });
