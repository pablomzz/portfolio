# Handoff: builder session, 26 October 2026 (Córdoba), after release 237

Read this first. It supersedes `handoff-2026-10-26-release-235.md` where they differ. Read `CLAUDE.md`, `README.md` and `CONTRIBUTING.md` before any work.

## Where things stand
- **Live:** version 237 (`261026.237`) at https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto. Read back with that generator tag. The Ideas board follows the six stages of the AI-native SDLC article.
- **Guard baseline:** recorded for 237 (160 views, 0 page errors). It is kept outside the project.
- **`main`:** at `f0906ad`, the merge of PR #42 (Ideas board and release 237 records). Before it: #41 (release 236), #40 (checkbox alignment), #39 (release 235).
- **Designated branch:** `builder-7b764fb0`, reset to `main` for this handoff.
- **Checks on `main`:** `npm run lint` 0 errors, 0 warnings; `npm run check` exits 0; `node build.js dummy.html` prints `(5 packs checked)`.
- **Release 237 suites:** 53 run, 52 passed on the first run. The one failure, `part-start-words-verify`, depended on today's date. It was then fixed (Part 1 start moved to 2099) and passes.

## What changed since the 235 handoff
- Checkboxes on Today and Path line up: reading-row checkboxes start at the same x as the checklist boxes (PR #40). On phones and touch screens, checklist boxes are 24px, as are the reading-row boxes.
- The Ideas board (Settings, owner only) is the article's pipeline (PR #42):
  - Columns: Idea, Plan, Design, Build, Test, Deploy, Maintain. Parked and Dropped are collapsed lists below.
  - A card has a `ref` (its intent file name, without `.md`). Its intent, spec, plan and incident files, and its PR, show as links when they exist, or as "not reached".
  - The repo file list is generated at build time (`tools/assemble.js` writes `06-repo-docs.js`). The page never reads the repo at run time.
  - Old column names map on read: `inbox` to `idea`, `ready` to `build`, `done` to `maintain`. Nothing in the database was rewritten.
  - The board uses the Atlassian tokens (`--ds-*`). The Event sources board keeps `--tr-*`.
- Dates: every date is Córdoba time, GMT-3 (`TZ=America/Argentina/Cordoba date +%y%m%d`). The rule is in `CLAUDE.md`. The first 237 build was tagged 261027 by mistake (session clock, one day ahead), then reverted and rebuilt as 261026. The board's intent, spec and plan were renamed from 261027 to 261026.
- Suites approved by the owner and edited: `backlog-board-verify`, `drop-tag-verify`, `part-start-words-verify`.

## Open items, in order
1. **Córdoba date check: done** in the follow-up PR (`tools/check-dates.js`, `npm run check:dates`). Its plan is `docs/plan/261026-date-check.md`.
2. **Date-dependent tests.** Check the other suites for `new Date()` or "next Monday" logic. `part-start-words-verify` is fixed; the rest are unchecked.
3. **Live page lists the old intent file name** `261027-ideas-board-pipeline` until the next publish. No card points at it yet, so nothing is broken. Republish with the next release.
4. **`docs/backlog/backlog.json`** is the old export and does not carry `ref`, `pr` or the stage names. Refresh it by hand or add a sync.
5. **Owner's board check.** The stage columns, the artifact chips and the Dropped-from-select (no confirmation, approved) have only been checked with sample cards in a test page. Check them on the live board with the real database.
6. **Phone checkbox size.** Checklist boxes are now 24px on touch screens. The owner checked this on a phone and it was OK.
7. **Intent, spec and plan status lines** still read "Accepted 261027 by owner" (the owner's acceptance date, kept as a record).

## Rules that bit this session (keep them)
- A push to `main`, a release start, a publish, a PR, and a merge each need the owner's yes, one at a time.
- Suite edits in `tests/` are gated. Ask first, one approval per edit.
- Run `npm run check` and `node tools/check-intent.js` before a push, not after. Chaining them with `;` hid a failure once.
- Dates come from Córdoba time, never the session clock or UTC.
- Publish needs the latest artifact read in this session first (read by url, no `path`).
- Release: dry run first; start with `./release.sh <n> <yymmdd> "<line>"`; wait with `--wait`; read every failure; back up the live page; rehearse the rollback; publish; read back the tag; `--after <n>`.

## How to resume
1. `git fetch origin main && git checkout -B builder-7b764fb0 origin/main`.
2. `npm ci`, then `node build.js dummy.html`; it must print `(5 packs checked)`.
3. Read the artifact by its URL (no `path`) before any publish, and compare the tag with `261026.237`.
4. Verify with `npm run lint`, `npm run check` and the build, and paste the output.
