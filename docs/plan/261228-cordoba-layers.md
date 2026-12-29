# Plan: food and outdoors on the map of Córdoba

## Intent
none: a second step of `apps/cordoba-cultural/`, with no change to what a coach does. The owner asked for it on 28 December 2026: grow the coffee shops into a layer of food (hamburgers, lomitos and so on), and add other ways to spend free time, such as parks. For the food the owner chose a short list, each place with a source.

## Spec
- Three layers that a person turns on and off, on the map and in the list of places: culture, food and outdoors. The coffee shops move to food.
- 40 food places. Each one is named by a guide, a local news note, a contest or the city, and links it. A place that is only in a database of places does not enter.
- 18 parks, squares and reserves, from pages of the city first. Their hours are there only when a source gives them. When two sources differ, the page has the hours on which both agree.
- A place that no source or map puts at a certain address stays out.
- A layer that is off never hides a stop of the route that is open, or a place of the person's own route.
- Two routes join a green place, food and an activity.
- Every new text is in English and in Spanish.

Skills: plain-english@1a7189f
Prompt: the owner's messages of 28 December 2026

## Files to change, in order
1. `apps/cordoba-cultural/data.js`, `data-test.js`, `cases.json`: the new kinds and rules, each with a case that fails first
2. `apps/cordoba-cultural/source/`: `places.json`, `routes.json`, `walks.json`, `index.html`
3. The English texts in `apps/languages/`
4. `apps/cordoba-cultural/CLAUDE.md`, `README.md`, `refresh/cordoba-cultural.md`
5. `apps/projects.json`, the story and the pictures in `apps/portfolio/`, a case in `apps/quality-smoke.js`, and the row of the project in `docs/sdlc/breaks.md`

## Risk and the test that covers it
- Risk: a place that closed or moved sends a person to a closed door. More points can hide the agenda on the map.
- Test: `node apps/cordoba-cultural/data-test.js` stops a food place with no written source. `node tools/project.js cordoba-cultural` has the cases of the layers. None of them exists before this change.
- Removed callers: none

## Not in this change
No merge and no publish on claude.ai: each one needs the owner's yes. Bus lines stay an idea.

## How we will know
- Leading measure (read during the change): the new cases fail before the change and pass after it.
- Lagging measure (read after the change lands): the visits of the page, and the places that the weekly refresh has to correct.

## Status
Proposed
