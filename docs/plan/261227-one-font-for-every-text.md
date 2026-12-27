# Plan: every text of the portfolio is in one font

## Intent
`docs/intent/261227-one-font-for-every-text.md`

## Spec
Written here, because the change is one step of the build:
1. `apps/portfolio/studio/text.js` lists the text fonts of each project. The build puts Inter in the place of those names, in the HTML, CSS and JavaScript of the project. So a drawing on a canvas gets it too.
2. The same step takes the old text fonts out of each Google Fonts link, and adds one link for Inter. The page does not wait for it.
3. A short sentence in the slanted serif face becomes upright Inter: the parts `quiet` and `close` of the studio, and the sentences that a project has of its own. A title and a name keep their face.
4. Inter has taller small letters than the old fonts of Coreuta and of the museum map. There `font-size-adjust` makes it a little smaller, so the screens keep their shape.
5. The build stops when a project is not in the list, or when an old text font is still named after the step.

- Content: no text changes.
- UX: WCAG 2.2, levels A and AA, and `apps/portfolio/STUDIO.md`. Rule 2 of that file changes: the title has the serif face, and every sentence has Inter.

Skills: none
Prompt: "I would like then 'inter' for everyone" (the owner, 27 December)

## Files to change, in order
1. `apps/portfolio/studio/text-check.js`, `package.json`, `tools/check-all.js`, `apps/portfolio/smoke.js`: the tests.
2. `apps/portfolio/studio/text.js`, `apps/portfolio/build.js`, `apps/portfolio/pictures.js`: the step.
3. `apps/portfolio/studio/parts.css`, `apps/portfolio/studio/projects/*.js`, `apps/portfolio/page.html`: the sentences.
4. `apps/portfolio/pictures/*.jpg`: the pictures of the slides, taken again.
5. `apps/portfolio/STUDIO.md`, `apps/portfolio/README.md`, `docs/project/loop-learnings.md`: the records.

## Risk and the test that covers it
- Risk: a wider font cuts a word in a dense place, such as a job card, a tab or a table. Test: the same screens before and after, at 390 and 1280 pixels, compared for cut texts, and `apps/quality-smoke.js` at 320 pixels.
- Risk: a font comes back with a new project. Test: `npm run check:text`.
- Risk: the change of a name breaks a script. Test: `npm run test:portfolio` and `npm run test:quality`.
- Removed callers: none

## Not in this change
Version bump, Version history entry and visual baseline: none. The own pages of the projects keep their fonts. The publish of the portfolio waits for the owner.

## How we will know
- Leading measure (read during the change): `npm run check:text` is red before the change and holds after it.
- Lagging measure (read after the change lands): the owner reads every project in one font.

## Status
Proposed
