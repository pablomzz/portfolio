# Building and checking

This page is for a person or a session that changes something here. `CONTRIBUTING.md` has the steps of a change, and `apps/kit/README.md` the release of the AI Coach Kit.

## Requirements

- Node.js 20 or later (`.nvmrc` pins 22).
- Chromium for the browser tests. On your own computer, run `npx playwright install chromium` once. A Claude cloud session has it already.
- Python 3 for the source bundle tools and the job refresh.

## Quick start

```sh
npm install
npm run build:out        # the kit's full page, out.html; it must print "(5 packs checked)"
npm run check            # every check that needs no browser, about half a minute
npm run lint             # ESLint on the build, tools and tests
```

## Rebuild the public site from a clean clone

The workflow `.github/workflows/site.yml` publishes the site after each merge to `main`. It needs no secret. Run these in a fresh clone of the published commit:

```sh
npm ci
GITHUB_SHA=$(git rev-parse HEAD) node apps/site/build.js <new folder>
```

- The front page of the public site names its commit in `<meta name="site-commit">`.
- Without `GITHUB_SHA`, that line is missing, and `sw.js` differs with it.
- `node apps/portfolio/build.js` does not build the public site. It has no ratings box, no visit count, no short addresses and no offline copy.

### Compare it with the public address

1. Open `https://pablomzz.github.io/portfolio/sw.js`. Its `version` must be the one in `<new folder>/sw.js`. Then the front page, its script, the ratings style and the survival guide have the same bytes.
2. That mark says nothing about the other files. After each publish, the job `live` of `site.yml` compares each one, and a red run opens an issue.
3. To compare them again, from a computer that can reach the address:

```sh
node apps/site/live.js https://pablomzz.github.io/portfolio/ $(git rev-parse HEAD) <new folder>
```

A deploy replaces the whole site, so no file of an older publish stays. The run of `site.yml` also keeps the published folder for one day, as the download `github-pages`.

### Compare the page on claude.ai

The page on claude.ai comes from `node apps/portfolio/build.js <new folder>`. Its file list gives a SHA-256 for each file, so a session of Claude can compare each one with the built folder. With made-up jobs, only the three files of `projects/jobs-data/` must differ.

### What a clone does not carry

- **Ratings, comments and visit numbers.** They are in a Supabase database. Its rules are in `apps/reviews/setup.sql` and `visits.sql`. To compare them with the real database, run both on an empty Postgres. Then compare the functions, the tables, the grants and the list of tools.
- **A database of your own.** `apps/site/site.json` points to the one of this site. A copy of the site needs its own, or two empty values there.
- **The fonts of Google.** The browser of a visitor loads them.
- **The page on claude.ai.** The real list of the Job Funnel opens there, and so do the Claude parts of the Job Funnel, the AI Coach Kit, the Roleplay Academy and Coreuta. Their code is in `apps/`. That page is published by hand, and its rights are declared by hand from `<new folder>.needs.json`.
- **The database of that page.** What people save there stays there. So do the example postings and the event sources that the weekly refresh adds to the AI Coach Kit. Its news and Library items are files, in `apps/kit/content/`.
- **The collected job postings.** The live page has them in `projects/jobs-data/`. A clone builds made-up ones.
- **How the map data was made.** The streets and places of the two maps are in the repository. No script here makes the streets, or the walking distances of Noche de los Museos, from their source.
- **Settings on GitHub.** In Settings > Pages, "Source" must be "GitHub Actions". The review workflows need their own secrets.
- **The main address.** `https://pablomzz.github.io/` is not built from this repository. It links to `/portfolio/`.

## Scripts

| Command | What it does |
|---|---|
| `npm run build` | Builds the kit's full page to `../reinvention-kit.html`. `node build.js <file>` builds to another path. |
| `npm run check` | Runs the 45 checks that need no browser, four at a time (`tools/check-all.js`). A green one gives one line and its warnings, and a red one its whole output. A new `check:` script that this file does not name stops the run. |
| `npm run later` | The same with a clock that is 400 days ahead, to see what turns red by itself. |
| `npm run test:quality` | Asks each page of the 10+ projects the same hard questions in Chromium, in both languages: a phone of 320 pixels, axe in light and dark, the Tab key, less motion, no storage, damaged storage, and other sites that never answer. Then it plays a few real mistakes again. `npm run test:quality -- <id>` does one project, and `npm run test:quality -- all "part of a name"` runs only the stories with that name. |
| `npm run check:intent` | Checks each intent's format, that a coach-facing change links an Accepted intent, and the issue form against the template. |
| `npm run signals` | Lists what waits on GitHub and in the records, the oldest first. It only reads. |
| `node tools/impact.js --base <folder>` | Says which browser suites a change can affect, against a checkout of the base commit. |
| `npm run risk` | Says the risk level of the branch from its paths (`ops/risk.json`), and what it needs before a merge. |
| `node tools/release-ready.js <commit>` | Says if each check of a commit on GitHub has finished and is green. Exits 1 when one has not. |
| `npm run check:review-evals` | Checks the record of how many of our own past mistakes a reviewer catches (`evals/reviews/`). |
| `npm run project -- <id>` | Checks one project of the portfolio alone, in a second: its rules (`apps/<id>/CLAUDE.md`) and its cases (`apps/<id>/cases.json`). `npm run check:cases` does it for all ten. |
| `node tools/break.js <id> --show` | Makes small mistakes at random places of a project, in a copy, and says which ones its cases miss. `docs/sdlc/breaks.md` has the share for each project. |
| `npm run check:evals` | Runs the guardrail evals in `evals/cases/` on temp copies of the repo. Exits 1 below 100%. |
| `npm run test:tools` | Fixture tests for the plan, fix-order, loop and config checks, including merged branches. |
| `npm run test:release` | Runs `release.sh --dry-run` on a clean copy and on one with a planted data error, which must stop it. |
| `npm run check:fix-order` | Warns when a `fix:` commit to `apps/kit/src/` has no earlier commit in `tests/` or in the cases of the kit. A warning only. |
| `npm run check:secrets` | Scans the tracked files for keys and tokens. Exits 1 on a finding. |
| `npm run measures` | Prints the stage measures read from git (`docs/project/measures.md`). `npm run measures -- --since <yyyy-mm-dd>` reads one release window; `--json` is for scripts. A report; it always exits 0. |
| `npm run check:public-jobs` | Puts a real job, a rating, a CV and other wrong things in a copy of the Job Funnel of the site. It fails when one of them passes. The build of the site runs the same check on its finished files. |
| `npm run check:funnel` | Checks the Job Funnel's source: no data files, no personal details, and every script parses. |
| `npm run test:funnel` | Opens the Job Funnel in Chromium with made-up jobs and visits each view. |
| `npm run check:projects` | Checks the project selector on each page against `apps/projects.json`. |
| `npm run test:projects` | Opens both pages in Chromium at three widths and checks the selector. |
| `npm run check:pages` | Checks the survival kit and the Roleplay Academy: no personal details, every script parses, and whether each page is the same as the live one. |
| `npm run check:pictures` | Fails when a small picture of a slide is missing, too heavy, or older than the JPEG that it comes from. |
| `npm run check:offline` | Runs the worker that keeps the survival guide for a time without a connection, against a made-up network: a first visit, a new publish, a wrong file, a slow answer, the line of an old copy, and the worker that takes itself away. It also opens the two maps without the file of their streets. |
| `npm run test:portfolio` | Opens the live portfolio in Chromium at three widths, opens each project in it, and checks that what one project saves never touches another one. |
| `npm run check:languages` | Fails when a text of a project has no translation, or when a translated chapter of the survival kit has other tags or numbers than its source. |
| `npm run check:kit-content` | Fails when a news item, a Library item or a check date of the kit has a field that is not known, no Spanish, an email address, or something about a job. |
| `npm run test:kit` | Opens the kit on its own page in Chromium, without the job board. |
| `npm run check:job-files` | Sends one made-up role through every file that reads or writes the job files, and compares its fields by name. A field that moves in one file only turns it red. |
| `npm run check:refresh` | Tests the refresh scripts: the weekly comparison of every project, the link check, the job rules and the merge, the check of new kit items, and the good news list. It reads no site. |
| `npm run check:live` | Builds the site, serves it on this computer, breaks it in several ways, and tests that `apps/site/live.js` sees each one. It also reads from `site.yml` when an issue opens. That script looks at the public address after each deploy. |
| `npm run check:private` | Fails when a personal file or a personal address is in the repository. |
| `npm run check:push` | Reads every commit that is not on a remote yet, and fails on a secret, a personal file or a personal email address in any of them. |
| `npm run lint` | `lint:tools` (ESLint on the build, tools and tests) and `lint:src` (the page source as the build joins it). Any error or warning fails; prefix a name with `_` to keep it unused on purpose. |
| `node tests/pages.js` | Builds the two pages that the browser suites read, into `tests/`: the public page of the kit, and the full page for the few checks of something that the public page does not have. Run it before `npm test`. |
| `npm test` | All browser suites of the kit's public page and the visual guard, one after another (about 20 minutes). It ends with 1 when one of them fails. In a fresh clone the guard has no baseline and fails, so use `npm run test:quick` there. |
| `npm run test:quick` | The same without the guard. `ONLY="name1 name2" npm test` runs named suites. |
| `npm run release -- <n> <yymmdd> "<line>"` | Adds the Version history line, bumps, builds `out<n>.html`, checks, and starts the suites. See the release steps in `apps/kit/README.md`. |
| `npm run pack:source -- <file>` | Packs the source into one text bundle for the project. |

## Layout

```
apps/kit/src/
  shell.html             page markup with {{file}} placeholders
  style0.css style1.css  styles
  theme-early.js i18n.js small helpers (English only since v60)
  data/*.js              shared content, joined in name order into the data script
  packs/<id>.json        one per card: phases, parts, weeks, skills, recall cards, demo
  app/*.js               the app, one file per area, joined in name order into one IIFE
apps/<id>/               one folder for each project; apps/portfolio/ puts them on one page
build.js                 joins apps/kit/src/ into one page and checks every pack
bump.js                  writes the version number
release.sh               the release steps in one command
tools/                   pack checks, scope map, view compare, source bundle pack and restore,
                         the hooks (hook-*.js), the process checks (check-*.js) and measures.js
.githooks/               pre-push: git checks what a push makes public
.claude/                 settings.json (hooks), rules/ (for one part of the code), skills/ (policies), agents/ (subagents)
ops/                     risk levels, limits, runbooks and what each project checks
evals/                   guardrail eval cases and how to add one
refresh/                 the scripts and the steps of the weekly refresh
docs/                    intent/, plan/, incidents/, specs/ and project/ (the records; see docs/project/README.md)
tests/                   browser suites (Playwright), the runner, the guard, the unit data check
```

## Hooks

`.claude/settings.json` runs these scripts on each agent tool call. Each one logs its decision to `.claude/logs/hook-decisions.jsonl`, which is not kept in git. `npm run check:hooks` runs fixed sample calls through all of them.

| Script | When | Decision |
|---|---|---|
| `tools/hook-protect-outputs.js` | before Edit or Write | blocks an edit of a build output |
| `tools/hook-secrets.js` | before Edit or Write | blocks a key or token in the new text |
| `tools/hook-gate.js` | before Edit, Write or Bash | asks the owner before an edit in `tests/` or to a guardrail, a release start, a push to `main`, a force push, a merge, `git reset --hard`, or a shell command that holds a secret. `tools/hook-writes.js` reads the shell commands |
| `tools/hook-push-check.js` | before Bash | blocks a push when one of its new commits holds a secret, a personal file or a personal email address |
| `tools/hook-lint-src.js` | after Edit or Write | fails when `apps/kit/src/` no longer lints |
| `tools/hook-after.js` | after Bash | says when the command changed a file in `tests/` or a guardrail, by any way |

### Where they run

These hooks run when Claude Code starts inside a copy of this repository, on a computer or in a cloud session with this one repository. A cloud task of a project in Claude does not run them, and it does not read the deny rules of that file ([documentation](https://code.claude.com/docs/en/claude-projects)). Most of our work is done in such tasks. There, this is what holds:

- **Git checks each push.** `.githooks/pre-push` runs `tools/check-push.js`, which stops a secret, a personal file or a personal email address, also in a tag or in the message of a commit. Turn it on once in each copy, with `git config core.hooksPath .githooks`. `npm run check` warns while it is off. A branch from before 2 January 2027 has no such file, and git then says nothing: bring `main` in before you push it.
- **GitHub guards `main`.** A change gets in only by a pull request with the checks `check`, `crowd` and `browser-tests` green. Nobody can force a push to `main` or delete it. GitHub does not ask for an approval, because the only owner cannot approve their own pull request. Read on 2 January 2027.
- **The rest is a written rule.** A task asks the owner before an edit to a suite or to a guardrail, before a merge and before a publish. Nothing but the rule stops it.

## Testing

- `tests/run.sh` lists every suite and prints one line each, then `DONE bad=N`.
- The guard (`tests/guard/snap.js`) checks 5 cards at 2 widths: text, DOM shape, pixels and page errors. Record its baseline after each publish with `./release.sh --after <n>`. The baseline is not kept in the source.
- `tests/stub.js` is a Playwright init script, and `tests/simlib.js` is the shared harness. Inside `page.evaluate`, only the data script's globals are visible.

## Continuous integration

- `ci.yml` runs on every push and pull request: lint, the data check and scope map, the build, and a browser smoke set (four suites). It keeps the built page as a download.
- `ci.yml` also runs the secret scan, and each job has a time limit.
- `scheduled-scan.yml` runs every week and by hand: a dependency audit, the secret scan and `npm run check`. It is a report, and the run turns red on a secret or a high-severity production advisory. A finding becomes a small fix or an intent file.
- `config-evals.yml` runs the guardrail evals and the tool tests when `CLAUDE.md`, `REVIEW.md`, `.claude/`, `tools/`, `evals/` or `package.json` change, and weekly.
- A failed scheduled or hand-started run of `scheduled-scan.yml` or `full-tests.yml` opens one issue labelled `intent` (or comments on the open one), with the run link and never log text. The builder copies it into `docs/intent/`.
- `.github/CODEOWNERS` names the owner for every path. It blocks nothing by itself. `npm run risk` says what a change needs before its merge.
- `full-tests.yml` runs the suites on pull requests to `main`, every Monday, and by hand (Actions tab, "Run workflow"). They run in four groups at the same time. On a pull request, `tools/impact.js` says which suites the change can affect. In shadow mode (`ops/impact.json`) all of them still run. The guard records its baseline from the base commit's page, so its report shows only what the change does. The guard is a report, not a gate: read `guard.out` and the `DIFF_*.png` images in the run's `guard` download.
