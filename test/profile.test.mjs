import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { build } from '../src/build.mjs';
import { CASES } from '../src/cards.mjs';
import { client, parseCalendar } from '../src/data.mjs';
import { TOOLS, calendar, languages, pulls } from '../src/panels.mjs';
import { G } from '../src/style.mjs';

const page = (counts, said) => {
  const start = Date.UTC(2025, 11, 21); let html = `<h2>\n ${said ?? counts.reduce((a, b) => a + b, 0).toLocaleString('en-US')}\n contributions\n in the last year</h2>`;
  counts.forEach((c, i) => { const d = new Date(start + i * 864e5).toISOString().slice(0, 10); html += `<td data-date="${d}" id="d-${i}" data-level="${c ? 2 : 0}"></td><tool-tip id="t${i}" for="d-${i}" class="x">${c ? c.toLocaleString('en-US') : 'No'} contribution${c === 1 ? '' : 's'} on day.</tool-tip>` });
  return html;
};
const year = Array(369).fill(0); year[3] = 1; year[10] = 1200;

const repo = (name, more = {}) => ({ name, full_name: `me/${name}`, private: false, fork: false, size: 1, language: 'Python', pushed_at: '2026-01-02T00:00:00Z', ...more });
const world = (over = {}) => ({
  '/users/me/repos': [...CASES.map(c => repo(c.repo)), repo('hidden-thing', { private: true }), repo('someone-elses', { fork: true })],
  '/languages': { Python: 900, 'C++': 100 },
  '/search/commits': { total_count: 7, incomplete_results: false, items: [{}] },
  '/search/issues': { total_count: 1, incomplete_results: false, items: [{ title: 'Add <script> & more', state: 'closed', created_at: '2026-01-01T00:00:00Z', repository_url: 'x/y/z', pull_request: { merged_at: '2026-01-02' } }] },
  '/contributions': page(year), '/users/me': { created_at: '2021-10-19T00:00:00Z' }, ...over,
});
const fake = (w, seen = []) => async (url, o) => {
  seen.push({ url, headers: o.headers });
  const k = Object.keys(w).find(k => new URL(url).pathname.includes(k)), v = w[k];
  return v instanceof Function ? v() : new Response(typeof v === 'string' ? v : JSON.stringify(v));
};
// An error answer with a believable body: only the status gives it away.
const down = body => () => new Response(body, { status: 503 });
const quiet = async f => { const { log, error } = console; console.log = console.error = () => {}; try { return await f() } finally { Object.assign(console, { log, error }) } };
const run = (w, dir, seen) => quiet(() => build(client('me', { fetch: fake(w, seen), token: 'tok' }), dir));

test('the calendar adds up, by day and by week', () => {
  const c = parseCalendar(page(year));
  assert.equal(c.total, 1201); assert.equal(c.weeks.length, 53);
  assert.deepEqual(c.perWeek.slice(0, 3), [1, 1200, 0]);
});
test('the year panel adds up every month and names the busiest one', () => {
  const y = Array(369).fill(0); y[3] = 5; y[9] = 4; y[20] = 30; y[40] = 8; // 24 and 30 December, 10 and 30 January
  for (const phone of [false, true]) {
    const s = calendar(parseCalendar(page(y)), phone);
    assert.match(s, /47 contributions in the 12 months up to 2026-12-24, on 4 of 369 days\. Busiest month: Jan with 38\. Best day: 30 on 2026-01-10\./);
    const bars = [...s.matchAll(/class="ba"[^>]* height="([\d.]+)"/g)].map(m => +m[1]);
    assert.equal(bars.length, 13); assert.ok(Math.abs(bars[0] / bars[1] - 9 / 38) < .01); assert.ok(bars.slice(2).every(h => h === 2));
  }
});
test('a calendar that contradicts itself or is cut off is refused', () => {
  assert.throws(() => parseCalendar(page(year, '5')), /add up/);
  assert.throws(() => parseCalendar(page(year.slice(0, 100))), /100 days/);
  assert.throws(() => parseCalendar('<html>Sign in</html>'), /0 days/);
});
test('private repositories and forks never reach a panel', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'p-')), seen = [];
  assert.deepEqual(await run(world(), dir, seen), []);
  assert.ok(!seen.some(s => /hidden-thing|someone-elses/.test(s.url)));
  for (const f of await readdir(dir)) assert.doesNotMatch(await readFile(join(dir, f), 'utf8'), /hidden-thing|someone-elses/);
  for (const s of seen.filter(s => s.url.includes('/search/'))) assert.match(decodeURIComponent(s.url), /is:public/);
});
test('the token goes to the API host only', async () => {
  const seen = []; await run(world(), await mkdtemp(join(tmpdir(), 'p-')), seen);
  assert.ok(seen.some(s => s.headers.authorization));
  for (const s of seen) assert.equal(Boolean(s.headers.authorization), s.url.startsWith('https://api.github.com/'));
});
for (const [name, broken, file, other] of [
  ['calendar', { '/contributions': down(page(year)) }, 'calendar.svg', 'pulls.svg'],
  ['pulls', { '/search/issues': { total_count: 0, incomplete_results: true, items: [] } }, 'pulls.svg', 'languages.svg'],
  ['languages', { '/languages': down('{"Python":5}') }, 'languages.svg', 'pulls.svg'],
]) test(`when ${name} fails, its last good file stays and the others still update`, async () => {
  const dir = await mkdtemp(join(tmpdir(), 'p-'));
  await writeFile(join(dir, file), 'last good'); await writeFile(join(dir, other), 'old');
  assert.ok((await run(world(broken), dir)).includes(name));
  assert.equal(await readFile(join(dir, file), 'utf8'), 'last good');
  assert.notEqual(await readFile(join(dir, other), 'utf8'), 'old');
});
test('the same data gives the same files', async () => {
  const [a, b] = [await mkdtemp(join(tmpdir(), 'p-')), await mkdtemp(join(tmpdir(), 'p-'))]; await run(world(), a); await run(world(), b);
  for (const f of await readdir(a)) assert.equal(await readFile(join(a, f), 'utf8'), await readFile(join(b, f), 'utf8'), f);
});
test('public and private languages add up, and Other stays last', () => {
  const s = languages([{ name: 'Python', bytes: 120 }, { name: 'C#', bytes: 50 }], { counted: '2026-01-01', bytes: { 'C#': 250, TypeScript: 80, Other: 500 } });
  assert.match(s, /repositories: C# 30%, Python 12%, TypeScript 8%, Other 50%\./); assert.match(s, /href="#gha"/);
  assert.throws(() => languages([{ name: 'Python', bytes: 1 }], { counted: 'x', bytes: { Go: '5' } }), /not a number/);
});
test('the private part holds a date and totals per language, nothing else', async () => {
  const p = JSON.parse(await readFile(new URL('../src/private-languages.json', import.meta.url), 'utf8'));
  assert.deepEqual(Object.keys(p), ['counted', 'bytes']); assert.match(p.counted, /^\d{4}-\d\d-\d\d$/);
  assert.ok(Object.keys(p.bytes).length <= 8); for (const [k, v] of Object.entries(p.bytes)) { assert.match(k, /^[A-Z][A-Za-z#+ ]{0,17}$/); assert.ok(Number.isInteger(v)) }
});
test('titles from outside cannot add markup', () => {
  const s = pulls({ total: 1, items: [{ title: '</svg><script>x</script> é😀', repo: 'r', date: '2026-01-01', state: 'open' }] }, 7);
  assert.doesNotMatch(s, /<script/); assert.equal(s.match(/<\/svg>/g).length, 1);
});
test('a year without any activity still draws', async () => {
  assert.deepEqual(await run(world({ '/contributions': page(Array(369).fill(0)) }), await mkdtemp(join(tmpdir(), 'p-'))), []);
});
test('the README shows only files that exist, each with alt text', async () => {
  const md = await readFile(new URL('../README.md', import.meta.url), 'utf8'), files = new Set(await readdir(new URL('../assets', import.meta.url)));
  for (const [, f] of md.matchAll(/(?:src|srcset)="assets\/([^"]+)"/g)) assert.ok(files.has(f), f);
  for (const [img] of md.matchAll(/<img [^>]+>/g)) assert.match(img, /alt="[^"]{4,}"/);
});
test('the README names the same tools as the picture', async () => {
  const md = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  assert.ok(md.includes(`src="assets/tools.svg" width="100%" alt="${TOOLS.join(', ')}"`));
});
test('U stands on a wide flat foot and V on a point', () => {
  const foot = d => { const xs = []; let x = 0, y = 0; for (const [, c, a] of d.matchAll(/([MLHV])([-\d. ]*)/g)) { const n = a.trim().split(/ +/).map(Number); if (c === 'H') x = n[0]; else if (c === 'V') y = n[0]; else [x, y] = n; if (y === 100) xs.push(x) } return Math.max(...xs) - Math.min(...xs) };
  assert.ok(foot(G.U) >= 36, `U foot is ${foot(G.U)} of 62`); assert.equal(foot(G.V), 0);
});
