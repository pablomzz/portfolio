# Plan: Vaivén, Clarita la Cuenta and Dinner, Decided are decommissioned

## Intent
none: a change of status that the owner asked for on 29 December 2026.

## Spec
The portfolio shows Vaivén, Clarita la Cuenta and Dinner, Decided in the Decommissioned group, as it shows Movie picks and Coreuta: last, without their colour, and with no question on the first slide. Each one still opens. The "How it was built" page no longer names a next step for them. The pages of the three apps do not change. The claude.ai copy does not change.

Skills: none
Prompt: "Move Vaivén and Clarita la Cuenta to deccomisioned" and "Also move Diner Decided to Deccomisioned"

## Files to change, in order
1. `apps/portfolio/smoke.js`: the groups, the questions and the statuses
2. `apps/projects.json`: the status of the three, and their place before the other decommissioned ones
3. `apps/portfolio/start.json`: their questions leave
4. `apps/portfolio/stories/`: the last part of the three stories
5. The README of each of the three

## Risk and the test that covers it
- Risk: five decommissioned names take more room in the menu and push a name out of sight. Test: `a computer shows all the names`, in `npm run test:portfolio`.
- Test: `the names are in their groups, the decommissioned ones last` fails before the change and passes after it.
- Removed callers: none.
