# Plan: Movie picks joins the portfolio, decommissioned

## Intent
none: an older page of the owner gets a place in the portfolio, with no change to what a coach does. The owner asked on 28 December 2026: "Add the movies one to the portfolio but put it as decommissioned".

## Spec
- A new project, `apps/movie-picks/`: a board where a small group of friends recommends films. It has the look and the actions of the owner's private page.
- The private page keeps the picks of real people in a database. Nothing from that database comes here: no name, no pick, no note, and no link to that page.
- This copy starts with an example. Its friends, their notes and their marks are made up, and the page says so. The films are real.
- What a visitor adds or marks stays in their browser. The page asks claude.ai for nothing, so it also opens on the site.
- A visitor edits and deletes only their own picks. The last deletion can be undone.
- `status` is `decommissioned`. It stands in the last group, beside Coreuta, and its texts say that it gets no new work.
- English and Spanish, as every project.

Skills: none
Prompt: the owner's message of 28 December 2026

## Files to change, in order
1. `apps/movie-picks/`: `source/index.html`, `build.js`, `cases.json`, `CLAUDE.md`, `README.md`
2. `apps/portfolio/smoke.js` and `apps/quality-smoke.js`: the group of two, and what only a browser can show
3. `apps/projects.json`, `ops/projects.json`, `apps/languages/build.js` and the Spanish texts
4. `apps/portfolio/`: the width from which the bar shows all the names (`page.html`), story, look, font, pictures, `saved.js`, `STUDIO.md`
5. `apps/site/site.json`, `apps/check-pages.js`, `apps/reviews/visits.sql` and its test
6. `README.md`, `apps/README.md`, `docs/sdlc/breaks.md`, and the review in `docs/reviews/`

## Risk and the test that covers it
- Risk: a name or a pick of a real person gets into a public repository.
- Test: a case reads the example and allows only the made-up friends. Another one refuses the address and the database of the private page.
- Risk: a visitor loses a pick, or damaged data stops the page.
- Test: `node tools/project.js movie-picks`, and `npm run test:quality -- movie-picks` in a browser.
- Removed callers: none

## Not in this change
The merge, the publish on claude.ai, and the new name in the live table of visits. The private page of the owner stays as it is.

## How we will know
- Leading measure (read during the change): each check of the pull request is green.
- Lagging measure (read after the change lands): the next decommissioned project joins the group with no change to a test of the group.

## Status
Proposed
