# Plan: ratings for Vaivén, on a site of its own

## Intent
docs/intent/261228-ratings-and-a-site.md

## Spec
none: the rules of the box are in `apps/reviews/README.md`, and each one has a test.

Skills: none
Prompt: "I want to have the possibility for users to leave ratings-comments on tools like in vaiven", for the whole portfolio

## Files to change, in order
1. `apps/reviews/`: the table and its rules, the box, where it goes in Vaivén, a stand-in for previews, and the tests
2. `apps/site/`: the build for GitHub Pages, with Vaivén alone, and its browser test
3. `.github/workflows/site.yml`, `.github/workflows/reviews-awake.yml`, `.github/workflows/reviews-live.yml` and `.github/workflows/ci.yml`, and the scheduled one in `ops/signals.json`
4. `docs/intent/261228-ratings-and-a-site.md`, `docs/reviews/261228-ratings-and-a-site.md`, `package.json`, `tools/check-all.js` and `docs/building.md`: the new check
5. `apps/mas-cerca/README.md`: the line on reviews

## Risk and the test that covers it
- Risk: a visitor reads a waiting comment, approves one, or deletes the review of another person.
- Test: `npm run check:reviews`, on a real Postgres. The workflow `reviews-live.yml` asks the same of the real database, from the internet.
- Risk: the box gets in the way of a tool, or breaks it when the database does not answer.
- Test: `npm run test:site`
- Removed callers: none

## Not in this change
The other projects, the front page, a bot check, and a backup of the table.

## How we will know
- Leading measure (read during the change): both tests are green, and the owner tried the preview.
- Lagging measure (read after the change lands): ratings from people the owner does not know, and the number of fake ones, 30 days after the site opens.

## Status
Proposed
