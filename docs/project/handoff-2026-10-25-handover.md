# Handoff: builder session, 25 October 2026, after PR #21

Read this first. It follows `handoff-2026-10-25-end.md`, which is on branch `docs/handoff-261025` and not on `main`. Read `CLAUDE.md`, `README.md` and `CONTRIBUTING.md` before any work.

## Where the build stands
- **Live:** version 231 (261025.231) at https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto. No release since v231.
- **`main`:** at `86392aa` (PR #21 merged). The dummy build prints `(5 packs checked)` and its generator tag is `261025.231`.
- **Rollback source:** `tools/rehearse-rollback.sh b846006 261024.230` rebuilds v230 and checks the tag. It publishes and saves nothing. The rehearsal ran once, in this session.
- **Guard baseline:** recorded for v231 in the session that published it. A fresh checkout has none, so the guard only reports after `./release.sh --after <n>` runs in that session.

## Pull requests this session (all merged)
- **#17:** release 230 (card names and job lines).
- **#18:** wording on the code names.
- **#19:** release 231 (version, browser setup in the runner, nav-more test fix).
- **#20:** loop-log status, plan files, the open-item rule and flowchart, the loop check, the rollback rehearsal.
- **#21:** the test-edit gate asks for new files and shell writes into `tests/`.

The PR API can report a merged PR as `merged: false` with a `merged_at` time. Check git ancestry instead: `git merge-base --is-ancestor <commit> origin/main`.

## Process changes made this session
- **Plan files:** `docs/plan/TEMPLATE.md`. A plan is committed before the first source edit, and the PR links it (`CLAUDE.md`, `.github/pull_request_template.md`, `REVIEW.md`).
- **Open items:** each open item in a loop entry ends as `becomes an intent: docs/intent/<file>` or `closed: <reason>`. The change flow is in `docs/project/README.md`.
- **Loop check:** `tools/check-loop.js`, part of `npm run check`. It fails when a path named in a loop entry dated 261025 or later does not exist.
- **Rollback rehearsal:** `tools/rehearse-rollback.sh <previous release commit> <previous tag>`, run before each publish. The result goes in the loop entry.
- **Test-edit gate:** `tools/hook-gate.js` asks before a new or existing file in `tests/`, and before a shell write into `tests/`. It is an ask, not a block, by design.
- **Scheduled checks:** already in place. `ci.yml` runs lint, check and build on every push to `main` and every PR. `full-tests.yml` runs all suites every Monday.

## Open items
1. **Builder line for the claude.ai Project (practice 24).** Not done. It must be pasted from the Project itself. A draft in the session: `- Builder: session <id> (main at 86392aa, v231 live).`
2. **Browser setup on other machines.** Tested only in the cloud container.
3. **Old commit messages.** `c9107eb` and `release-231` are out of date. History is not rewritten.
4. **Official names kept on purpose:** journey labels, side-quest labels, career copy and the `fdpm` tour line.
5. **Stale loop lines.** The 261025 entries still say "Pull request: none yet", and one says the playbook's pages 35 to 58 are unread. Both are now done: #20 and #21 are merged, and the playbook was read in full. Not fixed in this handover.
6. **Gate gap.** A write into `tests/` made with `node -e` or `python -c` is not matched.
7. **Playbook follow-ups.** Only the items already taken are done: loop-to-intent, plan files, the loop check, the rehearsal, the test-edit gate. Scheduled checks were already in place.

## How to resume
1. Read `CLAUDE.md`, `README.md`, `CONTRIBUTING.md`, then this file.
2. Start from a fresh branch from `main`, never on a branch whose PR is merged.
3. Write the intent file (if the change alters what a coach sees) and the plan file, and commit the plan before any source edit.
4. Before any edit: `npm ci`, then `node build.js dummy.html`. It must print `(5 packs checked)`. Read the live artifact by its url and compare the generator tag.
5. Verify: `npm run lint`, `npm run check`, `node build.js dummy.html`. For a page change, `node build.js x.html && cmp x.html dummy.html` shows what changed.
6. Browser suites: `ONLY="name1 name2" tests/run.sh` as a background task, then read its output file. Read every failure before changing a test.
7. A release start and a push to `main` ask the owner first (`tools/hook-gate.js`).
