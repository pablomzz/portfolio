# Plan: repair the links that no longer open

## Intent
docs/intent/261224-dead-links.md

## Spec
Written here, because no view gets a new part:
1. A link that is gone gets the new address of the same page, or a page of an official source that says the same. A session reads each page before it uses it.
2. Where the new page says something else than the text, the text changes to what the page says. The ids of the kit's items stay, because saved progress uses them.
3. The survival guide keeps its advice word for word. Only the names of sources, and who says that the online procedure exists, change.
4. The club Talleres did not open on the night of the museums. The map says so, because its new link is the notice of the club.

Skills: plain-english@1a7189f
Prompt: "Fix the dead links"

## Files to change, in order
1. `apps/noche-de-los-museos/cases.json`: two cases that fail today.
2. `apps/noche-de-los-museos/site/index.html`: the links of thirteen places, four more links with a broken form that the check or the new case found, and the text for a place that did not open.
3. `apps/kit/src/data/10-library.js`, `apps/kit/src/data/20-parts.js`, `apps/kit/src/data/90-careers.js` and `apps/kit/src/packs/fdpm.json`: the kit.
4. `apps/job-funnel/site/resources.json`: one course.
5. `apps/survival-kit/source/library/`: chapters 00, 05 and 27, and the English chapters 00 and 27.
6. `apps/languages/texts/`: the pairs of each changed text.
7. `tests/fixtures/v36-data.html`: the three Library items that got a new page.
8. `docs/reviews/261224-dead-links.md` and `docs/project/loop-learnings.md`: the records.

## Risk and the test that covers it
- Risk: a new source of the guide does not support what the guide says. Test: a reader with a fresh context compares each new source with the text. `node apps/survival-kit/check-library.js` compares both languages.
- Risk: a new link is dead too. Test: the job `weekly-links.yml`, run by hand on this branch.
- Risk: a change of data breaks the map or a saved plan. Test: `node tools/project.js noche-de-los-museos`.
- Risk: `tests/fixtures/v36-data.html` holds the old link, author and title of three Library items (BLD-22, PLR-09, MKT-05), and `expfix-verify` compares them. The suite was red until the owner agreed to update those three lines, on 24 December 2026, because an edit in `tests/` asks the owner first.
- Removed callers: none

## Not in this change
Version bump, Version history entry, artifact publish and visual baseline: none here. The pages that are live change only after the owner says so. The example posting of ServiceNow gets the state that the data of the live page has since 5 December: not confirmed. Two pages also keep notes in their data that call four of the kit's items gone, and those change at the same time as the pages.

## How we will know
- Leading measure (read during the change): the link check on this branch finds no dead link of the 23.
- Lagging measure (read after the change lands): the check of Sunday 27 December finds none of them.

## Status
Accepted 261224 by owner, PR #9

The owner chose to merge it and to update only the Live portfolio. The own pages of the kit, the Job Funnel, the map and the guide stay as they are.
