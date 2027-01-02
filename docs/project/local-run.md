# Running the kit locally with Claude Code

This guide runs the project on your own machine, with a local Claude Code instance. It covers the parts of the AI-native SDLC playbook that need no GitHub and no claude.ai. The publish to the live artifact and the CI runners stay in the cloud.

## 1. Prerequisites

- Node 22 (`.nvmrc` pins it; Node 20 or later works).
- git, and Python 3 for the source bundle tools.
- Claude Code, run from this repo, so it reads `CLAUDE.md`, `.claude/settings.json` (hooks), `.claude/agents/` and `.claude/skills/`.
- For the browser suites: Chromium that Playwright 1.56.1 can launch. Do not run `playwright install` when a browser is already present.

## 2. One-time setup

```sh
git clone https://github.com/pablomzz/portfolio.git && cd portfolio
git config core.hooksPath .githooks   # git checks each push
npm ci
node build.js dummy.html        # must print: (5 packs checked)
```

If you have a browser at a different path, link it once with `tools/setup-browser.sh`, and export the printed folder:

```sh
export PLAYWRIGHT_BROWSERS_PATH="$(bash tools/setup-browser.sh)"
```

Set this before the suites and before `./release.sh --after <n>`. A preset `PLAYWRIGHT_BROWSERS_PATH` makes the script do nothing (see `CLAUDE.md`, "Mistakes Claude made twice").

## 3. The loop, stage by stage

| Stage (playbook) | Local steps |
|---|---|
| Plan | Write `docs/intent/<yymmdd>-<name>.md` from the template. Run `npm run check:intent`. Owner accepts it by changing its Status line. |
| Design | Write `docs/spec/<yymmdd>-<name>.md`. Run `npm run check:spec`. |
| Build | Write `docs/plan/<yymmdd>-<name>.md` and commit it before the first source edit. Run `npm run check:plan` and `npm run check:plan-diff`. Edit `apps/kit/src/`, then `node build.js dummy.html` and compare with `cmp`. |
| Test | `npm run lint`, `npm run check`, `npm run check:evals`, `npm run test:tools`. Suites: `ONLY="name1 name2" bash tests/run.sh` (one or a few suites), then `bash tests/run.sh` for all. |
| Deploy (local part) | `./release.sh --dry-run <n> <yymmdd> "<line>"`, then `./release.sh <n> <yymmdd> "<line>"`, then `./release.sh --wait <n>` until it prints `DONE`. Read every failure. |
| Maintain | `npm run measures`, `npm run check:config`, and a loop entry in `docs/project/loop-learnings.md`. |

Use the Córdoba date for every file name and tag: `TZ=America/Argentina/Cordoba date +%y%m%d`.

## 4. What stays in the cloud

- Pull requests, and the protection of `main` on GitHub.
- The CI runners (`.github/workflows/`). Locally, `npm run check` and `npm run lint` cover the same checks, but not the runner environment.
- Publishing `out<n>.html` to the claude.ai artifact, and the guard baseline that follows it (`./release.sh --after <n>`).
- The Ideas board, which reads a claude.ai database. It cannot run outside claude.ai.

## 5. Gates that stay with the owner

Claude Code asks before a release start, a push to `main`, and any edit in `tests/` (`tools/hook-gate.js`). Answer those prompts yourself. Do not approve a release or a publish on the agent's behalf.

## 6. Known gotchas

- `release.sh --wait` can print `STILL RUNNING` and exit 0. Call it again until it prints `DONE`.
- The guard reports `no baseline yet` until `./release.sh --after <n>` runs after a publish. That is expected on a fresh clone.
- A new worktree has no `node_modules`. Link the main one (`ln -s <main-clone>/node_modules node_modules`) before lint.
- A board or hook test that receives a `Markup` value must wrap it in `String()`.
