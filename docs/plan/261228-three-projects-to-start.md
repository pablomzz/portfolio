# Plan: the owner chooses the three projects of the first slide

## Intent
none: one change of the front page, asked by the owner on 28 December 2026.

## Spec
Until this change the three cards of the first slide were the projects of "AI at work".

1. The three cards are AI Coach Kit, Survival Kit and Noche de los Museos, in the order that the owner gave.
2. AugenLoop Toolkit and AI-Native SDLC keep their questions. They come first in the list below the cards. In the list of names, both stay under "AI at work".
3. The title of the list below the cards names work and daily life, because it has both.
4. The three ids are in `start.json`, so another choice is one line. The build stops when an id is no project, is there twice, or is decommissioned.

Skills: plain-english@1a7189f
Prompt: "in the start here I would like these three projects highlighted instead of the current ones: AI Coach Kit, Survival Kit, Noche de los Museos"

## Files to change, in order
1. `apps/portfolio/smoke.js` and `apps/quality-smoke.js`: the three cards, the other questions, and the pictures that a phone loads. The next slide is AugenLoop Toolkit, which has no card, so its picture is a fourth one
2. `apps/portfolio/start.json` and `apps/portfolio/start.js`
3. `apps/portfolio/README.md`

## Risk and the test that covers it
- Risk: a longer question pushes the third card below the first screen of a phone.
- Risk: a project for work is on no part of the first slide.
- Risk: the check for a hole in a picture counted the 4 px border below it, so a picture that fits exactly failed. It measures inside the border.
- Test: `npm run test:portfolio`, "where to start". It fails before the change.
- Removed callers: none

## Not in this change
The groups and the order of the names, the merge, and the publish on claude.ai.

## How we will know
- Leading measure (read during the change): the first screen of a phone and of a computer shows the three questions.
- Lagging measure (read after the change lands): how many visits of the site open each of the three projects.

## Status
Proposed
