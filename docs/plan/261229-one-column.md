# Plan: the decommissioned projects are in one column

## Intent
none: a small change of layout that the owner asked for on 29 December 2026.

## Spec
On a computer, the decommissioned projects are listed in one column, as the other groups are. They keep their smaller icons and show their names alone. A computer window 900 pixels high still shows every name. In a lower window, the end of the list is below the bottom edge and a scroll shows it. A phone does not change.

Skills: none
Prompt: "When listing the decommissioned projects, do them in one column as the rest."

## Files to change, in order
1. `apps/portfolio/smoke.js`: the checks
2. `apps/portfolio/page.html`: the list, and the height of a name
3. `apps/portfolio/README.md`
4. `apps/quality-smoke.js`: added after CI ran. The check of a reload waited a fixed time after each press and failed twice on a slow run, so it now waits for the new slide.

## Risk and the test that covers it
- Risk: the longer list pushes a name out of sight. Test: `a computer 900 pixels high shows all the names`, and at 800 pixels the names above the decommissioned ones.
- Test: `the decommissioned names are in one column` fails before the change and passes after it.
- Removed callers: none.
