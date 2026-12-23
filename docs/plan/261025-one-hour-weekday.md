# Plan: the kit for coaches with one hour each weekday

## Intent
`docs/intent/261025-one-hour-weekday.md` (Accepted 261025 by owner).

## Spec
`docs/spec/261025-one-hour-weekday.md` (Accepted 261025 by owner). It names the same intent. The evidence is `docs/project/coach-panel-261025-findings.md`.

Skills: plain-english@5001395, security@2e182ef, release@2e182ef
Prompt: "Simulate the kit with 31 coaches who have one hour each weekday, and improve its UI, structure and content for them; the feedback goes into the loop."

## Files to change, in order
1. Records, one stage per commit: `docs/project/coach-panel.md`, `docs/intent/261025-one-hour-weekday.md`, `docs/project/coach-panel-261025/*.md`, `docs/project/coach-panel-261025-findings.md`, `docs/spec/261025-one-hour-weekday.md` and this file.
2. Suites first (R1 to R8; they fail on the old page): `tests/commitverify.js`, `tests/ui-shell-verify.js`, `tests/part-start-words-verify.js`, `tests/part-transitions-verify.js`, `tests/expfix-verify.js`, `tests/weekday-strip-verify.js`, and `tests/run.sh` (it links the browser even when `PLAYWRIGHT_BROWSERS_PATH` is set).
3. The guardrail, also first (R10): `tools/check-hours.js` (new, with its self-test, failing on the old packs), `package.json`.
   Added during the build: the gate missed the suite edit in step 2, so the incident and its fix come here, test first: `docs/incidents/261025-tests-gate-heredoc.md` (new), `tools/check-hook-gate.js`, `evals/cases/gate-tests-heredoc-asks.json` (new), `evals/cases/gate-tests-cd-read-silent.json` (new), then `tools/hook-gate.js`.
4. The tool for pack edits (R9): `tools/pack-edit.js` (new), with its self-test in `package.json`.
5. The loop and the shared views (R1, R2, R4 to R8, R11): `src/data/40-loop.js`, `src/data/70-board.js`, `src/app/02m-model.js`, `src/app/04o-overview.js`, `src/app/05-today.js`, `src/app/06-path.js`, `src/app/17-how-it-works.js`, `src/app/20-advisory-board.js`.
6. The shared pack wording, all five packs in one commit (R3, R8): `src/packs/*.json`.
7. Each card's own content, five worktree sessions in parallel, one pack each (R9): `src/packs/aen.json`, `src/packs/safety.json`, `src/packs/atl.json`, `src/packs/ai.json`, `src/packs/fdpm.json`. They are merged one by one. `tools/copy-baseline.json` changes only to get shorter.
7b. Fixes from the second panel run, and the suites that read the changed text (added during the build): `tests/parts-verify.js`, `tests/placement-and-scores-verify.js`, `tests/plr-smoke.js`, `tests/reports-verify.js`, `tests/solo-ideas-verify.js`, `tests/unit/data-check.js`, `tests/one-hour-verify.js` (new, from the review), then `src/app/10-field.js`, `src/app/02s-social.js`, `src/app/18-reports.js`, `src/data/86-reviewers.js` and the packs again.
8. The loop (R12): `docs/project/coach-panel-261025/rerun/*.md` (the second panel run's three reports), `docs/project/coach-panel-261025-rerun.md` (new, the second panel run), `docs/project/loop-learnings.md`, `docs/project/handoff-2026-10-25-one-hour.md` (new), `docs/project/README.md`, `CLAUDE.md` (the browser note in Cloud sessions).

Steps 2 to 6 run in this session, in order. Step 7 splits by file, so its five sessions run at once. Then the `verifier` runs the checks, and the `reviewer` reads the whole branch.

## Risk and the test that covers it
- Risk: the cross-card fix reads a store with a broken or old shape and stops the page. Test: `tests/weekday-strip-verify.js` ticks a core target in `aen`, opens `safety`, and expects the Monday row to read Done; a planted broken store must still render the strip.
- Risk: the one-hour level breaks saved data that names the old level. Test: `tests/commitverify.js` checks that a saved old level reads as the one-hour week, and that the split is 30, 3, 18, 6 and 3 minutes.
- Risk: a pack still promises more than one hour after the change. Test: `npm run check:hours` fails before steps 5 and 6, and passes after them.
- Risk: a pack edit breaks a pack's shape or its Library ids. Test: `node build.js dummy.html` prints "(5 packs checked)", and `npm run check:data` passes, after each of the five merges.
- Risk: new text breaks the plain-English rule. Test: `node tools/check-copy.js` with no new baseline entry.

## Not in this change
The version bump, the Version history line, the release, the publish to the live artifact and the guard baseline. The page changes, so the owner decides on a release after the pull request merges.

## How we will know
- Leading measure (read during the change): `npm run check:hours` goes from failing to 0 findings, and the second panel run counts how many walked weeks fit in 60 minutes (about 10 of 44 before).
- Lagging measure (read after the change lands): after a release, the next full panel run, and later real coaches' timings, show at least 35 of 44 walked weeks fitting in one hour.

## Status
Accepted 261025 by owner, PR #31
The owner accepted the spec in chat on 261025. This plan carries it out. The pull request is #31.
