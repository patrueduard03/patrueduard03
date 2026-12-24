// Writes every panel into assets/. A panel that fails keeps its last good file, and the run ends with an error.
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { client } from './data.mjs';
import { hero, heroPhone } from './hero.mjs';
import { CASES, card } from './cards.mjs';
import { calendar, languages, pulls, tools } from './panels.mjs';
import { heading } from './style.mjs';

const HEADINGS = { 'my-year': 'My year', 'case-files': 'Case files', 'night-log': 'Night log', tools: 'Tools' };

export async function build(gh, dir) {
  await mkdir(dir, { recursive: true });
  // Draw everything of a group first, then write, so a group is never half new.
  const groups = {
    hero: async () => { const [c, a] = [await gh.calendar(), await gh.account()]; return { 'hero.svg': hero(c.perWeek, a.since), 'hero-phone.svg': heroPhone(c.perWeek, a.since) } },
    calendar: async () => { const c = await gh.calendar(); return { 'calendar.svg': calendar(c, false), 'calendar-phone.svg': calendar(c, true) } },
    pulls: async () => ({ 'pulls.svg': pulls(await gh.pulls(), await gh.commits()) }),
    languages: async () => ({ 'languages.svg': languages(await gh.languages(), JSON.parse(await readFile(new URL('private-languages.json', import.meta.url), 'utf8'))) }),
    cases: async () => {
      const repos = await gh.repos();
      return Object.fromEntries(CASES.map((c, i) => {
        const r = repos.find(r => r.name === c.repo);
        if (!r) throw new Error(`${c.repo} is not public any more: remove its card`);
        return [`${c.file}.svg`, card(c, i, r)];
      }));
    },
    fixed: async () => ({
      'tools.svg': tools(false), 'tools-phone.svg': tools(true),
      ...Object.fromEntries(Object.entries(HEADINGS).flatMap(([f, t]) => [[`h-${f}-dark.svg`, heading(t, false)], [`h-${f}-light.svg`, heading(t, true)]])),
    }),
  };
  const failed = [];
  for (const [name, draw] of Object.entries(groups)) {
    try {
      const files = await draw();
      for (const [f, text] of Object.entries(files)) {
        const to = join(dir, f);
        if (await readFile(to, 'utf8').catch(() => null) === text) continue;
        await writeFile(`${to}.tmp`, text); await rename(`${to}.tmp`, to);
      }
      console.log(`ok      ${name}`);
    } catch (e) { failed.push(name); console.error(`FAILED  ${name}: ${e.message} (the last good files stay)`) }
  }
  return failed;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const user = process.env.PROFILE_USER || 'patrueduard03';
  const failed = await build(client(user, { token: process.env.GITHUB_TOKEN }), resolve(import.meta.dirname, '../assets'));
  if (failed.length) process.exitCode = 1;
}
