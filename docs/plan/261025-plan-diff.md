# Plan: the plan's file list and measures are checked, as warnings

## Intent
none: builder process only. No coach-facing change.

## Files to change, in order
1. `docs/plan/261025-plan-diff.md`: this file, committed before the first source edit.
2. `tools/check-plan-diff.js` (new): for each plan file added on the branch, reads its "Files to change" list and its two measure lines. It warns when a file changed on the branch (outside `docs/plan/`) is not on the list, when a measure line is empty, or when a plan has no "How we will know" section. It always exits 0, so it only warns.
3. `package.json`: `check:plan-diff` joins the `check` chain.
4. `docs/project/loop-learnings.md`: one loop entry for this change.

## Risk and the test that covers it
- Risk: the warnings become noise, and reviewers stop reading them. Covered by a scratch branch with one unlisted file and one empty measure: exactly those two warnings appear, and nothing else.
- Risk: a plan lists a path in prose, not in backticks, so it is not read. Covered: the check reads only backticked paths in the list, and the template shows that form.
- Risk: the check fails the build. Covered by the exit code, which is 0 on every path, and by running it with a missing base, which prints a skip note.
- Test: `npm run check:plan-diff` on this branch (its own plan lists every file, so no warnings), and on a scratch branch as described above. `npm run lint`, `npm run check` and `node build.js dummy.html` (5 packs checked) must pass.

## Not in this change
Version bump, Version history entry, artifact publish, or visual baseline: none needed. The built page does not change.

## How we will know
- Leading measure (read during the change): the scratch branch gives the two expected warnings and no others.
- Lagging measure (read after the change lands): over the next five pull requests, the number of plan-diff warnings that a reviewer had to explain in the PR, which should be zero or fewer than the warnings raised.

## Status
Proposed. Change to Accepted when the change is merged.
