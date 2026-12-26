# Plan: the first look at each project

## Intent
`docs/intent/261225-marketing-view.md`

## Spec
Written here, because the change is one view of the front page and one view of the kit:
1. Below 900 pixels, the row of slides is as high as the slide that shows. The picture of a project keeps the part that `phone` names, at its own size.
2. After a swipe from far down the first slide, the page goes up to the new slide.
3. Below 900 pixels, the list "Start here" has one more line, "All the projects". It goes to the names, which stand far below on a phone.
4. In the kit, a person with no plan and nothing begun finds "Choose your plan" as the title of the Overview, with who the kit is for and what it takes. The plans come first, and the eight steps after them.
5. Each plan card says what its first twelve weeks aim for, in place of the names of its three parts. This is for every coach.
6. With no plan and nothing begun, the top of the kit shows no weeks, no dates and no count of what is due. They belong to a plan that nobody chose.
7. A first plan opens on Today, where the two quick steps are. Later choices open as before.
8. The slide of the kit names its readers, its first step is the first step in the kit, and its picture shows the plans.

- Content: plain English, 25 words or fewer in a sentence. Spanish has "vos" and names no gender.
- UX: WCAG 2.2, levels A and AA, and `apps/portfolio/STUDIO.md`.

Skills: none
Prompt: the message of the owner on 25 December, named in the intent

## Files to change, in order
1. `apps/portfolio/smoke.js`, `apps/quality-smoke.js`, `apps/kit/cases.json`: the tests.
2. `apps/portfolio/page.html`, `apps/portfolio/about.js`, `apps/portfolio/about.json`: the slides.
3. `apps/kit/build.js`, `apps/kit/texts.js`, `apps/kit/page.js`, `apps/kit/page.css`, `apps/portfolio/studio/projects/reinvention-kit.js`: the first visit of the kit.
4. `apps/projects.json`, `README.md`, `apps/languages/texts/reinvention-kit.es.json`: the texts.
5. `apps/portfolio/pictures.js`, `apps/portfolio/pictures/`: the picture of the kit in two languages.
6. `apps/kit/CLAUDE.md`, `apps/portfolio/README.md`, `docs/project/loop-learnings.md`, `docs/reviews/261225-marketing-view.md`, `docs/intent/261225-marketing-view.md`: the records.

## Risk and the test that covers it
- Risk: a coach with progress is taken for a new one. Test: a case of the kit with a plan, a tick, a typed profile and a chosen date.
- Risk: the row changes its height in the middle of a swipe, and the slide jumps. Test: the swipes, turns and sizes in `apps/portfolio/smoke.js`, which stay as they are.
- Risk: a promise says more than the plan. A reader with a fresh context compares each one with its source.
- Removed callers: none

## Not in this change
Version bump, Version history entry and visual baseline: none. The kit's own page and the publish of the portfolio wait for the owner.

## How we will know
- Leading measure (read during the change): the new tests are red before the change and hold after it.
- Lagging measure (read after the change lands): the owner shows the kit to a coach, and the coach says what it is without help.

## Status
Proposed
