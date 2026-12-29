# Plan: the key of the status rings goes below the names

## Intent
none: one change of the front page, asked by the owner on 28 December 2026.

## Spec
The key that says what each ring means stands below the last name of the list, on a computer and on a phone. All three statuses are in it at both sizes. Before this change a computer left out "Decommissioned", because the key stood above the names and pushed them down.

Skills: none
Prompt: "put this at the bottom" (with a picture of the key)

## Files to change, in order
1. `apps/portfolio/smoke.js`: the case for the place of the key, which fails first
2. `apps/portfolio/build.js` and `apps/portfolio/page.html`: the key after the last name
3. `apps/portfolio/README.md`: where the key is

## Risk and the test that covers it
- Risk: a computer no longer shows all the names in its window.
- Test: `npm run test:portfolio` asks for all the names in the window.
- Removed callers: none

## Not in this change
The merge and the publish, which wait for the owner and for pull request 64.

## How we will know
- Leading measure (read during the change): the case fails before the change and passes after it.
- Lagging measure (read after the change lands): the owner sees the key where they asked for it.

## Status
Proposed
