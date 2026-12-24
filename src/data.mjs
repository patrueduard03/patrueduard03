// Reads public GitHub data only. Every function throws when an answer is missing or looks wrong,
// so a bad answer can never replace a good panel.
export function client(user, { fetch = globalThis.fetch, token = '' } = {}) {
  const get = async url => {
    const headers = { 'user-agent': 'profile-panels', accept: url.startsWith('https://api.') ? 'application/vnd.github+json' : 'text/html' };
    // The token only raises the API rate limit. It never goes to any other host.
    if (token && url.startsWith('https://api.github.com/')) headers.authorization = `Bearer ${token}`;
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`${res.status} from ${url}`);
    return res;
  };
  const json = async path => (await get(`https://api.github.com${path}`)).json();
  const once = f => { let p; return () => p ??= f() };

  const account = once(async () => {
    const u = await json(`/users/${user}`);
    if (!/^\d{4}-\d\d-\d\dT/.test(u.created_at ?? '')) throw new Error('Account has no creation date');
    return { since: u.created_at.slice(0, 10) };
  });

  // The calendar visitors see, fetched without any sign-in. Private work appears here only as
  // anonymous daily counts, and only if the owner turned that on in the GitHub profile settings.
  const calendar = once(async () => parseCalendar(await (await get(`https://github.com/users/${user}/contributions`)).text()));

  // Own, public, not forked.
  const repos = once(async () => {
    const all = [];
    for (let page = 1; ; page++) {
      const part = await json(`/users/${user}/repos?type=owner&per_page=100&page=${page}`);
      if (!Array.isArray(part)) throw new Error('Repository list is not a list');
      all.push(...part);
      if (part.length < 100) break;
    }
    const own = all.filter(r => r.private === false && r.fork === false);
    if (!own.length) throw new Error('No public repositories in the answer');
    return own;
  });

  const languages = once(async () => {
    const sum = {};
    for (const r of await repos()) for (const [k, v] of Object.entries(await json(`/repos/${r.full_name}/languages`))) sum[k] = (sum[k] ?? 0) + v;
    const list = Object.entries(sum).map(([name, bytes]) => ({ name, bytes })).sort((a, b) => b.bytes - a.bytes);
    if (!list.length) throw new Error('No languages in the answer');
    return list;
  });

  // GitHub sometimes answers a search before it has finished counting, and says so.
  const search = async (kind, q, more = '') => {
    const d = await json(`/search/${kind}?q=${encodeURIComponent(q)}${more}`);
    if (d.incomplete_results !== false || !Number.isInteger(d.total_count) || !Array.isArray(d.items)) throw new Error(`The search for ${kind} was incomplete`);
    return d;
  };

  const commits = once(async () => (await search('commits', `author:${user} is:public`, '&per_page=1')).total_count);

  const pulls = once(async () => {
    const d = await search('issues', `author:${user} type:pr is:public`, '&sort=created&order=desc&per_page=100');
    const items = d.items.map(i => ({ title: i.title, repo: i.repository_url.split('/').pop(), date: i.created_at.slice(0, 10), state: i.pull_request?.merged_at ? 'merged' : i.state }));
    return { total: d.total_count, items };
  });

  return { account, calendar, repos, languages, commits, pulls };
}

export function parseCalendar(html) {
  const cells = [...html.matchAll(/<td\b[^>]*\bdata-date="(\d{4}-\d\d-\d\d)"[^>]*>/g)].map(m => ({
    date: m[1], id: /\bid="([^"]+)"/.exec(m[0])?.[1], level: +(/\bdata-level="([0-4])"/.exec(m[0])?.[1] ?? NaN),
  }));
  const tips = new Map([...html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*([^<]*)</g)].map(m => [m[1], m[2]]));
  const days = cells.map(c => {
    const m = /^(No|[\d,]+) contributions?\b/.exec(tips.get(c.id) ?? '');
    if (!m || Number.isNaN(c.level)) throw new Error(`Calendar day ${c.date} is not readable`);
    return { date: c.date, level: c.level, count: m[1] === 'No' ? 0 : +m[1].replaceAll(',', '') };
  }).sort((a, b) => a.date < b.date ? -1 : 1);
  if (days.length < 360 || days.length > 372) throw new Error(`Calendar has ${days.length} days`);
  const total = days.reduce((a, d) => a + d.count, 0);
  const said = +(/([\d,]+)\s+contributions?\s+in the last year/.exec(html)?.[1].replaceAll(',', '') ?? NaN);
  if (said !== total) throw new Error(`Calendar says ${said} but its days add up to ${total}`);
  // Weeks start on Sunday, as on GitHub.
  const weeks = [];
  for (const d of days) { const w = new Date(d.date + 'T00:00:00Z').getUTCDay(); if (w === 0 || !weeks.length) weeks.push([]); weeks.at(-1).push({ ...d, weekday: w }) }
  return { days, weeks, total, perWeek: weeks.map(w => w.reduce((a, d) => a + d.count, 0)) };
}
