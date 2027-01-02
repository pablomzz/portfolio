# Plan: "Decommissioned" becomes "Archived"

## Intent
none: a change of one word that the owner asked for on 1 January 2027.

## Spec
Each text that a person reads says "Archived" where it said "Decommissioned", and "Archivado" where it said "Discontinuado". That is the group in the menu, each slide and story, the two project pages that say it, and each README.

Only the word changes. The same five projects stay last, grey, and folded on a phone. The value in `apps/projects.json` is still `decommissioned`, because the styles, the order and the tests read it, and no person does. `apps/portfolio/README.md` says so. Old plans, reviews and intents keep the word of their day.

The README of the repository called Vaivén, Clarita la Cuenta and Dinner, Decided prototypes. Their status changed on 29 December 2026, so it says "Archived" for them too.

Skills: none
Prompt: Change wording of "Decommissioned" to "Archived"

## Files to change, in order
1. `apps/portfolio/smoke.js`, `apps/movie-picks/cases.json`, `apps/coreuta/cases.json`: the tests ask for the new word
2. `apps/portfolio/build.js`, `apps/portfolio/stories/`: the front page and the stories
3. `apps/movie-picks/source/index.html`, `apps/coreuta/site/index.html`, `apps/languages/texts/`: the two pages that say it, in both languages
4. `README.md`, the README of each of the five, `apps/portfolio/README.md`, `apps/movie-picks/CLAUDE.md`, `docs/decisions.md`, and comments in the code

## Risk and the test that covers it
- Risk: one place keeps the old word, or a sentence loses its translation.
- Test: `each slide and each story says the status of its project` and `the names are in their groups, the archived ones last` in `npm run test:portfolio` fail before the change and pass after it. `node apps/languages/build.js --check` finds a text with no translation.
- Removed callers: none.

## Not in this change
The publish, which needs the owner's word. Which projects are archived, and how they look.

## How we will know
- Leading measure (read during the change): no built page has the old word.
- Lagging measure (read after the change lands): the live page says "Archived".

## Status
Accepted 270101 by owner
