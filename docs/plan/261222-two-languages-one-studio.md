# Plan: seven projects, two languages, one studio

This plan was committed late. The work in `apps/` started before it, and the changes in `src/` come after it. `docs/project/loop-learnings.md` says what that cost.

## Intent
`docs/intent/261222-two-languages-one-studio.md`

## Spec
Written here, because each part is small in the source:
1. A project has one source language. `apps/languages/build.js` reads its pages and scripts, and puts the text of `apps/languages/texts/<id>.<language>.json` in the place of each text. The result is a second page in the folder `es/` or `en/` of the project.
2. Both pages save under the same names, so a change of language loses nothing. A word that a script also uses as a name stays as it is in the data and changes only on the screen.
3. The build stops when a text has no translation, so a new text cannot go in without one.
4. The Reinvention Kit (`apps/kit/`) and the Job Funnel (`apps/job-funnel/`) are two pages again. The kit offers to save a board, stars, notes and a CV to a file, and the Job Funnel loads it.
5. The three new projects have a folder each in `apps/`, an entry in `apps/projects.json` and two pictures.
6. The shared detail is the light of the survival kit: soft hills, thin lines and a glow that follows the pointer. It has the colour of each project. It is behind the picture of a project and on the screen while the project opens, and nowhere inside a project.
7. The weekly notes of the kit have their Spanish text in the same document. `refresh/kit/portfolio.js` lists what is missing.

- Content: plain English, sentences of 25 words or fewer, no contractions. Spanish as people speak in Córdoba, with "vos".
- Security: the checks for job files and private data run on both languages.
- UX: the light respects the setting for less motion, and it never sits behind small text.

Skills: none
Prompt: the six messages of the owner on 22 December, named in the intent

## Files to change, in order
1. `apps/languages/`: the build, and the texts of each project.
2. `apps/kit/`, `apps/job-funnel/`: the two projects apart, with the file between them.
3. `apps/noche-de-los-museos/`, `apps/mas-cerca/`, `apps/ai-native-sdlc/` and `apps/projects.json`.
4. `src/app/02-dates.js`, `src/app/05-today.js`, `src/app/06-path.js`, `src/app/13-recall.js`, `src/style1.css`: dates that follow the language, three single words that no translation could reach, and a button that kept no width on a phone.
5. `apps/portfolio/`: the light, the language button and the pictures in both languages.
6. `refresh/`: both languages in each refresh.
7. `README.md`, `CONTRIBUTING.md`, `REVIEW.md`, the README of each folder and `docs/project/loop-learnings.md`.

## Risk and the test that covers it
- Risk: a translated word is also a key, so a saved choice disappears. Test: `apps/portfolio/smoke.js` saves in one language and reads in the other one.
- Risk: a new text has no translation. Test: `node apps/languages/build.js --check`, a part of `npm run check:pages`.
- Risk: a person loses the board that they saved in the joint page. Test: `apps/journey-smoke.js` moves it with the file.
- Risk: the refresh of 28 December writes to a page that changed. Test: `npm run check:refresh`, and the texts of the refreshes name each current page as it is.
- Risk: a safety card of the survival kit changes its meaning or an amount. Test: a check compares the numbers and the structure of each translated chapter with its source.
- Removed callers: none in `src/`.

## Not in this change
No version bump, Version history entry, publish of a current page or visual baseline. The small changes in `src/` reach the current kit only with its next release.

## How we will know
- Leading measure (read during the change): the browser test passes for seven projects in two languages at three widths.
- Lagging measure (read after the change lands): the refresh of 28 December leaves no text in one language only.

## Status
Proposed
