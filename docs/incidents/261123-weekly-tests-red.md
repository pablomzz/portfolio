# Incident: the weekly full tests were red for four weeks

This is not a published page. It is the safety net under the published pages.

## What happened
- Live tag: `Reinvention Kit 261027.239` (unchanged)
- Time: from 23 November to 21 December 2026
- What a coach saw, or would have seen: nothing. Five weekly runs in a row failed before any suite started, so no test looked at the live version in that time.

## Times
- Detected: 2026-11-23T21:18Z
- Fix live: 2026-12-21T21:18Z
- Signal went to: GitHub issue #53, with one more comment each week

## Detected by
The workflow itself, 20 seconds after the first failure. It opened the issue and wrote on it four more times. Nobody opened it until the owner asked about the failing tests on 21 December. The fix then took 20 minutes from pull request to merge.

## Rollback
- Tag after the rollback: none needed
- Checked by reading the url: not needed

## Cause
GitHub moved `ubuntu-latest` to a new system, and the pinned Playwright cannot install its browser there. In the same weeks `ops/bands.yaml` watched the hours of a pull request. That number was fine, so the weekly check of the bands said that all was well.

## Loop entry
`docs/project/loop-learnings.md`, "261221: the browser jobs run on Ubuntu 24.04" and "261223: round 1, a problem that is found reaches the owner".

## Test or eval added
`evals/cases/signals-red-week-listed.json` and its twin, and `tools/signals.js --self-test`, which replays the real runs from `tools/fixtures/signals-261222.json`. The first red run is on the list on its first day.

## Status
Closed. Fixed in #54. Issue #53 is still open on GitHub and closes with the pull request of round 1.
