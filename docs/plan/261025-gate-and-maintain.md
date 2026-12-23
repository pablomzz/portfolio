# Plan: close the interpreter gap in the test gate, and record the Maintain read

## Intent
none: builder process only. No coach-facing change.

## Files to change, in order
1. `docs/plan/261025-gate-and-maintain.md`: this file, committed before the first source edit.
2. `tools/hook-gate.js`: a shell command that runs an interpreter with an inline script (`node -e`, `node --eval`, `python -c`, `python3 -c`, `perl -e`, `ruby -e`) and names a `tests/` path asks the owner. A command that runs a file, such as `node tests/unit/x.js`, or only names `tests/` in a plain argument, is not matched.
3. `docs/project/loop-learnings.md`: one new loop entry for this change. It records the playbook's Maintain stage and closing pages (35 to 58) as read, and corrects the stale 261025 lines by a new entry, not by editing the old ones (the README says old entries are not changed).

## Risk and the test that covers it
- Risk: a false ask on a normal inline script that mentions `tests/` only to read it. Accepted: the gate asks and does not block, so the owner answers in one line.
- Risk: the new pattern misses a form the old one caught. Covered by re-running every sample call from the before run.
- Test: pipe the same sample tool calls into `node tools/hook-gate.js` before and after the change, and paste both outputs in the pull request. Before: `node -e "fs.writeFileSync('tests/x.js','')"` is silent (the gap). After: it asks. Unchanged after: `bash tests/run.sh | tee run.out` is silent; `node tests/unit/<file>.js` is silent; `sed -i ... tests/...` still asks; a `src/` edit is silent.
- Risk: the loop entry names a path that does not exist. Covered by `npm run check` (`tools/check-loop.js`).

## Not in this change
- Version bump, Version history entry, artifact publish, and visual baseline: none needed. The built page does not change; `node build.js x.html && cmp x.html dummy.html` is the check.
- The claude.ai Project's Builder line (practice 24): it must be pasted from the Project, not from the repo.
- Old commit messages (`c9107eb`, `release-231`): history is not rewritten.

## Status
Proposed. Change to Accepted when the change is merged.
