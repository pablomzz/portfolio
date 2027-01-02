# Plan: repairs and improvements from the full test of the site

## Intent
docs/intent/270101-full-test.md

## Spec
none: each repair is a promise that the project already makes, in its `CLAUDE.md` or on its page. The rules of each project hold, and each text is in English and in Spanish.

Skills: none
Prompt: "Then plan a full test of the portfolio on gitpages only. From at least 7 points of view and it is important that goes deeper into each project (for non archived oned). After plan, execute it. Use agents and browser (playwright included). Only gitpages. Incorporate at least 10 improvements and project learning"

## Files to change, in order
In each project, the cases that fail come before the repair.
1. `apps/noche-de-los-museos/` and `apps/cordoba-cultural/`: a saved walk is never lost, and in Córdoba Cultural the day decides what is open
2. `apps/survival-kit/`: search for a person in danger, printing, and the emergency button on each screen
3. `apps/job-funnel/`: the match reads the skills that the CV has, and the import keeps each job title
4. `apps/augenloop-toolkit/`: the codes between tools, the target and the verdicts
5. `apps/kit/`: the start date in each plan, and words for each plan
6. `apps/roleplay-academy/`: a session is never lost, and the rules, the drills and the dice open without an account
7. `apps/ai-signals/` and `apps/ai-native-sdlc/`: search and a filter with an address, and each player picks a number
8. `apps/portfolio/` and `apps/site/`: an open project prints whole and shows sooner, a page for a wrong address, and a way to delete what a person saved
9. `apps/languages/texts/`: the new texts in the other language
10. `refresh/ai-signals.md`, `refresh/cordoba-cultural.md` and `ops/projects.json`: the new fields, and the hours that two maps share
11. `docs/sdlc/README.md` and `docs/before-publishing.md`: a number that was old, and the list for a test by hand
12. `README.md`, the READMEs and the `CLAUDE.md` of these projects, `docs/reviews/` and `docs/project/loop-learnings.md`

## Risk and the test that covers it
- Risk: a repair of saved data loses what a person saved before. Test: each project opens data of the old form in its cases.
- Risk: a word in the search of the guide opens the wrong emergency. Test: a list of words in both languages, each with the case that a person expects.
- Risk: a control that only works alone fails inside the portfolio. Test: `npm run test:portfolio` and `npm run test:quality`.
- Risk: the two languages drift. Test: `npm run check:languages`.
- Removed callers: none

## Not in this change
Four lines of `expfix-verify`, `parts-verify` and `shared-more-verify` in `tests/` expect the old words. An edit there asks the owner first.
New safety steps in the guide, the order of the cards on the first slide, and the sources of the news that nobody could open.

## How we will know
- Leading measure (read during the change): the scripts that showed each finding show it no more.
- Lagging measure (read after the change lands): the next full test finds fewer lost saves and fewer wrong verdicts.

## Status
Accepted 270101 by owner
