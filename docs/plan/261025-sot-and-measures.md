# Plan: name the record for each artifact, and state how a plan will be measured

## Intent
none: builder process only. No coach-facing change.

## Files to change, in order
1. `docs/plan/261025-sot-and-measures.md`: this file, committed before the first source edit.
2. `docs/project/README.md`: a new section, "Where each record lives". One row per artifact: the record in git, the copy in the claude.ai Project, and the link. The rule: the git record wins where the two differ.
3. `docs/plan/TEMPLATE.md`: a "How we will know" section before Status, with one leading and one lagging measure, as the playbook's "How to measure it" does.
4. `.github/pull_request_template.md`: one bullet, "How we will know", under Plan.
5. `docs/project/loop-learnings.md`: one loop entry for this change.

## Risk and the test that covers it
- Risk: the table names a path that does not exist, so a reader is sent nowhere. Covered: each path in the table is checked with `ls` before the commit, and the table names only files already in the repo or the claude.ai Project, marked as such.
- Risk: the template change makes plan files that predate it look incomplete. Covered: the section is added to the template only; existing plan files are not changed, as `docs/project/README.md` says for older records.
- Test: `npm run lint`, `npm run check` (its `check:loop` checks the new loop entry's paths), and `node build.js dummy.html` (prints `(5 packs checked)`). The plan-order check passes, since the plan commit comes first.

## Not in this change
Version bump, Version history entry, artifact publish, or visual baseline: none needed. The built page does not change.

## Status
Proposed. Change to Accepted when the change is merged.
