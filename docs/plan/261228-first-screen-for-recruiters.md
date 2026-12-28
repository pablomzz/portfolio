# Plan: the first screen on a phone says AI, and shows the numbers

## Intent
none: the six tasks of a test for recruiters gave four findings, and they are below.

## Spec
The site was used on 28 December 2026 by one session of Claude, with six tasks for a recruiter or a hiring manager. No recruiter took part. These were measured on the live site, on a screen of 390 by 844 pixels:

- "AI transformation and enablement" was hidden on a phone, so the first line was "Agile coach at Accenture" alone. The page about Pablo never showed it.
- The numbers from work began 1,166 pixels down, after the first screen.
- "Start here" began at 818 pixels, on the edge of the first screen.
- The sentence on who writes the code was 1,564 to 1,784 pixels down each "How it was built" page.

What changes: a phone and the page about Pablo show the line on AI first. On the first slide the numbers come after the buttons, then "Start here", and then the introduction. Each "How it was built" page says who does what in its first section, and the stages do not repeat it. No fact is new and none goes away.

Skills: none
Prompt: "exec test on your own, the best you can", then "improve the portfolio using test results"

## Files to change, in order
1. `apps/portfolio/smoke.js`: what the first screen of the first slide, the page about Pablo and a story have to show
2. `apps/portfolio/about.js`, `apps/portfolio/stories.js` and `apps/portfolio/page.html`
3. `apps/portfolio/README.md`

## Risk and the test that covers it
- Risk: the first slide no longer fits on a small phone, or a text is cut.
- Test: `npm run test:portfolio`. Its rule for the first screen changes on purpose: it asked for the introduction, and it now asks for the line on AI and the numbers. It fails before the change.
- Removed callers: none

## Not in this change
An email address, and a result from a real team. Both need a decision or a fact from the owner. The page on claude.ai comes from the same source, and its publish waits for the owner.

## How we will know
- Leading measure (read during the change): the tests are green, and the four numbers above are measured again.
- Lagging measure (read after the change lands): what five real recruiters say in the first task.

## Status
Proposed
