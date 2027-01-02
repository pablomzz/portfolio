# 10+ small projects, and the way they are built

Each project is a folder in `apps/`. `apps/portfolio/` puts them all on one page.

## Commands
- First, in each new copy: `git config core.hooksPath .githooks`. Git then checks each push for secrets and personal data. Never go around it with `--no-verify`.
- Install: `npm ci`. Without it `npm run check` still works in a cloud container, and the lint runs on the pull request. There, never run `playwright install`: use its own Chromium (`tools/setup-browser.sh`), or let the pull request run the browser tests.
- One project, in seconds: `node tools/project.js <id>`. One case: `node tools/cases.js apps/<id> "part of its name"`. For the kit, the id is `ai-coach-kit` and the folder is `apps/kit`.
- Everything that needs no browser, half a minute: `npm run check`. It shows the whole output of a red check only.
- Lint: `npm run lint`. The page of them all: `node apps/portfolio/build.js <new folder>`.
- In a browser: `npm run test:quality -- <id>` asks each page the same hard questions. `docs/building.md` lists the other tests.
- A text with no translation: `node apps/languages/build.js --missing <id> <en or es> <file>`, fill the file, then `--add`.

## Conventions
- In `apps/<id>/`, read its `CLAUDE.md` first. Its "Must hold" list names the case that guards each rule.
- A repair starts with a case that fails for the reason of the mistake. The expected value comes from a person, a source or your own arithmetic, never from the page.
- Each text is in English and in Spanish. English: sentences of 25 words or fewer, no contractions, no idioms (skill `plain-english`). Spanish of Argentina: "vos", and words that name no gender.
- Dates are of Córdoba, GMT-3: `TZ=America/Argentina/Cordoba date +%y%m%d`, never UTC or the session clock.
- A secret never goes into a file. Read it from an environment variable, and build a harmless sample by concatenation.
- Commits use Conventional Commits (`CONTRIBUTING.md`). A new request joins the plan before its code, and a new project gets its own pull request.
- Say nothing that time alone makes false: no "now", "soon" or "not yet" in a page or a README. `npm run later` runs the checks with a clock 400 days ahead.

## Architecture
- The source of a project never changes for the portfolio: `apps/portfolio/inside.js` gives each one its own part of the storage, and the build adds the look and the other language.
- `tools/` has the checks and the hooks. A cloud task of a project does not run the hooks (`docs/building.md`, "Where they run"), so there the rules below hold only if you keep them. A hook logs to `.claude/logs/`. A change to its decision changes its case in `tools/check-hook-gate.js`.
- The records: intent → spec → plan in `docs/`, `docs/incidents/`, `docs/reviews/`, `evals/cases/`. `docs/project/README.md` says what each one is for.
- Rules for the kit and its suites load from `.claude/rules/kit.md` when you work there.

## Workflow
- When something breaks, look in `ops/runbooks.md` first. `npm run signals` says what waits. An item that says `prepare the fix` comes before new work.
- Commit a plan from `docs/plan/TEMPLATE.md` before the first edit, with the files, the risk and its test. The pull request links it.
- Before a pull request opens, a reader with a fresh context reads a routine or critical change (`REVIEW.md`, "How a review is requested"). `npm run risk` gives the level, and a critical change also keeps the record in `docs/reviews/`.
- These ask the owner first: a push to `main`, a merge, a force push, a release, a publish, `git reset --hard`, and an edit to a guardrail or to a suite in `tests/`.
- A process change adds an entry to `docs/project/loop-learnings.md`. An incident gets a file in `docs/incidents/` and an eval in `evals/cases/`.
- Before the first publish of a page, open each file that it serves: a hidden field is still public. Before a page moves, write down what a person saved there and how it comes along.

## Verifying your work
Run these before you report a task as done, and paste the output:
- `npm run lint` (zero errors, zero warnings)
- `npm run check` (ends `all <n> checks pass`)
- `node build.js dummy.html` (prints `(5 packs checked)`)

If a test fails, fix the code and not the test. If the lint or a suite did not run, say so, and read its result on the pull request.

## Mistakes Claude made twice
- When Claude makes the same mistake twice, the correction goes into this file, in the same pull request.
- Shell scripts start with `set -euo pipefail`, and never call a function on the left of `&&` or `||`: bash turns `set -e` off inside it.
- Never `git add -A`. Add paths by name.
- A gate fails closed, and lists what may pass. Each list of bad commands missed one (four times, `tools/hook-writes.js`).
- A repair in one project is a question for all the others: a second open tab, damaged saved data and `history.back()` in a frame each came back in another one.
