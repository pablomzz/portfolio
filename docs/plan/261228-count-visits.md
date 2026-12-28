# Plan: count the visits of the site

## Intent
docs/intent/261228-count-visits.md

## Spec
none: the rules are at the top of `apps/reviews/visits.sql`, and `apps/reviews/visits-test.sql` has a line for each one.

Skills: none
Prompt: "Count now, show later"

## Files to change, in order
1. `apps/reviews/setup.sql` and `apps/reviews/test.sql`: one day for every caller
2. `apps/reviews/visits.sql`, `apps/reviews/visits-test.sql`, `apps/reviews/test.js` and `apps/reviews/http-test.mjs`: the rules and their tests
3. `apps/site/visits.js`, `apps/site/build.js` and `apps/site/smoke.js`: what the page sends, and when
4. `apps/portfolio/about.json` and `apps/portfolio/page.html`: what is saved, in both languages, and the size of the number
5. The READMEs, `docs/intent/261228-count-visits.md` and `docs/reviews/261228-count-visits.md`

## Risk and the test that covers it
- Risk: a visitor reads the numbers, or a script pushes them up.
- Test: `npm run check:reviews`, on a real Postgres.
- Risk: the count breaks the page or slows it down.
- Test: `npm run test:site` opens the page with no answer from the database.
- Removed callers: none

## Not in this change
The page on claude.ai, a chart of the visits, and where a visitor comes from.

## How we will know
- Leading measure (read during the change): both tests are green, and one real visit counts once.
- Lagging measure (read after the change lands): the visits of the 7 days after the site is shared, by project.

## Status
Proposed
