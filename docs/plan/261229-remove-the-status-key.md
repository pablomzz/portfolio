# Plan: the portfolio loses the key to the rings, and the line about the owner on the first slide

## Intent
none: the owner asked to remove the text, with a picture of it, on 29 December 2026.

## Spec
The three words under "About me" (Published, Prototype, Decommissioned, with their rings) go away, in English and in Spanish. The ring of each icon stays. Each button still says the status of its project to a screen reader, and each slide and story still says it in words. The heading of the group "Decommissioned" stays.

The line above the title of the first slide, about the owner's job and workshops, goes away too, in both languages. The last slide and `#about` stay as they are.

Skills: none
Prompt: "remove this text", and then "remove this top text too"

## Files to change, in order
1. `apps/portfolio/smoke.js`: the two checks of the key become one that there is no key
2. `apps/portfolio/build.js`: the list of the key
3. `apps/portfolio/page.html`: the styles that only the key used
4. `apps/portfolio/README.md`
5. `apps/portfolio/start.json` and `apps/portfolio/start.js`: the line of the first slide

## Risk and the test that covers it
- Risk: a person who uses a screen reader loses the status of a project. Test: `the ring of each icon in the names shows the status, and the button says it in words`, which stays.
- Test: `the menu has no key to the rings` fails before the change and passes after it, in `npm run test:portfolio`.
- Removed callers: none.

## Not in this change
No version bump, no Version history entry and no artifact publish. The claude.ai pages keep the key until the next refresh of the portfolio.

## How we will know
- Leading measure (read during the change): the browser suite of the portfolio passes.
- Lagging measure (read after the change lands): the live page shows no key.

## Status
Proposed
