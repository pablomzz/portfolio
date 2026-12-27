# Plan: a failed suite says so, and no suite turns red because time goes by

## Intent
none: a repair of the tests. No page changes.

## Spec
Written here, because the change is small. Three repairs in `tests/`, and the owner approved the edits there:

- `tests/run.sh` ended with 0 when a suite failed. The run on GitHub read its last line instead, but `npm test` on a computer looked green. `tests/evidence-label-verify.js` had the same fault one level down: it counted its failures and always ended with 0.
- `tests/unit/data-check.js` joined the packs and the data scripts in its own way. So it did not know the list of documents, which the page has. It now uses `tools/assemble.js`, as the build does.
- Every suite was read for a date that ages, and three have one. Two save a plan that starts on 5 October 2026 and use the real clock: `weekday-strip-verify` and the second part of `help-tour-stamps-verify`. The twelve weeks of that plan end on 27 December 2026, and from the next day Today no longer shows what the two look at. `help-tour-stamps-verify` is part of the check `browser-tests`, which every pull request needs. The third, `evidence-label-verify`, reads the label of a Library item that was checked in September 2026. A check counts as old after 183 days, from March 2027.

Skills: none
Prompt: none

## Files to change, in order
1. `tools/test-tools.js`: three tests that are red first.
2. `tests/run.sh`, `tests/evidence-label-verify.js`: the exit code.
3. `tests/unit/data-check.js`: the shared join.
4. `tests/weekday-strip-verify.js`, `tests/help-tour-stamps-verify.js`, `tests/evidence-label-verify.js`: a clock in October 2026.
5. `docs/building.md`: what `npm test` needs in a fresh clone.
6. `docs/project/loop-learnings.md`, `docs/reviews/261226-tests-that-say-red.md`: what we learned, and the review.

## Risk and the test that covers it
- Risk: a check gets weaker. Test: no line that compares anything changes. `data-check` prints the same lines as before, and still finds a pack with a fault.
- Risk: a run on GitHub stops before it says which suite failed. Test: the steps keep the log and the list, because they run when a step fails.
- Risk: `npm test` in a fresh clone ends with 1, because the visual guard has no baseline there. It said so before too, and nobody saw it. Test: `none: a text`. `docs/building.md` names `npm run test:quick`.
- Risk: the next fixed date. Test: the new test in `tools/test-tools.js` names a suite with a fixed start, or a fixed check, and no clock.
- Removed callers: the folder that `data-check` took as an argument. Nothing used it.

## Not in this change
Version bump, Version history entry, publish and visual baseline: none.

## How we will know
- Leading measure (read during the change): the three new tests are red on the old files. Source: `npm run test:tools`.
- Lagging measure (read after the change lands): the weekly Full tests of Monday 28 December 2026 are green. Source: GitHub.

## Status
Accepted 261226 by owner
