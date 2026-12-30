# Plan: the same list of projects on every screen

## Intent
none: the front page of the portfolio. No coach-facing file of the kit changes.

## Spec
The owner asked on 30 December 2026: act as a team of specialists in user interfaces, and improve the navigation on a computer and on a phone.

A look at each screen found:

- An open project had another way to move: a system list of names with no groups and no status.
- A page "How it was built" had one way out, at its top, and the top scrolled away.
- On a phone, and on a computer window lower than 900 pixels, the decommissioned names pushed "About me" below the fold.

So:

- An open project and a story have the button of the phone's bar, with the name of the project. It opens the same list at the left, on a computer too. A name opens that project when one is open, and goes to its slide otherwise. Arrow keys move along the names and open nothing.
- The top of a story stays while a person scrolls.
- "Decommissioned" opens and closes. It starts closed on a phone and on a window lower than 900 pixels, unless the slide that shows is one of them. On a higher window it starts open, as before.
- A person who came from the site keeps the list of links of that way (`fromSite`).

Skills: none
Prompt: none

## Files to change, in order
1. `apps/portfolio/smoke.js`, `apps/portfolio/moved/smoke.js` and `apps/quality-smoke.js`: the cases, which fail first.
2. `apps/portfolio/page.html` and `apps/portfolio/build.js`.
3. `apps/portfolio/README.md` and `docs/decisions.md`.

## Risk and the test that covers it
- Risk: a project cannot be reached from an open project, or the way back to the site changes.
- Test: `npm run test:portfolio`, `npm run test:quality` and `npm run test:site`.
- Removed callers: the system list `#pick` and its script go. Lint shows no leftover.

## Not in this change
No publish of the claude.ai page. The owner asks for it on its own.

## How we will know
- Leading measure (read during the change): screens of each surface at 390, 1280 by 720 and 1440 by 900.
- Lagging measure (read after the change lands): the owner on a computer and a phone.

## Status
Built on `claude/navigation-pass`. Publishing waits for the owner's yes.
The lagging measure is open.
