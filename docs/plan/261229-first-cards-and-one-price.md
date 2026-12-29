# Plan: the first three cards open the right screen, and the guide has one price for one pantry

## Intent
none: repairs from the portfolio review of 29 December 2026, asked by the owner.

## Spec
1. **First three cards.** The same three projects in the same order. The card of the Survival Kit opens the family plan. The card of Noche de los Museos says that the walks work on any day, and so does the box at the top of that project: first what a person can do, then the date of the night.
2. **The cover of the guide** leads with "Your first step". The link to the ideas comes second, and is quieter.
3. **The pictures** of two cards show a walk that is open, and the Overview of the AI Coach Kit. This change only teaches `pictures.js` which screen to take.
4. **One price.** The calculator has the prices, with their date. The list of what to have, the twelve months and the three levels read the same prices and the same litres. No new price. The 3 litres for a person each day stay as sourced, and each number of litres says what it counts. In English an amount of money starts with ARS.
5. **English.** The names of the ten lists, the words of the web of people and the months of the news are in English. What a person saved keeps its key. The list of chapters says which ones are in Spanish, and that line stands above the titles of a chapter. A check reads the English controls as the page writes them, and fails on a word of a Spanish list.
6. **Phones.** The three parts of the guide have a word under the drawing. The carousel shows its count.

Skills: none
Prompt: none

## Files to change, in order
1. `apps/survival-kit/cases.json`, `apps/survival-kit/check-english.js`, `ops/projects.json`, `package.json`, `apps/noche-de-los-museos/cases.json`
2. `apps/survival-kit/source/app.js`, `apps/survival-kit/source/home.js`, `apps/survival-kit/source/news.js`, `apps/survival-kit/source/page.html`, `apps/survival-kit/source/styles.css`, `apps/survival-kit/build.js`, and `apps/survival-kit/source/library/en/` (ARS in place of the $ sign)
3. `apps/noche-de-los-museos/site/index.html`
4. `apps/languages/build.js`, `apps/languages/texts/`
5. `apps/portfolio/start.js`, `apps/portfolio/start.json`, `apps/portfolio/build.js`, `apps/portfolio/page.html`, `apps/portfolio/pictures.js`
6. `apps/portfolio/smoke.js`, `apps/quality-smoke.js`
7. `apps/portfolio/README.md`, `apps/survival-kit/CLAUDE.md`, `apps/survival-kit/README.md`, `apps/noche-de-los-museos/README.md`

## Risk and the test that covers it
- Risk: a tick or a tab that a person saved under a Spanish name is lost. Test: a case reads an old tick and an old tab.
- Risk: a safety amount changes. Test: `the calculator gives the litres that the lists promise, and no empty house`, and the cases for water stay as they are.
- Risk: the three words or the count do not fit a small phone. Test: `npm run test:quality -- survival-kit` and `npm run test:portfolio`, in a browser.
- Test: new cases for the prices, the litres, the names of the lists and the box of the museums fail before the change.
- Removed callers: none

## Not in this change
New pictures: they need a browser. The hours of the museums, the translation of more chapters, and one common count of progress.

## How we will know
- Leading measure (read during the change): the four places of the guide give the same price for 14 days and 4 people.
- Lagging measure (read after the change lands): the next review finds no Spanish control in the English guide.

## Status
Proposed
