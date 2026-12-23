# Handoff: builder session, 25 October 2026, one hour each weekday

Read this first. It follows `handoff-2026-10-25-round-3.md`. Read `CLAUDE.md`, `README.md` and `CONTRIBUTING.md` before any work.

## Where the build stands
- **Live:** version 231 (261025.231) at https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto. No release since v231.
- **Branch:** `builder-b02dab4e`, from `main` at `fdbb5f2`. No pull request yet. The page changes on purpose, so the dummy build differs from the live page.
- **Records:** intent `docs/intent/261025-one-hour-weekday.md` and spec `docs/spec/261025-one-hour-weekday.md`, both Accepted 261025 by owner; plan `docs/plan/261025-one-hour-weekday.md`.

## What this change did
- **The panel:** 31 simulated coaches, one hour each weekday (`docs/project/coach-panel.md`). The first run gave 131 findings (`docs/project/coach-panel-261025-findings.md`). The second run is `docs/project/coach-panel-261025-rerun.md`.
- **The time model:** one hour a week for each card, split 30, 3, 18, 6 and 3 minutes. Week 0, the prep weeks and the closing week take one session of about one hour. The checkpoints take 40 minutes.
- **The interface:** today's card comes first on Today; Open on today's card goes to Today; the focus card lists the three things the week counts; the cross-card views read each card's own store.
- **The content:** five worktree sessions trimmed the five packs by JSON path, about 250 edits in all.
- **The loop:** `npm run check:hours` keeps every session inside one hour. The gate now asks before a write from inside `tests/` (incident `docs/incidents/261025-tests-gate-heredoc.md`).

## Review findings
The `reviewer` agent read the whole branch: `Findings: blocking=1 important=5 nit=9`. Each was fixed from a failing test first (`c1e5ebf`):
- Blocking: a skip-list entry in `tests/unit/data-check.js` weakened a check. It is gone; a test (`cert`) is exempt by its format, and every extra week must have one valid core target.
- Important: a test week claimed to fit the 18-minute budget, and a minimum week listed the core read (`5c33392`, suite `tests/one-hour-verify.js`). The tests gate still missed `cd tests/unit`, `||`, `pushd` and piped scripts (`d9655fe`, 209 hook cases). The fdpm prep 3 core needed three people (`76e292e`). "Eight conversations" and "LinkedIn, one hour a week" were left in five places (`76e292e`).
- Nits fixed: `tools/pack-edit.js` refuses inherited keys and bad pack names (`b14da49`); Week 0 in safety and fdpm names the card's hour; the ai no-code line works alone.
- Nits left open: `check:hours` misses forms such as "2-hour" or "75 minutes"; a reading slice over 18 minutes is counted as 18; the strip uses the open card's week for all five cards (with T13); the welcome note still comes before the day line.

## Open items, in order
1. Open the pull request when the owner asks, and link the plan.
2. After the merge, the owner decides on a release. The guard will differ on Today, Overview, Path and How it works. Read every difference before the baseline is recorded.
3. The `ai` card fits 2 of 8 walked weeks. Its checkpoints hold about 60 minutes of tasks under a 40-minute label. Trim them next, with a new panel run.
4. Write intents for the open themes: one calendar and one pause for five cards (T13, T14); scalable text, larger targets and keyboard order (T15); a new subject for Part 2 of `ai` (T17); "I can already show this" weeks (T18).
5. Today on a phone: the five-day strip pushes "Your hour this week" off the first screen.
6. The open items of `handoff-2026-10-25-round-3.md` still stand (branch protection, the `intent` label, the API key, `REVIEW.md` tuning by 29 November 2026).

## How to resume
1. Fetch with explicit refspecs: `git fetch origin main builder-b02dab4e`.
2. `npm ci`, then `node build.js dummy.html` (it must print `(5 packs checked)`).
3. A worktree session starts from `main`. Tell it the base commit, and have it move to that commit before any edit.
4. Verify with `npm run lint`, `npm run check` and `node build.js dummy.html`, and paste the output.
