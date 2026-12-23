# Plan: test the gate's decisions, and check that the plan came first

## Intent
none: builder process only. No coach-facing change.

## Files to change, in order
1. `docs/plan/261025-config-checks.md`: this file, committed before the first source edit.
2. `tools/check-hook-gate.js` (new): runs `tools/hook-gate.js` on a fixed list of tool calls, each with the decision it must give (`ask` or `silent`), and exits 1 on any mismatch. The list holds the sample calls from the interpreter fix, plus an edit to a suite, an edit to `src/`, a release start, a push to `main`, and a push to another branch.
3. `tools/check-plan-order.js` (new): over the commits from the base branch to HEAD, finds the first commit that changes `src/`, `tests/` or `build.js`, and fails if no earlier commit added a file under `docs/plan/` other than `TEMPLATE.md`. It passes when there are no commits ahead of the base, and when the base is not present, and it says which of the two happened.
4. `package.json`: `check:hooks` and `check:plan` join the `check` chain.
5. `.github/workflows/ci.yml`: the `check` job checks out with `fetch-depth: 0`, so the base branch is present on a pull request.
6. `docs/project/loop-learnings.md`: one loop entry for this change.

## Risk and the test that covers it
- Risk: `check:plan` fails on a normal change that starts from a plan already on `main`. Covered by the rule: it checks only commits ahead of the base, so a plan merged earlier passes.
- Risk: `check:plan` cannot see the base in CI and passes silently. Covered by the step 5 checkout depth, and by the check printing that it skipped.
- Risk: the hook-gate list drifts from the gate. Covered: the list is the gate's contract, and a change to the gate's patterns must change the list.
- Test: `npm run check:hooks` passes on this change. Run against the gate before this change, the new interpreter cases fail, which is the failing-first proof for the list. `npm run check:plan` tested on a scratch branch with the plan commit after the first source commit (must fail) and before it (must pass).

## Not in this change
Version bump, Version history entry, artifact publish, and visual baseline: none needed. The built page does not change; `node build.js x.html && cmp x.html dummy.html` is the check.

## Status
Proposed. Change to Accepted when the change is merged.
