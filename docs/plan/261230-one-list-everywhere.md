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
- The portfolio lives in two places, and the list is the same in both. The owner asked on 30 December to remember that. A person who came from the site to claude.ai had an older, flat menu: it goes. What lives on the site is a plain link there.
- On the site, a name that needs claude.ai says so. Inside a project or a story, such a name opens claude.ai in a new tab, and shows an arrow.
- The button in the bar of a project is quiet, so it does not compete with the project's own menu.
- After seeing it, the owner chose the top right over breadcrumbs: there, the name stands beside the language and the list drops down under it, so a project's own menu at the left stays in view. This replaces "the same list at the left" above, inside a project and a story. The front page stays as it is.

Skills: none
Prompt: none

## Files to change, in order
1. `apps/portfolio/smoke.js`, `apps/portfolio/moved/smoke.js` and `apps/quality-smoke.js`: the cases, which fail first.
2. `apps/portfolio/page.html` and `apps/portfolio/build.js`.
3. `apps/portfolio/README.md` and `docs/decisions.md`.

## Risk and the test that covers it
- Risk: a project cannot be reached from an open project, or the way back to the site changes.
- Test: `npm run test:portfolio`, `npm run test:quality` and `npm run test:site`.
- Risk: the page on claude.ai stays older than the site until the owner asks. A visitor from the site then meets the older menu there.
- Removed callers: the system list `#pick` and its script go. Lint shows no leftover.

## Not in this change
No publish of the claude.ai page without the owner's yes. The part for a visitor from the site shows there only after it.

## How we will know
- Leading measure (read during the change): screens of each surface at 390, 1280 by 720 and 1440 by 900.
- Lagging measure (read after the change lands): the owner on a computer and a phone.

## Status
Built on `claude/navigation-pass`. The owner said yes to publishing it on 30 December 2026.
The lagging measure is open.
