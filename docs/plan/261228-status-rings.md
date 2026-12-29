# Plan: the ring of an icon shows the status

## Intent
docs/intent/261228-project-status.md

## Spec
none: a small addition to an accepted idea. In the names, a closed ring means published, a dashed ring means prototype, and a grey ring with a line through it means decommissioned. A line under the names says so. The shape carries the meaning, not only the colour. A person who hears the page gets the status in words. The icon of a slide has the same ring.

Skills: none
Prompt: "mark these three as prototypes. also augen loop mark it as prototype. is there a way to put something around the icon to easily see which are published, which proto and which decomissioned?"

## Files to change, in order
1. `docs/intent/261228-project-status.md`: what the owner chose
2. `apps/portfolio/smoke.js`: the cases, which fail first
3. `apps/projects.json`: AugenLoop Toolkit, Roleplay Academy, Vaivén and Clarita la Cuenta are prototypes
4. `apps/portfolio/build.js`, `apps/portfolio/page.html` and `apps/portfolio/README.md`: the rings and their key

## Risk and the test that covers it
- Risk: the list gets higher, and a computer no longer shows all the names.
- Test: `npm run test:portfolio` asks for all the names in a window 800 pixels high.
- Risk: a ring is too weak to see, or shows only by colour.
- Test: `npm run test:portfolio` compares the style of the three rings, and `npm run test:quality -- portfolio` runs axe in light and dark.
- Removed callers: none

## Not in this change
The merge and the publish, which wait for the owner and for pull request 58.

## How we will know
- Leading measure (read during the change): the new cases fail before the change and pass after it.
- Lagging measure (read after the change lands): the owner reads the status of a project from the list, without opening it.

## Status
Proposed
