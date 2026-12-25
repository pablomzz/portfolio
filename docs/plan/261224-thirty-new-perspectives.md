# Plan: repairs from a second test, with thirty new perspectives

## Intent
`docs/intent/261224-thirty-new-perspectives.md`

## Spec
Written here, because each change is small:
1. The Spanish board of the Job Funnel hides the same roles as the English one, and counts the same number. Each area of work, skill and score is the same too, and a score does not fall by itself. A CV that an older page saved with Spanish names gets the right ones back.
2. In the portfolio, the owner sets up a search like any other person. No role has a score that nobody gave.
3. Without Claude, a CV that is read with simple rules keeps its place and its headline, and a range of years is never the phone number. The CV page has no English word left in Spanish.
4. A role that is not ranked has no number in the list of the interview coach.
5. A table with children gets no Fiasco (crime) and no Comandos de Guerra (war). When a child plays, Claude knows it. Claude assumes nothing about what a person has played before.
6. In English, the calculator of the guide writes decimals with a point. The slide and the search say which chapters are only in Spanish.
7. The three names in the menu of the guide show from 760 pixels, not from 1060.
8. The name of the kit does not lie under its date, at any width.
9. In high contrast, a drawing, the view that is open and the colours of the map can be seen.
10. On paper, the front page has all ten projects, and the map of the museums has dark letters.
11. Tanteo says what to do in a video call, where one screen shows everything to everybody.
12. One English mistake in the budget: "an 80%".

- UX: WCAG 2.2, levels A and AA.

Skills: plain-english@d4bad49
Prompt: the message of the owner on 24 December, named in the intent

## Files to change, in order
1. `apps/quality-smoke.js`, `apps/portfolio/smoke.js`, `apps/job-funnel/cases.json`, `apps/roleplay-academy/cases.json`: the tests, red first.
2. `apps/job-funnel/site/index.html`, `apps/job-funnel/site/grow.js`, `apps/job-funnel/site/compass.js`, `apps/languages/build.js`, `apps/languages/words.js`, `apps/languages/late.js`, `apps/portfolio/build.js`: the two serious repairs.
3. `apps/job-funnel/site/cv.js`, `apps/job-funnel/site/coach.js`: the CV and the coach.
4. `apps/roleplay-academy/site/index.html`: the children.
5. `apps/survival-kit/source/app.js`, `apps/survival-kit/source/home.js`, `apps/survival-kit/source/styles.css`, `apps/projects.json`: the guide.
6. `apps/kit/page.css`, `apps/portfolio/studio/build.js`, `apps/portfolio/studio/parts.css`, `apps/portfolio/page.html`, `apps/noche-de-los-museos/site/index.html`: the header, high contrast and paper.
7. `apps/ai-native-sdlc/source/game.html`, `apps/augenloop-toolkit/source/tools/budget-case.html`, and the translations: `apps/languages/texts/ai-native-sdlc.es.json`, `apps/languages/texts/augenloop-toolkit.es.json`, `apps/languages/texts/job-funnel.es.json`, `apps/languages/texts/roleplay-academy.es.json`, `apps/languages/texts/survival-kit.en.json`.
8. `apps/portfolio/README.md`, `apps/languages/README.md`, `apps/job-funnel/CLAUDE.md`, `apps/roleplay-academy/CLAUDE.md`, `docs/`: the records.

## Risk and the test that covers it
- Risk: a role that a person can apply to disappears from the board. Test: the new story compares both languages, and `npm run test:funnel` counts the board.
- Risk: the owner of the page loses a saved board. The stages, stars and notes have their own names, and only the profile starts again. Test: `npm run test:portfolio`.
- Risk: the guide loses a safety text. Only a number form, a label and a menu change. Test: `npm run test:quality -- survival-kit`.
- Removed callers: none

## Not in this change
Version bump, Version history entry and visual baseline: none. The own pages of the projects get these changes when someone publishes them.

## How we will know
- Leading measure (read during the change): the new checks are red before the repairs and hold after them.
- Lagging measure (read after the change lands): the live page has the files of this branch, by their sha256. Read on 24 December 2026 at 21:29: yes, version `1798158435-48a2`. Nobody has clicked through the page on claude.ai itself.

## Status
Accepted 261224 by owner
