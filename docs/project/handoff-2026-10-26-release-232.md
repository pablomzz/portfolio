# Handoff: builder session, 26 October 2026, after release 232

Read this first. It supersedes the open-items list of `handoff-2026-10-25-one-hour.md` where they differ. Read `CLAUDE.md`, `README.md` and `CONTRIBUTING.md` before any work.

## Where things stand
- **Live:** version 232 (`261026.232`) at https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto, read back with that generator tag. The rollback copy of 231 is in the old session's scratchpad only; the release docs say to rebuild 231 from commit `d247ea7` if needed.
- **Guard baseline:** recorded for 232 (160 views, 0 page errors). It is kept outside the project.
- **`main`:** at `22662c1`, the merge of PR #32 (the release record: `src/data/00-meta.js` with `KIT_VERSION=232`, `KIT_DATE="261026"`, the Version history line, `src/shell.html`, `docs/project/version-log.md` v232 entry). PR #31 (the one-hour change) merged earlier, at `1538043`.
- **Checks on `main`:** `npm run check` exits 0; evals 27/27; hook cases 209; hours check ok; tool tests 24/24; 53 browser suites pass on the release page.
- **Working tree:** clean.

## What changed in this session (since the one-hour handoff)
- The plan-order check (`tools/check-plan-order.js`) exempts a `release:` commit that changes only release files. Test first: `dbc608c`; fix: `f3463b5`. It was needed because the plan for the change merged with PR #31, so the check (`origin/main..HEAD`) could not see it.
- Release steps used: dry run, checks, rollback rehearsal, publish with `url` and `file_path` only, read back the tag, `./release.sh --after 232`. The browser for `--after` needs `PLAYWRIGHT_BROWSERS_PATH=/root/.cache/reinvention-kit/pw` set explicitly; `tools/setup-browser.sh` prints that path.

## Open items, in order
1. **Review of PR #32:** `@claude review` was requested and PR #32 merged before any review posted. No review findings to act on. If the owner wants a review of the release record, it is a docs-only record, so none is needed.
2. **`ai` card:** fits 2 of 8 walked weeks. Its checkpoints hold about 60 minutes of tasks under a 40-minute label. Trim them next, then re-run the panel (`docs/project/coach-panel.md`; the second run is `docs/project/coach-panel-261025-rerun.md`).
3. **Intents to write** (each needs an owner-accepted intent first): one calendar and one pause for five cards (T13, T14); scalable text, larger targets and keyboard order (T15); a new subject for Part 2 of `ai` (T17); "I can already show this" weeks (T18).
4. **Nits left open from the review of PR #31:** `check:hours` misses forms such as "2-hour" or "75 minutes"; a reading slice over 18 minutes is counted as 18 (`src/app/02m-model.js`); the weekday strip uses the open card's week for all five cards (with T13); the welcome note still comes before today's line (phone layout).
5. **`npm run measures`:** says the one-hour plan was not merged by a PR, though PR #31 merged it. Tooling fix, not yet done.
6. **Open items from `handoff-2026-10-25-round-3.md`** still stand: branch protection on `main`, the `intent` label, the `ANTHROPIC_API_KEY` decision, `REVIEW.md` tuning by 29 November 2026.

## Rules that bit this session (keep them)
- A push to `main`, a release start and a publish each ask the owner. Get a yes for each.
- Never swap `tests/reinvention-kit.html` while a suite run is going.
- Worktree sessions start from `main`, not from the session branch. Name the base commit in the prompt and have the session move to it before editing.
- The tests gate asks before a `tests/` edit. Explain each suite change in the commit or PR text.
- A stop-hook "uncommitted changes" notice means a release or record change is still local. Commit it on a branch and push, or ask first if it belongs on `main`.

## How to resume
1. `git fetch origin main` and `git switch main && git merge --ff-only origin/main`.
2. `npm ci`, then `node build.js dummy.html`; it must print `(5 packs checked)` and tag `261026.232`.
3. Read the artifact by its URL before any publish, and compare the tag.
4. Verify with `npm run lint`, `npm run check` and the build, and paste the output.
