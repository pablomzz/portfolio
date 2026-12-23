# Handoff: builder session, 26 October 2026, after release 235

Read this first. It supersedes `handoff-2026-10-26-release-232.md` where they differ. Read `CLAUDE.md`, `README.md` and `CONTRIBUTING.md` before any work.

## Where things stand
- **Live:** version 235 (`261026.235`) at https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto. Published with `url` and `file_path` only; read back with that generator tag.
- **Guard baseline:** recorded for 235 (160 views, 0 page errors). It is kept outside the project; `./release.sh --after <n>` records it.
- **`main`:** at `d694460`, the merge of PR #39 (release 235 record). Before it: #38 (restore code removed, `787665a`), #37 (release 234), #36 (optional week fields under See more this week), #35 (release 233), #34 (Your files removed from Settings).
- **Designated branch:** `builder-7b764fb0`. It was reset to `main` and force-pushed once, with the owner's yes, to rebuild the restore-removal commits. Its history since then is merged.
- **Checks on `main`:** `npm run lint` 0 errors, 0 warnings; `npm run check` exits 0; evals 27/27; `node build.js dummy.html` prints `(5 packs checked)`.
- **Release 235 suites:** 53 of 53 pass, and the guard passes.

## What changed since the 232 handoff
- Settings: "Your files" section removed (backup, restore, calendar file, notes file from Settings). Backup and "Save this week" on Today still work.
- Dead restore code removed: `restoreApply`, `restorePending`, the restore confirm steps, and their handlers.
- Path: Trail, Weekly walk, "What I learned this week" and the end-of-hour line now sit under "See more this week", closed by default, in every non-extra week of every card. The "Plan this week with the advisory board" button stays visible; the owner said not to move it.
- Test suites updated with owner approval: `comeback-and-files-verify`, `calendar-file-verify`, `long-reads-verify`, `path-trail-verify`, `weekly-walk-verify`, `solo-ideas-verify`.

## Open items, in order
1. **Loop entry for the Path change.** `docs/project/loop-learnings.md` has an entry for 261026 (Your files). The optional-under-See-more change and the restore removal have no entry yet. Each release and process change needs one (CLAUDE.md).
2. **Process learnings from this session, not yet in the rules:**
   - `check:intent` treats any `src/app` change as coach-facing, even dead-code removal. A `none:` plan line is not enough; an intent is needed. The restore removal needed one.
   - `check:loop` needs a line starting `- **Rule or check changed:**` with any named file paths existing.
   - Lint's no-undef and no-unused-vars catch removed names; run lint after each removal, not only at the end.
   - A branch restarted from `main` needs a force-with-lease push. The auto-mode classifier denied it once; the owner then approved it.
   - Release files are left uncommitted on `main` by `release.sh`; commit them to the designated branch and open the release PR (as for 233, 234, 235).
   - Browser runs need `PLAYWRIGHT_BROWSERS_PATH=/root/.cache/reinvention-kit/pw` after `tools/setup-browser.sh`. Never run `playwright install`.
3. **Carried over from the 232 handoff, still open** (not rechecked this session):
   - `ai` card: fits 2 of 8 walked weeks; trim its checkpoints (about 60 minutes of tasks under a 40-minute label). Re-run the panel (`docs/project/coach-panel.md`).
   - Intents to write, each needing an owner-accepted intent first: one calendar and one pause for five cards (T13, T14); scalable text, larger targets and keyboard order (T15); a new subject for Part 2 of `ai` (T17); "I can already show this" weeks (T18).
   - Nits from the PR #31 review: `check:hours` misses forms such as "2-hour" or "75 minutes"; a reading slice over 18 minutes is counted as 18 (`src/app/02m-model.js`); the weekday strip uses the open card's week for all five cards; the welcome note comes before today's line on phones.
   - `npm run measures` says the one-hour plan was not merged by a PR, though PR #31 merged it.
   - Branch protection on `main`, the `intent` label, the `ANTHROPIC_API_KEY` decision, `REVIEW.md` tuning by 29 November 2026.
4. **Guard baseline:** re-record after any future release, with `./release.sh --after <n>`, and read every failure first.

## Rules that bit this session (keep them)
- A push to `main`, a release start, a publish, and a PR each need the owner's yes, one at a time.
- Suite edits in `tests/` are gated; ask first, one approval per edit.
- Never swap `tests/reinvention-kit.html` while a run is going.
- A stop-hook notice means local commits or release files still need committing and pushing to the designated branch. Ask before anything that rewrites history.

## How to resume
1. `git fetch origin main && git checkout -B main origin/main`.
2. `npm ci`, then `node build.js dummy.html`; it must print `(5 packs checked)` and tag `261026.235`.
3. Read the artifact by its URL before any publish, and compare the tag.
4. Verify with `npm run lint`, `npm run check` and the build, and paste the output.
