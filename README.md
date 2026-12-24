# Ten small projects, one way of working

One person owns this repository, and Claude builds in it. It holds ten small projects and, just as important, the way they are built: the steps that a change takes from an idea to a live page, with the proof of each one, and where that does not work yet.

**New here?** Take [the tour in five minutes](docs/sdlc/tour.md), or [el recorrido en español](docs/sdlc/recorrido.md). It shows each step, what does not work yet, and one defect that the checks found.

- **What the projects are:** the Reinvention Kit, the Job Funnel, a survival guide, the Roleplay Academy, Noche de los Museos, Vaivén, an AI-native SDLC exercise with a meeting game, the AugenLoop Toolkit, the singing coach Coreuta, and Clarita la Cuenta, which splits a bill. [How they fit together](apps/README.md).
- **Where the work waits, with numbers:** [`docs/sdlc/README.md`](docs/sdlc/README.md), round by round.
- **Each play of the playbook, mapped to a file here:** [`docs/playbook/README.md`](docs/playbook/README.md), with [one change through every stage](docs/playbook/walkthrough.md).

The way of working follows two public articles: ["The path to an AI-native SDLC"](https://claude.com/resources/articles/the-path-to-an-ai-native-sdlc-where-and-how-to-start) and "The AI-native SDLC playbook" (Claude blog, 21 August 2026). This is independent work. Anthropic did not make, review or endorse it. The articles expect a team. Here one owner holds each gate: the owner accepts each intent and spec, and approves each pull request, release and publish.

## Where this repository starts

It starts in December 2026 with the code as it was then, and without the older history. The work began in a private repository, and these parts stay there: the first two months of commits and pull requests, the ideas list, one incident record, and the scheduled refreshes with their data. So a commit hash or a pull request number in `docs/` that is older than this repository names something in the private one. The measures and the control bands read git history, so they start again here.

## The Reinvention Kit

The rest of this page is about the kit, whose source is at the root. It is a coaching plan for agile coaches who are moving into AI-related work, published as one self-contained HTML page (a claude.ai artifact).

The kit is for coaches who work alone (since v216). It has five cards: AI enablement, Atlassian and Rovo, Forward Deployed Consultant, AI Safety, and non-technical AI enablement.

## Requirements

- Node.js 20 or later (`.nvmrc` pins 22).
- Chromium for the browser tests. On your own computer, run `npx playwright install chromium` once. A Claude cloud session has it already.
- Python 3 for the source bundle tools and the job refresh.

## Quick start

```sh
npm install
npm run build:out        # builds out.html; it must print "(5 packs checked)"
npm run check            # data check and scope map, a few seconds
npm run lint             # ESLint on the build, tools and tests
```

## Scripts

| Command | What it does |
|---|---|
| `npm run build` | Builds the page to `../reinvention-kit.html`. `node build.js <file>` builds to another path. |
| `npm run check` | Runs `check:data` (packs, Library ids, counts), `check:scope` (the app files' layering rules), and the process checks: copy, loop entries, hooks, plan order, plan diff, configuration and the secret scan. |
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
| `npm run check:fix-order` | Warns when a `fix:` commit to `apps/kit/src/` has no earlier test commit. A warning only. |
| `npm run check:secrets` | Scans the tracked files for keys and tokens. Exits 1 on a finding. |
| `npm run measures` | Prints the stage measures read from git (`docs/project/measures.md`). `npm run measures -- --since <yyyy-mm-dd>` reads one release window; `--json` is for scripts. A report; it always exits 0. |
| `npm run check:funnel` | Checks the Job Funnel's source: no data files, no personal details, and every script parses. |
| `npm run test:funnel` | Opens the Job Funnel in Chromium with made-up jobs and visits each view. |
| `npm run check:projects` | Checks the project selector on each page against `apps/projects.json`. |
| `npm run test:projects` | Opens both pages in Chromium at three widths and checks the selector. |
| `npm run check:pages` | Checks the survival kit and the Roleplay Academy: no personal details, every script parses, and whether each page is the same as the live one. |
| `npm run test:portfolio` | Opens the live portfolio in Chromium at three widths, opens each project in it, and checks that what one project saves never touches another one. |
| `npm run check:languages` | Fails when a text of a project has no translation, or when a translated chapter of the survival kit has other tags or numbers than its source. |
| `npm run test:kit` | Opens the kit on its own page in Chromium, without the job board. |
| `npm run check:refresh` | Tests the refresh scripts: the job rules and the merge, the check of new kit items, and the good news list. It reads no site. |
| `npm run check:private` | Fails when a personal file or a personal address is in the repository. |
| `npm run check:push` | Reads every commit that is not on a remote yet, and fails on a secret, a personal file or a personal email address in any of them. |
| `npm run lint` | `lint:tools` (ESLint on the build, tools and tests) and `lint:src` (the page source as the build joins it). Any error or warning fails; prefix a name with `_` to keep it unused on purpose. |
| `npm test` | All browser suites and the visual guard, one after another (about 20 minutes). |
| `npm run test:quick` | The same without the guard. `ONLY="name1 name2" npm test` runs named suites. |
| `npm run release -- <n> <yymmdd> "<line>"` | Adds the Version history line, bumps, builds `out<n>.html`, checks, and starts the suites. See the release steps below. |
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
build.js                 joins apps/kit/src/ into one page and checks every pack
bump.js                  writes the version number
release.sh               the release steps in one command
tools/                   pack checks, scope map, view compare, source bundle pack and restore,
                         the hooks (hook-*.js), the process checks (check-*.js) and measures.js
.claude/                 settings.json (hooks), skills/ (policies), agents/ (subagent definitions)
evals/                   guardrail eval cases and how to add one
refresh/                 the scripts and the steps of the three refreshes
docs/                    intent/, plan/, incidents/, specs/ and project/ (the records; see docs/project/README.md)
tests/                   browser suites (Playwright), the runner, the guard, the unit data check
```

### Rules for the app code

- `apps/kit/src/app` files share one scope. A file may use only names from files before it in name order. To reach a later file, use `SHELL` (`setTab`, `renderAll`, `renderTab`) or a hook list. `npm run check:scope` enforces this.
- The page source is compact on purpose and is not reformatted. Its bytes go into the published page, so a format pass would change every release diff. `.editorconfig` keeps editors from trimming it.
- `npm run lint:src` lints `apps/kit/src/` as the build joins it (`tools/lint-src.js`, sharing `tools/assemble.js` with `build.js`), and maps each finding back to its own file and line. Errors and warnings both fail (`--max-warnings 0` since v221). `npm run lint:tools` lints the build, tools and tests.
- Interface text is plain English: short sentences, no contractions, no idioms. New text is written as `$t("…")`; numbers go through `$f` and `$p`.
- Build new views with the `html` tagged template (it escapes every value).

### Hooks

`.claude/settings.json` runs these scripts on each agent tool call. Each one logs its decision to `.claude/logs/hook-decisions.jsonl`, which is not kept in git. `npm run check:hooks` runs fixed sample calls through all of them.

| Script | When | Decision |
|---|---|---|
| `tools/hook-protect-outputs.js` | before Edit or Write | blocks an edit of a build output |
| `tools/hook-secrets.js` | before Edit or Write | blocks a key or token in the new text |
| `tools/hook-gate.js` | before Edit, Write or Bash | asks the owner before an edit in `tests/` or to a guardrail, a release start, a push to `main`, a force push, a merge, `git reset --hard`, or a shell command that holds a secret. `tools/hook-writes.js` reads the shell commands |
| `tools/hook-push-check.js` | before Bash | blocks a push when one of its new commits holds a secret, a personal file or a personal email address |
| `tools/hook-lint-src.js` | after Edit or Write | fails when `apps/kit/src/` no longer lints |
| `tools/hook-after.js` | after Bash | says when the command changed a file in `tests/` or a guardrail, by any way |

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

## Release steps

0. Dry run: `./release.sh --dry-run <n> <yymmdd> "<line>"` builds HEAD in a throwaway worktree, prints the generator tag, and changes nothing here. The `release` skill and agent follow these steps.
1. Edit `apps/kit/src/`.
2. `./release.sh <n> <yymmdd> "<Version history line>"`, then `./release.sh --wait <n>` until `DONE`.
3. Read every failure. The guard may fail on views you changed on purpose.
4. Commit the version, push its branch, and wait for the checks. `node tools/release-ready.js` must print `ready`: nothing changed after the commit, and each of its checks is green. Then back up the live page: read the artifact by its url and keep the saved file as the previous version's page (for example `live-v<n-1>.html` in the scratchpad). Then publish `out<n>.html` with `url` and `file_path`, then `./release.sh --after <n>`.
5. Run `npm run measures -- --since <last release date>` and paste the summary into the loop entry.
6. `tools/pack-source.sh <file>`, restore it into an empty folder, rebuild there, and `cmp` the page against `out<n>.html` before you upload the bundle.

### Rollback

If a published page is wrong:

1. Publish the backup (`live-v<n-1>.html`) to the same url with `file_path`, as in step 4.
2. Read the url and check that the generator tag is the previous version's (for example `Reinvention Kit 261023.228`).
3. Record the rollback in `docs/project/version-log.md` and the loop entry. The guard baseline recorded for `<n>` no longer matches the live page, so re-record it after the next publish.

The rollback is rehearsed by rebuilding the previous version from its commit and checking that its page body matches the saved live page. The file headers differ, because the host adds a wrapper when a page is read.

The longer builder guide is in the owner's private Claude project.

## Versioning

Each publish is `<yymmdd>.<n>`: the date in Córdoba and a number that goes up by one. `package.json` carries `0.<n>.0` for tools that expect semver. The Version history (`apps/kit/src/data/87-releases.js`) is the changelog.

## Licence

Copyright 2026 Pablo Augusto Mazzeo. This repository has two licences, one for the code and one for the content.

- **Code: MIT (`LICENSE`).** This covers `apps/` except the third-party files in `THIRD-PARTY.md` and the texts named below, `apps/kit/src/app/`, the styles, `apps/kit/src/shell.html`, the helper scripts in `apps/kit/src/`, the build and release scripts, `tools/`, `tests/`, `evals/`, `ops/`, `.github/` and `.claude/`. It also covers the code in `apps/kit/src/data/` and the code examples in the docs.
- **Content: Creative Commons Attribution 4.0 International (`LICENSE-CC-BY-4.0`).** This covers the text in `apps/kit/src/packs/` and `apps/kit/src/data/`, `docs/`, and the Markdown files in the root folder. It also covers copies of that text in `tests/fixtures/`, and the text of the survival kit, the Roleplay Academy, Noche de los Museos, Vaivén, the SDLC exercise, the AugenLoop Toolkit, Coreuta and Clarita la Cuenta, with their translations in `apps/languages/texts/`.
- **Not covered:** parts of those projects come from other people, such as libraries, fonts, map data, quotes, names of published games and a chapter under CC BY-SA 4.0. [`THIRD-PARTY.md`](THIRD-PARTY.md) lists them, and `LICENSES/` has their licences.

The built page holds both parts, and each part keeps its own licence.

To give credit for the content, name the author, link to the source, name the licence, and say if you changed anything. For example: "Reinvention Kit by Pablo Augusto Mazzeo, CC BY 4.0."

The licences do not cover the work of other people. This includes quotes from articles, the resources that the Library links to, and the names and logos of companies and products.
