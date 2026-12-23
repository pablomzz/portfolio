# Plan: close the two gaps in the test-edit gate

## Intent
none: small fix to a tool. No coach-facing change.

## Files to change, in order
1. `docs/plan/261025-test-gate.md`: this file, committed before the first source edit.
2. `tools/hook-gate.js`:
   - A new file under `tests/` asks the owner, not only an existing file. The `existsSync` check goes.
   - A shell command that writes into `tests/` asks the owner: a redirect into `tests/`, `sed -i`, `perl -i`, `tee`, `cp`, `mv`, `rm`, `truncate` or `patch` with a `tests/` path. A command that only runs a suite, such as `bash tests/run.sh | tee run.out`, does not ask, because `tee` writes to `run.out`, not to `tests/`.
3. `docs/project/loop-learnings.md`: a loop entry for the change, with the check it names.

## Risk and the test that covers it
- Risk: a write to `tests/` through a form the patterns do not cover, such as `node -e` or `python -c` writing a file. Not closed here; it is named in the loop entry as open.
- Risk: a false ask on a normal command. Covered by checking that the suite-run command and a read of `tests/` do not ask.
- Test: pipe sample tool calls into `node tools/hook-gate.js` and check each output: a new `tests/` file asks; an existing one asks; a `sed -i tests/...` asks; `bash tests/run.sh | tee run.out` is silent; a `src/` edit is silent. Run before and after the change, and paste both in the PR.
- The gate is not a block: it keeps the owner's "ask" design, as CONTRIBUTING and `hook-gate.js` describe.

## Not in this change
Version bump, Version history entry, artifact publish, and visual baseline: none needed.

## Status
Proposed. Change to Accepted when the change is merged.
