# Plan: an old copy says so, and four ways out

## Intent
none: repairs of the change that this branch makes, from its second reading. The record is `docs/reviews/261229-under-the-hood.md`.

## Spec
1. **The survival guide.** A saved copy never passes as the text of the day.
   - When the worker shows the copy, the page has a line with the day of the copy, in its language. The line is in the flow of the page, after the emergency button of the cover, below the title of a part, below the bar of a chapter, and at the foot of the emergency panel. So it covers nothing, and the button and the panel stay where they are.
   - The guide itself always gives the network its four seconds. Only the files around it wait less after a first long wait.
   - The page says "saved" only when the copy has the same text as the page on the screen. The build puts a mark of the text in the page, and the worker compares it.
   - An answer of 429, or of 500 and above, shows the copy.
   - Without a connection, a language with no copy leads to the language that has one, and the page says so.
2. **The way out.** `"offline": false` in `apps/site/site.json` publishes an `sw.js` that deletes the copies and removes itself, and leaves out `offline.js`. A runbook says when, and that a revert of the change does not do it.
3. **The two maps.** When `streets.js` does not arrive, both pages work as they do without Leaflet: no map, a sentence about it, and all the lists.
4. **The issue of `site.yml`.** It also opens when a build or a deploy hits its time limit, which counts as cancelled. A run that a person cancels opens none.

Skills: none
Prompt: "fix its four important findings, each with a case that fails first"

## Files to change, in order
1. `apps/site/offline-test.js`, `apps/site/live.js`: the cases
2. `apps/site/offline-worker.js`, `apps/site/offline.js`, `apps/site/offline-remove.js` (new), `apps/site/build.js`, `apps/site/site.json`
3. `apps/portfolio/page.html`: a guide that came in the other language is not asked for again and again
4. `apps/noche-de-los-museos/site/index.html`, `apps/cordoba-cultural/source/index.html`
5. `.github/workflows/site.yml`
6. `apps/site/smoke.js`, `apps/site/README.md`, `apps/survival-kit/CLAUDE.md`, `ops/projects.json`, `ops/runbooks.md`, `docs/building.md`, `docs/project/loop-learnings.md`, `docs/reviews/261229-under-the-hood.md`

## Risk and the test that covers it
- Risk: a person reads a step from before a correction and does not know it. Test: `apps/site/offline-test.js` opens the copy on a slow, a lost and a failing connection, and reads the line of the page.
- Risk: the line moves the emergency button. Test: `apps/site/smoke.js` compares the place of the button and of the panel with and without the line, in a browser.
- Risk: the worker stays after the change is taken back. Test: `apps/site/offline-test.js` starts the worker that removes itself in a browser with a copy.
- Risk: the condition of the workflow is wrong. Test: `npm run check:live` reads it from the file, for each result of the three jobs. Only a run on GitHub shows how a time limit arrives there.
- Removed callers: none

## Not in this change
A half answer that stops on the way, an address by the place in a list, and more addresses for `live.js`. A publish on claude.ai.

## How we will know
- Leading measure (read during the change): `npm run check:offline` and `npm run check:live` fail before the repair and pass after it.
- Lagging measure (read after the change lands): a person opens the guide on a phone in flight mode and reads the day of the copy.

## Status
Proposed
