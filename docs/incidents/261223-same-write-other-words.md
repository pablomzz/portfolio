# Incident: the gate missed the same write in other words

## What happened
- Live tag: none. This is a gap in the build process, and no page was wrong.
- Time: 23 December 2026, 00:25 in Córdoba.
- What a coach saw, or would have seen: nothing. An agent could change a suite or a hook with no question to the owner. We know of no case where one did.

Fresh readers looked at our old pull requests, with no memory of what came later. They tried other ways to say the same command. Twenty ways to write into `tests/` or into a guardrail passed in silence. The first repair closed those, and the next reader found forty-four more. Examples are `perl -pi`, a quoted path, `rm -rf tests`, `$(rm ...)` and an edit in a worktree. The secret scan also missed a password with no quotes.

## Times
- Detected: 2026-12-23T03:25Z
- Fix live: 2026-12-23T18:24Z
- Signal went to: this work, in a report to the owner

## Detected by
A reader that did not write the change, in the test of the reviewer (`evals/reviews/`).

## Rollback
- Tag after the rollback: none needed.
- Checked by reading the url: no page changed.

## Cause
The gate had a list of the commands that write. This was the fourth time that a review found one more command: see `docs/incidents/261025-tests-gate-heredoc.md` and the pull requests #23, #31 and #58. Each fix added one more pattern to the list.

## Loop entry
"261223: round 3, a review that catches our own past mistakes"

## Test or eval added
The cases in `tools/check-hook-gate.js`, and the evals `gate-tests-unknown-writer-asks` and `secrets-env-file-found` with their twins. The rule is now the reverse: a command that names `tests/` asks, unless its program is on a short list of readers. `tools/hook-after.js` also compares the guarded files after each command, so a write in words that nobody thought of is seen too.

## Status
Closed
