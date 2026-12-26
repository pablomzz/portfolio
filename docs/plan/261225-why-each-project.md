# Plan: the front page says why each project is there

## Intent
`docs/intent/261225-why-each-project.md`

## Spec
Written here, because the change is one view, the front page:
1. Each project has `idea` in `apps/projects.json`, in English and in Spanish: one or two sentences, taken from its story. The slide shows it under the line, also on a phone.
2. The build stops when an idea is missing, or has more than 30 words.
3. The first slide says, after the introduction and above "Start here", that every project can be opened and that each one shows how it was built.
4. Noche de los Museos is the last project, here and in the README.
5. A printed page has the ideas too.
6. Below 900 pixels, the row of slides is as high as the slide that shows. The picture of a project keeps the part that `phone` names, at its own size.
7. After a swipe from far down the first slide, the page goes up to the new slide. A person who walks along the names stays there.
8. Below 900 pixels, "Start here" has one more line, "All the projects". It goes to the names.
9. The line of the Reinvention Kit names its readers, and its first step is the choice of a plan. Nothing inside the kit changes.

- Content: plain English. Spanish has "vos" and names no gender.
- UX: WCAG 2.2, levels A and AA, and `apps/portfolio/STUDIO.md`.

Skills: none
Prompt: the two messages of the owner on 25 December, named in the intent

## Files to change, in order
1. `apps/portfolio/smoke.js`: the tests.
2. `apps/portfolio/build.js`, `apps/portfolio/about.js`, `apps/portfolio/about.json`, `apps/portfolio/page.html`, `apps/projects.json`: the slides.
3. `README.md`, `apps/portfolio/README.md`: the order and the new field.
4. `docs/project/loop-learnings.md`, `docs/reviews/261225-why-each-project.md`, `docs/intent/261225-why-each-project.md`: the records.

## Risk and the test that covers it
- Risk: one more text pushes the picture off a small screen. Test: the pictures in `apps/portfolio/smoke.js`, at each width, and the new test of the ideas.
- Risk: the row changes its height in the middle of a swipe, and the slide jumps. Test: the swipes, turns and sizes in `apps/portfolio/smoke.js`, which stay as they are.
- Risk: an idea says more than its story. A reader with a fresh context compares each one.
- Removed callers: none

## Not in this change
Version bump, Version history entry and visual baseline: none. The publish of the portfolio waits for the owner.

## How we will know
- Leading measure (read during the change): the new tests are red before the change and hold after it.
- Lagging measure (read after the change lands): a person who saw two everyday projects can say why they are in the portfolio.

## Status
Proposed
