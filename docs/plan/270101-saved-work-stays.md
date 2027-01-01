# Plan: saved work stays where it was saved

## Intent
docs/intent/270101-saved-work-stays.md

## Spec
none: the intent has each rule, and the tests below say each one.

Skills: none
Prompt: "Remove it", about the moving of plans and boards by file

## Files to change, in order
1. `docs/intent/270101-saved-work-stays.md` and this plan
2. `apps/site/kit-smoke.js`, `apps/site/funnel-smoke.js`, `apps/site/smoke.js`, `apps/kit/cases.json`, `apps/job-funnel/cases.json`, `apps/portfolio/moved/`: the tests say what must be gone and what must stay
3. `apps/kit/build.js`, `apps/kit/page.js`, `apps/kit/page.css`, `apps/kit/texts.js`: the kit
4. `apps/job-funnel/site/index.html`, `apps/job-funnel/site/move.js`: the Job Funnel
5. `apps/portfolio/bring.js`, `apps/portfolio/progress.js`, `apps/portfolio/saved.js`, `apps/portfolio/inside.js`, `apps/portfolio/page.html`, `apps/portfolio/build.js`: the view is only on claude.ai again
6. `apps/languages/texts/ai-coach-kit.es.json`, `apps/languages/texts/job-funnel.es.json`: the texts in Spanish
7. `apps/quality-smoke.js`, `apps/portfolio/page.html`: a fault of before that the browser tests on `main` showed. A project that a person chose right after a change of language did not open, because the open one wrote its own address over the choice
8. `apps/kit/CLAUDE.md`, `apps/kit/README.md`, `apps/job-funnel/CLAUDE.md`, `apps/site/README.md`, `apps/portfolio/README.md`, `docs/project/loop-learnings.md`

## Risk and the test that covers it
- Risk: a person loses a plan or a board that is in the browser.
- Test: `npm run test:site` opens the kit and the Job Funnel with saved work of today, in both languages, and compares each saved part.
- Risk: a repair of today goes away with the buttons.
- Test: `npm run test:portfolio` keeps the broken files, the three copies of before, the full browser and the silent account.
- Risk: a button stays and does nothing.
- Test: `npm run test:site` looks for each removed button and presses each one that is left.
- Removed callers: `unkept`, `carryButtons` and `carryHTML` in `apps/kit/page.js`, `onlyReal` in `apps/job-funnel/site/move.js`, `copy` in `apps/portfolio/bring.js`, `PORTFOLIO_COPY` and `PORTFOLIO_BRING`. Lint shows each one.

## Not in this change
The publish, which needs the owner's word. The backup of the kit still cannot be loaded, as before. A copy of before, which the view kept in the browser of a person who replaced a plan on the site on 1 January 2027, stays in that browser without a button.

## How we will know
- Leading measure (read during the change): the tests are green, and no page has one of the removed texts.
- Lagging measure (read after the change lands): none, because nobody asked for the buttons.

## Status
Accepted 270101 by owner
