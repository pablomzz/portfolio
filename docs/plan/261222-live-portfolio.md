# Plan: the live portfolio, and two more projects in the repository

## Intent
`docs/intent/261222-live-portfolio.md`

## Spec
Written here, because the page is small:
1. `apps/projects.json` is the only list. Each entry has a name, an address, a short line, a text and who it is for. The build of the portfolio stops when one is missing.
2. The page shows the list and one large picture. A choice opens the project's text and changes the picture. The address gets the project's id, so a link can open the page on one project.
3. On a wide screen, "Try it here" runs the real project in place of the picture. On a phone there is only the link, because two pages that scroll in one another are hard to use there.
4. A project with `"private": true` shows "Not open to visitors yet" and no link.
5. The selector on the kit and the Job Funnel lists only the entries with `"selector": true`, so no live page changes.
6. The survival kit and the Roleplay Academy enter the repository byte for byte as they are live. The survival kit is split into files that a person can edit, and its build joins them again.
7. The page keeps nothing about a visitor. It works in light and dark mode, with a keyboard, and at 320 pixels wide.

- Content: plain English, sentences of 25 words or fewer, no contractions. The survival kit stays in Spanish, as the owner wrote it.
- Security: each value is escaped when the page is built. The links are fixed https addresses.

Skills: none
Prompt: "Create a page that allows to select projects like funnel or kit. I think it like a live portfolio living in the repo+page", then "The add the survival kit project into the portfolio (and this repo)." and "Then add the tabletop project too (to this repo and portfolio)"

## Files to change, in order
1. `apps/survival-kit/*`, `apps/survival-kit/source/*` and `apps/survival-kit/source/library/*`: the survival kit, its build and its notes.
2. `apps/roleplay-academy/*` and `apps/roleplay-academy/site/index.html`: the Roleplay Academy and its notes.
3. `apps/check-pages.js`: the check for both.
4. `apps/projects.json` and `tools/check-projects.js`: the texts, and the mark for the selector.
5. `apps/portfolio/*` and `apps/portfolio/pictures/*`: the page, its build, its browser test and the script that takes the pictures.
6. `package.json` and `.github/workflows/ci.yml`: the check and the browser test.
7. `README.md`, `CONTRIBUTING.md` and `REVIEW.md`: the new folders, the licences and the content rules.
8. `docs/project/loop-learnings.md`: a loop entry.

## Risk and the test that covers it
- Risk: a split or a join changes the survival kit. Test: `apps/check-pages.js` compares the joined page with the hash of the live page.
- Risk: personal details enter with the two projects. Test: `apps/check-pages.js` looks for email addresses and personal phone numbers.
- Risk: the picture and the text show different projects, or the page scrolls sideways. Test: `apps/portfolio/smoke.js`, at three widths and in both modes.
- Risk: the list for the portfolio changes the selector on the live pages. Test: `tools/check-projects.js`.
- Removed callers: none.

## Not in this change
No version bump, Version history entry, publish of a live page or visual baseline. The portfolio is published as a private page for the owner to look at. A public portfolio, and a link to it from the other pages, wait for the owner.

## How we will know
- Leading measure (read during the change): the browser test passes at three widths, and the survival kit's hash matches the live page.
- Lagging measure (read after the change lands): the owner adds the next project with one entry in the list.

## Status
Proposed
