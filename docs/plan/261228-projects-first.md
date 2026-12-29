# Plan: the projects come first, and About me comes last

## Intent
none: one change of the front page, asked by the owner on 28 December 2026. The owner sees the opening before the merge and the publish.

## Spec
Until this change the first slide was about Pablo, and a visitor saw no project on the first screen.

1. The page starts with a new slide. It says that AI starts with a need. Then it shows the three projects of "AI at work", each one led by the question that it answers, with a picture and a way to open it.
2. Below them are the questions of the everyday projects. Each one goes to the slide of its project. A decommissioned project has no question there.
3. One line on that slide keeps who Pablo is, his role and one number from work, because a recruiter may read no further.
4. The slide about Pablo is the last one, and "About me" is the last name of the list. Its texts stay. The places to start move to the first slide.
5. The addresses stay. `#about` still opens the page about Pablo.

The questions are short forms of the need in each story. They are a reading of the design, and no text calls them research.

Skills: plain-english@1a7189f
Prompt: "I would like that the portfolio gets more importance than the about me (that can go last). users that land the portfolio, what could they see to catch their attention? (I still think JTBD is good)"

## Files to change, in order
1. `apps/portfolio/smoke.js`: what the first screen has to show, and the new order
2. `apps/portfolio/start.json` and `apps/portfolio/start.js`: the first slide
3. `apps/portfolio/about.json`, `apps/portfolio/about.js`, `apps/portfolio/build.js` and `apps/portfolio/page.html`
4. `apps/quality-smoke.js`: a phone loads three pictures at the start, because the first slide shows three projects. The rule stays that it loads no other one
5. `apps/portfolio/README.md`, and the smoke test of `apps/site/` if it asks for the old order

## Risk and the test that covers it
- Risk: the script took the first slide for the one about Pablo, so a view can go back to the wrong slide, or an address can open nothing.
- Risk: the list of names has one more row, and the last name falls below the window on a computer.
- Risk: a new project has no question, and is missing on the first slide.
- Test: `npm run test:portfolio`. Its cases for the first slide change on purpose, and fail before the change. The build stops when a project has no question.
- Removed callers: none

## Not in this change
The merge and the publish on claude.ai: the owner decides. They come after pull request 58 and after the change of the statuses. The picture of a shared link stays as it is.

## How we will know
- Leading measure (read during the change): the first screen of a phone and of a computer shows the three questions.
- Lagging measure (read after the change lands): how many visits of the site open a project, before and after.

## Status
Proposed
