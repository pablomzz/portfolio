# Plan: About me stands apart from the list of projects

## Intent
none: a small visual change that the owner asked for on 29 December 2026.

## Spec
In the menu of the first screen, "About me" has a line and more space above it, so it does not read as one more project. On a phone and on a computer, in both themes and both languages. No text is added or changed. The claude.ai pages do not change.

Skills: none
Prompt: "I would like that the about me gets a bit more separated below from the list of projects, like more easily distinguished, separated."

## Files to change, in order
1. `apps/portfolio/smoke.js`: the check
2. `apps/portfolio/page.html`: the line and the space
3. `apps/portfolio/README.md`

## Risk and the test that covers it
- Risk: on a low computer screen, the space pushes a name out of sight. Test: `a computer shows all the names`, in `npm run test:portfolio`.
- Test: `About me stands apart from the projects, with a line above it` fails before the change and passes after it.
- Removed callers: none.

## Not in this change
No version bump, no Version history entry and no artifact publish.

## How we will know
- Leading measure (read during the change): the browser suite of the portfolio passes.
- Lagging measure (read after the change lands): on the live page, About me is set apart.

## Status
Proposed
