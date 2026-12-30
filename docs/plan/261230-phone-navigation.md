# Plan: the list of projects, one press away on a phone

## Intent
none: the front page of the portfolio. No coach-facing file of the kit changes.

## Spec
The owner asked on 30 December 2026: the front page looks odd on a phone, the arrangement of a computer is better, please improve the navigation on a phone.

On a phone the list of names stood below the slide that shows, so a person had to scroll past a long slide to reach it. Below 900 pixels:

- A bar stays at the top while a person scrolls. It has the name of the slide that shows, filled with its colour as on a computer, and the two arrows with the place.
- A press on the name opens the list of a computer at the left: the same names, groups and order. A press on a name goes there and closes the list. A press outside, Escape or the close button only closes it.
- The place between the arrows, such as 10 / 14, lies on neither arrow.
- A browser without popovers keeps the list below the slides.

A computer does not change.

Skills: none
Prompt: none

## Files to change, in order
1. `apps/portfolio/smoke.js` and `apps/quality-smoke.js`: the cases, which fail first.
2. `apps/portfolio/page.html`: the bar, the list and their script.
3. `apps/portfolio/README.md` and `docs/decisions.md`.

## Risk and the test that covers it
- Risk: the list hides a name, traps the focus, or changes the computer layout. Both the site and the claude.ai page are built from this file.
- Test: `npm run test:portfolio`, `npm run test:quality` and `npm run test:site`.
- Removed callers: none.

## Not in this change
No publish of the claude.ai page. The owner asks for it on its own.

## How we will know
- Leading measure (read during the change): the screens at 360, 390 and 412 pixels, light and dark, in both languages.
- Lagging measure (read after the change lands): the owner on the owner's phone.

## Status
Accepted 261230 by owner, PR #83
The owner saw the screens before and after, and said to publish.
