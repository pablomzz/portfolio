# Plan: a check that no dated file is ahead of the Córdoba date

## Intent
none: process only. The change adds a check under `tools/`; no page, card or coach-facing text changes.

## Spec
none: a small check, written here. It must read the date in Córdoba time (America/Argentina/Cordoba), never the session clock or UTC, and fail when a dated name is later than today there.

Skills: none
Prompt: none

## Files to change, in order
1. `tools/check-dates.js` (new): reads the Córdoba date (`TODAY` overrides it, for tests), then fails when a `yymmdd` prefix in `docs/intent`, `docs/spec`, `docs/plan` or `docs/incidents` is later than today, or when the newest dated Version history entry (`src/data/87-releases.js`, `d:"yyyy-mm-dd"`) is later than today.
2. `package.json`: adds `check:dates` and puts it in the `check` chain.
3. `docs/project/handoff-2026-10-26-release-237.md`: item 1 marked done, with the PR.

## Risk and the test that covers it
- Risk: a false failure on a real day, if the Córdoba date is read wrong. Test: run with `TODAY=261026` (passes), and with a planted future name, `docs/plan/261027-x.md` in a temporary copy, and `TODAY=261026` (must fail).
- Risk: the check reads the session clock by mistake. Test: the code reads only `TZ=America/Argentina/Cordoba` and `TODAY`; no `new Date()` without that zone.
- Removed callers: none.

## Not in this change
Version bump, Version history entry, artifact publish, guard baseline. This is a process change: its loop entry follows in the next release.

## How we will know
- Leading measure: `npm run check:dates` passes on this branch, and fails on the planted future name.
- Lagging measure: a future-dated file is caught before it is committed.

## Status
Proposed
