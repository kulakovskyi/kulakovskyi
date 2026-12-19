import { writeFileSync } from 'node:fs';

const LOGIN = process.env.PROFILE_LOGIN ?? 'kulakovskyi';
const TOKEN = process.env.GITHUB_TOKEN;
if (!TOKEN) throw new Error('GITHUB_TOKEN is required');

const QUERY = `query($login: String!) {
  user(login: $login) {
    createdAt
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, first: 100) {
      totalCount
      nodes {
        stargazerCount
        forkCount
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } }
      }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      restrictedContributionsCount
      contributionCalendar { totalContributions weeks { contributionDays { contributionCount date } } }
    }
  }
}`;

const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-stats' },
  body: JSON.stringify({ query: QUERY, variables: { login: LOGIN } }),
});
const json = await response.json();
if (!response.ok || json.errors) throw new Error(JSON.stringify(json.errors ?? json));
const user = json.data.user;
const repos = user.repositories.nodes;
const collection = user.contributionsCollection;
const days = collection.contributionCalendar.weeks.flatMap((week) => week.contributionDays);

let streak = 0;
let longest = 0;
let run = 0;
for (const day of days) {
  run = day.contributionCount > 0 ? run + 1 : 0;
  longest = Math.max(longest, run);
}
for (let i = days.length - 1; i >= 0; i--) {
  if (days[i].contributionCount > 0) streak++;
  else if (i !== days.length - 1) break;
}
const busiest = days.reduce((best, day) => (day.contributionCount > best.contributionCount ? day : best), days[0]);

const languages = new Map();
for (const repo of repos) {
  for (const edge of repo.languages.edges) {
    const entry = languages.get(edge.node.name) ?? { size: 0, color: edge.node.color ?? '#8b949e' };
    entry.size += edge.size;
    languages.set(edge.node.name, entry);
  }
}
const totalSize = [...languages.values()].reduce((sum, entry) => sum + entry.size, 0) || 1;
const top = [...languages.entries()]
  .sort((a, b) => b[1].size - a[1].size)
  .filter(([, entry]) => entry.size / totalSize >= 0.005)
  .slice(0, 6)
  .map(([name, entry]) => ({ name, color: entry.color, share: entry.size / totalSize }));

const numbers = [
  { label: 'Contributions in a year', value: collection.contributionCalendar.totalContributions },
  { label: 'Commits', value: collection.totalCommitContributions + collection.restrictedContributionsCount },
  { label: 'Pull requests', value: collection.totalPullRequestContributions },
  { label: 'Current streak', value: streak, unit: streak === 1 ? 'day' : 'days' },
  { label: 'Longest streak', value: longest, unit: longest === 1 ? 'day' : 'days' },
  { label: 'Stars', value: repos.reduce((sum, repo) => sum + repo.stargazerCount, 0) },
];

const THEMES = {
  dark: { bg: '#0d1117', card: '#151a23', edge: '#262d3a', ink: '#e6edf3', soft: '#8b949e', accent: '#ff2a2a', track: '#222a36' },
  light: { bg: '#ffffff', card: '#f6f8fa', edge: '#d8dee4', ink: '#1f2328', soft: '#59636e', accent: '#e81818', track: '#e6eaef' },
};
const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const format = (value) => value.toLocaleString('en-US');

function card(name) {
  const t = THEMES[name];
  const W = 840;
  const H = 300;
  const cells = numbers
    .map((item, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = 28 + col * 150;
      const y = 92 + row * 92;
      return `<g class="rise" style="animation-delay:${(0.15 + i * 0.08).toFixed(2)}s" transform="translate(${x} ${y})">
  <text class="value">${format(item.value)}${item.unit ? `<tspan class="unit"> ${item.unit}</tspan>` : ''}</text>
  <text y="24" class="label">${escape(item.label)}</text>
</g>`;
    })
    .join('\n');
  const barX = 500;
  const barW = 300;
  const bars = top
    .map((lang, i) => {
      const y = 96 + i * 30;
      const width = Math.max(4, lang.share * barW * 1.0);
      return `<g transform="translate(${barX} ${y})">
  <circle cx="5" cy="-4" r="5" fill="${lang.color}"/>
  <text x="16" y="0" class="lang">${escape(lang.name)}</text>
  <text x="${barW}" y="0" text-anchor="end" class="pct">${(lang.share * 100).toFixed(1)}%</text>
  <rect x="0" y="8" width="${barW}" height="6" rx="3" fill="${t.track}"/>
  <rect x="0" y="8" width="${width.toFixed(1)}" height="6" rx="3" fill="${lang.color}" class="grow" style="animation-delay:${(0.3 + i * 0.1).toFixed(2)}s"/>
</g>`;
    })
    .join('\n');
  const updated = new Date().toISOString().slice(0, 10);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="GitHub stats of ${LOGIN}: ${numbers.map((n) => `${n.label} ${n.value}`).join(', ')}">
<style>
  .title { font: 700 13px/1 ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: .28em; fill: ${t.accent} }
  .value { font: 700 30px/1 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; fill: ${t.ink} }
  .unit { font-size: 14px; font-weight: 600; fill: ${t.soft} }
  .label, .pct, .foot { font: 500 12.5px/1 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; fill: ${t.soft} }
  .lang { font: 600 13px/1 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; fill: ${t.ink} }
  .foot { font-size: 11px }
  .rise { animation: rise .7s both cubic-bezier(.2,.8,.2,1) }
  .grow { transform-box: fill-box; transform-origin: left; animation: grow 1.1s both cubic-bezier(.2,.8,.2,1) }
  .pulse { animation: pulse 2s ease-in-out infinite }
  @keyframes rise { from { opacity: 0; transform: translateY(10px) } }
  @keyframes grow { from { transform: scaleX(0) } }
  @keyframes pulse { 50% { opacity: .3 } }
</style>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.card}" stroke="${t.edge}"/>
<circle cx="34" cy="44" r="5" fill="${t.accent}" class="pulse"/>
<text x="48" y="49" class="title">LIVE STATS</text>
<text x="${barX}" y="49" class="title">LANGUAGES</text>
${cells}
${bars}
<text x="28" y="${H - 22}" class="foot">Busiest day: ${busiest.date} · ${busiest.contributionCount} contributions · updated ${updated} by GitHub Actions</text>
</svg>
`;
}

for (const name of Object.keys(THEMES)) writeFileSync(new URL(`../assets/stats-${name}.svg`, import.meta.url), card(name));
console.log(JSON.stringify(numbers.map((n) => `${n.label}: ${n.value}`)));
