// Fetch fresh GitHub data into profile/data.json. Node 22+, no dependencies.
// Uses GITHUB_TOKEN when available (GitHub Actions provides one); falls back
// to unauthenticated REST for public data, and keeps existing data on failure.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(join(root, 'profile/config.json'), 'utf8'));
const dataPath = join(root, 'profile/data.json');
const existing = JSON.parse(readFileSync(dataPath, 'utf8'));
const username = config.username;
const token = process.env.GITHUB_TOKEN || '';

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': `${username}-profile-cards`,
  ...(token ? { Authorization: `Bearer ${token}` } : {})
};

async function rest(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`REST ${path} -> ${res.status}`);
  return res.json();
}

async function graphql(query, variables) {
  if (!token) throw new Error('GraphQL needs GITHUB_TOKEN');
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables })
  });
  if (!res.ok) throw new Error(`GraphQL -> ${res.status}`);
  const json = await res.json();
  if (json.errors?.length) throw new Error(`GraphQL: ${json.errors[0].message}`);
  return json.data;
}

function longestStreak(days) {
  let best = 0, bestStart = 0, run = 0, runStart = 0;
  days.forEach((day, i) => {
    if (day.count > 0) { if (run === 0) runStart = i; run++; if (run > best) { best = run; bestStart = runStart; } }
    else run = 0;
  });
  let current = 0;
  for (let i = days.length - 1; i >= 0 && days[i].count > 0; i--) current++;
  return { best, bestStart, current };
}

async function main() {
  const data = structuredClone(existing);
  const user = await rest(`/users/${username}`);
  const repos = await rest(`/users/${username}/repos?per_page=100&type=owner`);
  const own = repos.filter(r => !r.fork);

  data.stats = {
    publicRepos: user.public_repos,
    followers: user.followers,
    following: user.following,
    stars: own.reduce((sum, r) => sum + (r.stargazers_count || 0), 0),
    issuesAuthored: existing.stats.issuesAuthored ?? 0
  };

  // Language bytes across own repos (top 30 by size to stay polite).
  const bytes = {};
  for (const repo of [...own].sort((a, b) => b.size - a.size).slice(0, 30)) {
    try {
      const langs = await rest(`/repos/${username}/${repo.name}/languages`);
      for (const [name, n] of Object.entries(langs)) bytes[name] = (bytes[name] || 0) + n;
    } catch { /* skip repo */ }
  }
  const totalBytes = Object.values(bytes).reduce((a, b) => a + b, 0);
  if (totalBytes > 0) {
    const top = Object.entries(bytes).sort((a, b) => b[1] - a[1]).slice(0, 5);
    let assigned = 0;
    data.languages = top.map(([name, n], i) => {
      const percent = i === top.length - 1 ? 100 - assigned : Math.round((n / totalBytes) * 100);
      assigned += percent;
      return { name, percent: Math.max(0, percent) };
    }).filter(l => l.percent > 0);
  }

  // Issues authored + contributions via GraphQL (needs token; Actions has one).
  try {
    const gql = await graphql(`
      query($login: String!) {
        user(login: $login) {
          issues { totalCount }
          contributionsCollection {
            contributionCalendar {
              totalContributions
              weeks { contributionDays { date contributionCount contributionLevel } }
            }
          }
        }
      }`, { login: username });
    const levelMap = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
    const calendar = gql.user.contributionsCollection.contributionCalendar;
    const weeks = calendar.weeks.map(w => ({
      days: w.contributionDays.map(dy => ({ date: dy.date, count: dy.contributionCount, level: levelMap[dy.contributionLevel] ?? 0 }))
    }));
    const flat = weeks.flatMap(w => w.days);
    const streak = longestStreak(flat);
    data.stats.issuesAuthored = gql.user.issues.totalCount;
    data.contributions = {
      sample: false,
      total: calendar.totalContributions,
      longestStreak: streak.best,
      longestStreakStartIndex: streak.bestStart,
      currentStreak: streak.current,
      weeks
    };
  } catch (err) {
    console.warn(`Contributions fetch skipped, keeping existing data: ${err.message}`);
  }

  data.updatedAt = new Date().toISOString().slice(0, 10);
  data.source = 'Refreshed by profile/fetch.mjs via GitHub API';
  writeFileSync(dataPath, JSON.stringify(data, null, 2) + '\n');
  console.log(`Wrote profile/data.json for ${username}`);
}

main().catch(err => {
  console.warn(`Fetch failed, keeping existing profile/data.json: ${err.message}`);
  process.exit(0); // graceful fallback: render with existing data
});
