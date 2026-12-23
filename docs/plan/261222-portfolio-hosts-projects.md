# Plan: the portfolio holds the four projects

## Intent
`docs/intent/261222-portfolio-hosts-projects.md`

## Spec
Written here, because the page is small:
1. The build puts each project in `projects/<id>/`. It uses the build script of the project's folder, or copies its `site/`. The kit comes from `apps/one-page`, as on its live page.
2. A project opens in a frame that fills the page, under one bar with "All projects" and the other projects. The address gets the project's id, so the Back button and a link work.
3. An opened project stays open in the background, so a switch loses nothing.
4. `inside.js` runs first in each page of a project. It gives the project its own part of the browser storage and of the database, with the project's id in front of each name. It lends the page the connection to claude.ai.
5. A link from one project to another one opens it on the same page.
6. The kit and the Job Funnel read one copy of the three job files, in `projects/jobs-data/`.
7. The build writes the list of what the page needs from claude.ai: the sum of what the entries say, with the project's id in the database rules.
8. The page works in light and dark mode, with a keyboard, and at 320 pixels wide.

- Content: plain English, sentences of 25 words or fewer, no contractions.
- Security: only the public job files, checked by `apps/one-page/public-data.js`. Objects that cross a frame are copied.

Skills: none
Prompt: "Wondering if all 4 artifacts can be hosted in this portfolio instead of separated artifacts that open in new pages", then "2" (move them into it)

## Files to change, in order
1. `apps/projects.json`: the folder and the needs of each project.
2. `apps/portfolio/inside.js`: the project's own storage, database and connection.
3. `apps/portfolio/page.html` and `apps/portfolio/build.js`: the bar, the frames and the build.
4. `apps/portfolio/smoke.js`: the browser test.
5. `apps/portfolio/README.md`: how it works, and what each refresh needs when the owner moves to this page.
6. `README.md` and `eslint.config.js`.
7. `docs/project/loop-learnings.md`: a loop entry.

## Risk and the test that covers it
- Risk: one project reads or changes what another one saved. Test: `apps/portfolio/smoke.js` saves the same name in two projects, reloads, and compares the browser and the account.
- Risk: a project behaves differently in the frame. Test: the same script opens each project, uses it and looks for page errors.
- Risk: personal data goes in with the job files. Test: `apps/one-page/public-data.js` stops the build.
- Risk: the current pages change. Test: the build changes only its own copy; `npm run check:pages` and `npm run check:projects` compare the sources.
- Removed callers: the live embed in `apps/portfolio/page.html`; the browser test shows that nothing uses it.

## Not in this change
No version bump, Version history entry, publish of a current page or visual baseline. The refresh texts in Duet and their schedules stay as they are until the owner moves to this page.

## How we will know
- Leading measure (read during the change): the browser test passes for the four projects at three widths.
- Lagging measure (read after the change lands): the owner opens each project on a phone, and what was saved is still there the next day.

## Status
Proposed
