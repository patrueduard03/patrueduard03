# How this page draws itself

The page is `README.md`. It shows only pictures from `assets/`. A small script draws those pictures. There are no outside card services and no packages to install.

## How it updates

- Every day at 04:23 UTC, GitHub runs [`update.yml`](../.github/workflows/update.yml). It tests the script, reads public data, draws the pictures and saves the ones that changed.
- To update now: **Actions → Update panels → Run workflow**.
- If GitHub gives a missing or strange answer, that picture stays as it was. The others still update, and the run is marked as failed so you notice.
- GitHub can pause daily runs after 60 days without repository activity ([docs](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), verified: 2026-12-24). The daily date change normally prevents that. If it pauses, turn it on again in the Actions tab.

## What it reads

| Panel | Source |
|---|---|
| Cave ceiling, My year | The contribution calendar that every visitor can see |
| Commits, pull requests | GitHub search, public only |
| Languages | My own public repositories, without forks, plus the fixed totals in `src/private-languages.json` |
| Card dates | My own public repositories |

The script never signs in as me. Daily counts include private work only when **"Private contributions"** is turned on in the GitHub profile settings ([what visitors then see](https://docs.github.com/en/account-and-profile/reference/profile-contributions-reference), verified: 2026-12-24). Turn it off and the counts go away with the next update.

## My year

Every day is a window, and every month has a bar with its total under it. The brightness compares a day with my other active days of the same year. The first and the last month are usually not full months.

## Languages

The public part updates every day. The private part was counted once, on 2026-12-24: only the total size per language, with everything small under "Other". It holds no names and changes only when I count again.

## Tools

A fixed list from my public and private projects, checked on 2026-12-24. A tool from private work is listed only when at least two projects use it and its name says nothing about a project.

## The signature

The lit edge of the cave ceiling is the last year, oldest week on the left. Each week is one spike. More activity makes it longer. A water drop falls from the busiest week.

## How to change it

| To change | Edit |
|---|---|
| Line under the name | `TAGLINE` in `src/hero.mjs`, and the first `alt` text in `README.md` |
| Case files | `CASES` in `src/cards.mjs`, and the links in `README.md` |
| Tools | `TOOLS` in `src/panels.mjs`, and the last `alt` text in `README.md` |
| Colours, lettering | `C` and `G` in `src/style.mjs` |
| Time of the update | `cron` in `update.yml` |

Then look at it before you publish (Node 22 or newer):

```bash
node src/build.mjs
```

```bash
node src/preview.mjs && python3 -m http.server 4173
```

Open `http://localhost:4173/preview.html`. Run the tests with:

```bash
node --test
```
