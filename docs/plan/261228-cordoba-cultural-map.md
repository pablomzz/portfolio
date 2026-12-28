# Plan: a map of what is on in Córdoba

## Intent
none: a new project of its own page, with no change to what a coach does. The owner asked for it on 28 December 2026: a map of cultural activities in Córdoba on the base of the Noche de los Museos, with routes, a source for each activity, museums, cinemas, theatres and coffee shops, and a weekly refresh.

## Spec
- A new project, `apps/cordoba-cultural/`, for the city of Córdoba in Argentina. An activity of another town, or of Córdoba in Spain, does not enter.
- Each activity says where it was read (a name and an address) and on which day. The page shows both.
- What is over does not show. An activity with no end date leaves the page 35 days after somebody read its source. When nothing is left, the page says so and shows the places.
- A route joins places and activities of one day. It is offered for the days on which its stops are open, and never on a public holiday, and each leg has its walk, measured along the streets.
- The person can build a route of their own. It stays in their browser.
- The map and its streets are the ones of `apps/noche-de-los-museos/`. The build takes them from there, so the repository has them once.
- The sources are a list on the page. An account enters the list only after the owner says yes.
- Layers on the map are an idea for later.

Skills: plain-english@1a7189f
Prompt: the owner's messages of 28 December 2026

## Files to change, in order
1. `apps/cordoba-cultural/`: `source/` (places, activities, routes, page), `build.js`, `cases.json`, `CLAUDE.md`, `README.md`
2. `apps/projects.json`, `ops/projects.json`, `apps/languages/build.js` and the English texts
3. `apps/portfolio/`: story, look, font, pictures, `saved.js`, and the counts in `smoke.js`
4. `apps/site/site.json` and the older addresses, only if a check asks for them
5. `refresh/cordoba-cultural.md`, `refresh/README.md`, `refresh/weekly.md`, `refresh/weekly.js`
6. `README.md`, `apps/README.md`, `THIRD-PARTY.md`
7. The lists of projects that other checks keep: `apps/check-pages.js`, `apps/quality-smoke.js`, `apps/reviews/visits.sql` and its test, `apps/portfolio/page.html`, `apps/portfolio/STUDIO.md`, `docs/sdlc/breaks.md`, `docs/project/loop-learnings.md`

## Risk and the test that covers it
- Risk: a wrong date or place sends a person to a closed door. A past activity stays on the page because nobody refreshed it.
- Test: `node tools/project.js cordoba-cultural`. Its cases cover the day in Córdoba, what is over, the source of each activity, the limits of the city, and the length of a route. None of them exists before this change.
- Removed callers: none

## Not in this change
Merge, publish and any change to the live database. The weekly task itself runs outside this repository.

## How we will know
- Leading measure (read during the change): each check of the pull request is green, and the page works on a phone, without its map library and with a clock 400 days ahead.
- Lagging measure (read after the change lands): each week the pull request of the refresh has new activities, each with a source.

## Status
Proposed
