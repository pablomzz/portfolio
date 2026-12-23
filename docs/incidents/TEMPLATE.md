# Incident: <short title>

Copy this file to `docs/incidents/<yymmdd>-<short-name>.md` when a published page is wrong, or a release step fails after publishing. Write it on the day, in plain words.

## What happened
- Live tag: (for example `Reinvention Kit 261025.232`)
- Time: (date and time in Córdoba)
- What a coach saw, or would have seen:

## Times
Write each time in UTC, to the minute, such as 2026-12-23T03:00Z. `tools/flow.js` reads these lines, and `npm run check:flow` fails when one is missing.
- Detected: 
- Fix live: (the time, or the word open)
- Signal went to: (where the first sign of the problem landed: a chat with the owner, an issue, a note)

## Detected by
Who or what found it: a suite, the guard, a read of the url, or a coach.

## Rollback
- Tag after the rollback: 
- Checked by reading the url: yes or no, and when.

## Cause
What went wrong, and why the checks did not stop it.

## Loop entry
The heading of the entry in `docs/project/loop-learnings.md` that records this incident.

## Test or eval added
The file in `evals/cases/` or `tests/` that now fails if this happens again.

## Status
Open. Change to Closed when the test or eval is merged.
