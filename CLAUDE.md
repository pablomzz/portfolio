# Reinvention Kit: notes for Claude builder sessions

## Commands
- Install: `npm ci`. Build: `node build.js dummy.html` (prints `built dummy.html <bytes> bytes (5 packs checked)`).
- Same page: `node build.js x.html && cmp x.html dummy.html` (prints nothing, exits 0).
- Lint: `npm run lint` (ends with `src: 0 errors, 0 warnings`; eslint prints nothing when clean).
- Check: `npm run check` (exits 0; its steps print lines such as `config check: ok`, `evals: N/N passed (threshold 100%)`, `tool tests: N/N ok`).
- Suites: `tests/run.sh`, in chunks with `ONLY="name1 name2"` (each suite prints `<name> fail=0`, and the run ends `DONE bad=0`).
- Measures: `npm run measures` (a report from git; no `one-page rule: WARN` line).
- Release dry run: `./release.sh --dry-run <n> <yymmdd> "<line>"` (ends `dry run ok: nothing changed here, and no suites were started`).

## Conventions
- Dates and times are Córdoba time, GMT-3 (America/Argentina/Cordoba), everywhere: release tags, intent, spec and plan names, log dates. Take the date with `TZ=America/Argentina/Cordoba date +%y%m%d`, never from UTC or the session clock.
- Plain English: sentences of 25 words or fewer, no contractions, no idioms (skill `plain-english`, `CONTRIBUTING.md`).
- The page source in `apps/kit/src/` is compact on purpose. Never reformat it: its bytes go into the published page.
- Rewrite pack text by JSON path, not by string match: many pack strings repeat.
- Build new views with the `html` tagged template, which escapes every value.
- Commits use Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`, `refactor:`); see `CONTRIBUTING.md`.
- A secret never goes into a file. Read it from an environment variable. `tools/hook-secrets.js` blocks an edit that holds one; build a harmless sample by concatenation.

## Architecture
- `apps/kit/src/` is the page: `app/` files share one scope in name order (a file uses only names from files before it; `check:scope`), plus `packs/`, `data/`, styles and `shell.html`. `build.js` joins them into one page.
- `tools/` holds the checks and hooks. Each hook is a script in `tools/hook-*.js`; it reads input through `tools/hook-io.js` and logs its decision to `.claude/logs/hook-decisions.jsonl`. A change to a hook's decision changes its case in `tools/check-hook-gate.js` in the same pull request.
- Subagents in `.claude/agents/`: `verifier` runs the checks below before you report done; `reviewer` reads the diff against `REVIEW.md` and the plan before a pull request; `researcher` answers questions that need many files; `simplifier` tidies tools and docs after a task, never `apps/kit/src/`; `release` prepares a release up to the gate and never starts, pushes or publishes. Skills: `release` (publish checklist), `security`, `plain-english`.
- The docs chain: intent (`docs/intent/`) → spec (`docs/spec/`) → plan (`docs/plan/`). Incidents go in `docs/incidents/`, evals in `evals/cases/`.
- The project docs (`claude/reinvention-kit-current.md`, `claude/learnings.md`, `claude/BUILDING.md`) live in the claude.ai Project, not in this repo. They still hold the publishing rules. Where they differ from `docs/project/`, the newest commit in `docs/project/` is the record.
- The live artifact is `https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto`.

## Workflow
- When something breaks, look in `ops/runbooks.md` first. Before a task, read `docs/building.md` and `CONTRIBUTING.md`. Then read the newest `docs/project/handoff-*.md`: it has the artifact url and the open items. Then read what waits (`npm run signals`; a new session prints it): the oldest item that says `prepare the fix` comes before new work, or say why not.
- Take the baton before any source edit: write the Builder line to the project (practice 24).
- Plan before code. For a change that alters what a coach does, first write an intent file from `docs/intent/TEMPLATE.md` and get it Accepted, then a spec in `docs/spec/`, then a plan file whose `## Intent` names the intent (`check:intent` fails otherwise; a release-only change is exempt). Write the plan from `docs/plan/TEMPLATE.md` and commit it before the first source edit: the files to change, in order, and the risk with its test. The pull request links the plan file (`.github/pull_request_template.md`). A small fix needs only the plan. `npm run risk` gives the risk level: a critical change needs a reader with a fresh context, and its record in `docs/reviews/`.
- Four habits from one long day (`docs/project/loop-learnings.md`, 261222). A new request joins the plan before its code, also for work in `apps/`, and a project of its own gets its own pull request. In `apps/<id>/`, read its `CLAUDE.md`, and run `node tools/project.js <id>` after each edit. Before the first publish of a page, open each file that it serves: a hidden field is still public. Before a page moves, joins or splits, write down what a person saved there and how it comes along. Test a scheduled run on the day it is made, from the place where it will run.
- Before any edit, run the dummy build check: `npm ci`, then `node build.js dummy.html`; confirm it prints `(5 packs checked)`, and compare the generator tag in the output with the live page's tag (read the artifact by `url`). Report the result to the user, then continue.
- The built page must stay byte for byte the same unless the change is meant to alter it. `out*.html` and `dummy.html` are not in git, so compare against the dummy build with `cmp`.
- Each release and each process change adds a loop entry to `docs/project/loop-learnings.md`: what was learned, the rule or check it changed (and its pull request), and what is still open. A learning that stays a note says so.
- After an incident, write `docs/incidents/<yymmdd>-<name>.md`, with the time of its detection and of its fix, and add a guardrail eval with its twin in `evals/cases/` (`evals/README.md`). `check:evals` must stay at 100%.
- For the kit, publish `index.html` of `node apps/kit/build.js <new folder>` to the artifact, with `url` and `file_path` only. Never pass `capabilities` unless the full declaration is restated.
- A release start in any form (`./release.sh <n>`, `bash release.sh <n>`, `npm run release -- <n>`) and a push to `main` ask the owner first (`tools/hook-gate.js`). So do a merge, a force push, `git reset --hard` and an edit to a guardrail (the settings, a hook, its checks, `evals/cases/`). The dry run changes nothing; run it first.
- Run the suites with `tests/run.sh` as a background task, in chunks, and read its output file. The detached runner that `release.sh` starts has died in this workspace. Copy a rebuilt page to `tests/reinvention-kit.html` before a rerun. Read every failure before re-recording the guard baseline.

## Verifying your work
- Lint: `npm run lint` (zero errors, zero warnings)
- Check: `npm run check` (every step passes; `check:evals` at 100%)
- Build: `node build.js dummy.html` (must print `(5 packs checked)`)

Run all three before reporting any task complete, and paste the output. If a test fails, fix the code, not the test.
Also run the suites that cover your change. `.claude/settings.json` asks the owner before any edit to an existing suite in `tests/`. Commit only after the suites pass; if they have not passed, say so in the commit message.

## Mistakes Claude made twice
- When Claude makes the same mistake twice, the correction goes into this file, in the same pull request.
- Shell scripts start with `set -euo pipefail`, and never call a function or a step list on the left of `&&` or `||`: bash turns `set -e` off inside it.
- Never `git add -A` while agent worktrees exist under `.claude/worktrees/`; it is gitignored now, but add paths by name.
- A gate fails closed: a hook that cannot read its input blocks or asks. A gate lists what may pass, not what must stop: each list of bad commands missed one (four times, `tools/hook-writes.js`).
- The container presets `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`, so `tools/setup-browser.sh` does not run and the guard fails on a missing browser (releases 238 and 239). Before `tests/run.sh` or `./release.sh --after <n>`, run `export PLAYWRIGHT_BROWSERS_PATH="$(bash tools/setup-browser.sh)"`.

## Cloud sessions

- Do not run `playwright install`. `tests/run.sh` and `release.sh` need no browser setup in a cloud container: `tools/setup-browser.sh` links the preinstalled Chromium (build 1243) under the name the pinned Playwright (1.56.1) looks for (build 1194), once, in a folder outside the repo, when `PLAYWRIGHT_BROWSERS_PATH` is unset; a preset value needs the export in Mistakes. Run suites with `tests/run.sh` as usual, and never swap `tests/reinvention-kit.html` while a run is going.
- A fresh checkout has no guard baseline, so the guard can only report after `./release.sh --after <n>` has run in that session.
