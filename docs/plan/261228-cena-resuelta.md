# Plan: a dinner that is already decided

## Intent
docs/intent/261228-cena-resuelta.md

## Spec
none: a new project of its own page, with no change to what a coach does. What it must do:

- One dinner for each night, the same after a reload. The night ends at 4 in the morning.
- A dinner does not come back while others wait. One that went well comes more often. One that a person refuses never comes back, until they say so.
- "Not this one" gives a shorter dinner, and then one with no cooking. After that the page offers no more, and says that ordering in is fine.
- What a person does not eat never shows, in any of the three.
- Three things to buy at most. Oil, salt and water count as things of the house.
- The tools come before the ingredients, and both before the fire. Amounts are in grams or millilitres, with cups where that helps, and rounded to what a person can measure.
- One step at a time. The step and its timer are there after a reload.
- What a person saves stays in their browser. When it cannot be saved, the page says so.

Skills: plain-english@1a7189f
Prompt: the owner's messages of 28 December 2026, "add a subproject similar to my exploration about food" and "then add to the portfolio"

## Files to change, in order
1. `apps/cena-resuelta/`: `source/index.html`, `build.js`, `cases.json`, `CLAUDE.md`, `README.md`
2. `apps/projects.json`, `ops/projects.json`, `apps/languages/build.js` and the English texts, `apps/languages/texts/cena-resuelta.en.json`
3. `apps/portfolio/`: story, look, font, pictures, `saved.js`, the counts in `smoke.js`, and the width of the bar in `page.html`
4. The lists that other checks keep: `apps/check-pages.js`, `apps/quality-smoke.js`, `apps/reviews/visits.sql` and its test, `apps/reviews/visits-test.sql`, `apps/site/site.json`, `apps/portfolio/STUDIO.md`, `docs/sdlc/breaks.md`
5. `README.md`, `apps/README.md`, `docs/intent/261228-cena-resuelta.md`, `docs/reviews/`, `docs/project/loop-learnings.md`

## Risk and the test that covers it
- Risk: a food that a person does not eat shows up. A step leaves food half cooked. The page turns into one more thing to choose from.
- Test: `node tools/project.js cena-resuelta`. Its cases try every set of foods to avoid, and read every dinner for raw meat, for the number of things to buy, and for an ingredient that no step uses. None of them exists before this change.
- Removed callers: none

## Not in this change
Merge, publish, and the new name in the live database of visits. A weekly refresh: the dinners do not go out of date.

## How we will know
- Leading measure (read during the change): each check of the pull request is green.
- Lagging measure (read after the change lands): the owner cooks from the page on three nights, and says which step was not clear.

## Status
Proposed
