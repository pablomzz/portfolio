# Plan: the monthly tuning of REVIEW.md

## Intent
none: a small fix. The monthly tuning keeps `check:config` green and does not change what a coach does.

## Spec
none: the steps are the "## Tuning" section of `REVIEW.md`.

Skills: none
Prompt: fix the `check:config` failure on main: REVIEW.md was last tuned 57 days ago.

## Files to change, in order
1. `REVIEW.md`: record the tuning result and set `Last tuned: 261221`.
2. `tools/check-evals.js` and `tools/test-tools.js`: the fixed today for the config runs moves from 261025 to 261221. These pins follow the `Last tuned` date, or `config-ok` reads the new date as in the future.
3. `docs/project/loop-learnings.md`: a loop entry for what the tuning found.

## Risk and the test that covers it
- Risk: a new date with no real tuning would hide the check. The tuning reads every pull request opened since 261025 for a review tally line.
- Test: `node tools/check-config.js` fails on main with "REVIEW.md was last tuned 57 days ago". It must print `config check: ok` after the change.
- Removed callers: none. No code changes.

## Not in this change
No version bump, Version history entry, artifact publish or visual baseline. The built page gains this plan's name in its list of plans.

## How we will know
- Leading measure (read during the change): `npm run check` exits 0 on this branch.
- Lagging measure (read after the change lands): the CI `check` job passes on main.

## Status
Proposed
