// Numbers and recent public events from the GitHub API, for the meter room and the noticeboard (lobby.js).
async function api(token, url, body) {
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `bearer ${token}`, 'User-Agent': 'zidarc-profile', 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${url} → ${res.status} ${await res.text()}`);
  return res.json();
}

const QUERY = `query($login:String!){user(login:$login){
  createdAt followers{totalCount} pullRequests{totalCount} issues{totalCount}
  repositories(ownerAffiliations:OWNER,isFork:false,first:100,orderBy:{field:PUSHED_AT,direction:DESC}){
    totalCount nodes{stargazerCount languages(first:8,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}
  contributionsCollection{totalCommitContributions restrictedContributionsCount
    contributionCalendar{totalContributions weeks{contributionDays{contributionCount date}}}}}}`;

async function fetchStats(login, token) {
  const { data, errors } = await api(token, 'https://api.github.com/graphql', { query: QUERY, variables: { login } });
  if (errors) throw new Error(JSON.stringify(errors));
  const u = data.user;
  const sizes = {};
  for (const r of u.repositories.nodes) for (const e of r.languages.edges) sizes[e.node.name] = (sizes[e.node.name] || 0) + e.size;
  const total = Object.values(sizes).reduce((a, b) => a + b, 0) || 1;
  const langs = Object.entries(sizes).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, s]) => ({ name, pct: (s / total) * 100 }));

  const cc = u.contributionsCollection;
  const cal = cc.contributionCalendar.weeks.flatMap(w => w.contributionDays);
  const days = cal.map(d => d.contributionCount);
  // Today may not have contributions yet; don't let that break the streak.
  const forStreak = days[days.length - 1] === 0 ? days.slice(0, -1) : days;
  let current = 0;
  for (let i = forStreak.length - 1; i >= 0 && forStreak[i] > 0; i--) current++;
  let longest = 0, run = 0;
  for (const d of days) { run = d > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  const age = (Date.now() - new Date(u.createdAt)) / 86400000;

  return {
    langs,
    repos: u.repositories.totalCount,
    stars: u.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0),
    commits: cc.totalCommitContributions + cc.restrictedContributionsCount,
    prs: u.pullRequests.totalCount,
    issues: u.issues.totalCount,
    followers: u.followers.totalCount,
    contributions: cc.contributionCalendar.totalContributions,
    current, longest,
    years: Math.floor(age / 365.25),
    calendar: cal.slice(-14).map(d => ({ date: d.date, count: d.contributionCount })),
  };
}

// ---------- activity feed ----------
// Each event becomes { date, did, what }, one note on the board.
function describe(e, login) {
  const p = e.payload, repo = e.repo.name;
  const own = repo.toLowerCase() === `${login}/${login}`.toLowerCase();
  switch (e.type) {
    case 'PushEvent': {
      const n = p.size ?? p.commits?.length ?? p.distinct_size;
      return own ? null : [n ? `Pushed ${n} commit${n > 1 ? 's' : ''} to` : 'Pushed to', repo];
    }
    case 'PullRequestEvent': {
      const verb = p.action === 'closed' ? (p.pull_request?.merged ? 'Merged' : 'Closed') : p.action === 'opened' ? 'Opened' : null;
      return verb && [`${verb} PR #${p.number} in`, repo];
    }
    case 'IssuesEvent': return own || p.action !== 'opened' ? null : [`Opened issue #${p.issue.number} in`, repo];
    case 'CreateEvent': return p.ref_type === 'repository' ? ['Started', repo] : null;
    case 'WatchEvent': return ['Starred', repo];
    case 'ForkEvent': return ['Forked', repo];
    case 'ReleaseEvent': return [`Released ${p.release.tag_name} of`, repo];
    case 'PublicEvent': return ['Open-sourced', repo];
    default: return null;
  }
}

async function fetchActivity(login, token) {
  const events = await api(token, `https://api.github.com/users/${login}/events/public?per_page=60`);
  const items = [];
  for (const e of events) {
    const d = describe(e, login);
    if (d && !items.some(i => i.did === d[0] && i.what === d[1])) items.push({ date: e.created_at.slice(0, 10), did: d[0], what: d[1] });
    if (items.length === 6) break;
  }
  return items;
}

module.exports = { fetchStats, fetchActivity };
