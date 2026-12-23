# Incident: a suite edit passed the tests gate without asking the owner

This was not a published page. It was a gate that let a change through without asking, so it is recorded with the same parts.

## What happened
- Live tag: `Reinvention Kit 261025.231` (unchanged; nothing was published)
- Time: 25 October 2026, about 18:58 in Córdoba
- What a coach saw, or would have seen: nothing. The owner did not see the question that `CLAUDE.md` promises before a suite edit. Six files in `tests/` changed: the time wording only, and no check was removed.

## Times
- Detected: 2026-10-25T21:58Z
- Fix live: 2026-10-26T10:47Z
- Signal went to: the builder session, and the chat with the owner

## Detected by
The builder session, which expected the gate to ask and read the hook log. The log line says `"decision":"allow"` for the command.

## Rollback
- Tag after the rollback: none needed. The owner read the diff in chat and approved the edits.
- Checked by reading the url: not needed; the page did not change.

## Cause
The command was `cd .../tests && python3 - <<'EOF' ... EOF`, with the file names relative to `tests/`. `tools/hook-gate.js` matched a write into tests only when a `tests/` path came right after the writer (a redirect, `sed -i`, `cp` and the like), or when an inline `-e` or `-c` script named `tests/`. A script read from stdin or a heredoc, or any write after `cd tests`, matched none of these. No hook case covered a command that first moves into `tests/`.

## Loop entry
`docs/project/loop-learnings.md`, "261025: one hour each weekday, from a panel of 31 simulated coaches".

## Test or eval added
`evals/cases/gate-tests-heredoc-asks.json` with its twin `evals/cases/gate-tests-cd-read-silent.json`, and seven new cases in `tools/check-hook-gate.js`.

## Status
Closed. The evals merged with #31 on 26 October. This line still said Open until 23 December: nothing read it.
