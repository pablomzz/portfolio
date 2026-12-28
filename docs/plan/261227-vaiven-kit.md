# Plan: Vaivén becomes a kit of small tools

## Intent
none: one project of the portfolio changes, and the owner asked for it in one message. The plan holds the reason.

## Spec
Written here, because the change is one project and its place in the portfolio:
1. The first screen of Vaivén shows five tools. One tap starts one: Ocho minutos, Hace mucho, Una canción, Cuatro and the 36 questions.
2. The 36 questions move to `site/preguntas.html`, and the first screen shows them in a frame. A pair that never came before starts at question 1. The names are optional, and they keep their place on the start screen. A saved place opens where it was, under the same key, `mas-cerca-36`.
3. A tool asks for nothing that it can do without. The guide is the W3C guidance on cognitive accessibility: five main choices or fewer on a screen, and only the steps that are needed.
4. The crisis line stands on the first screen of Ocho minutos, outside what a person has to open.
5. Each tool names its source, and says when nobody tested it.
6. A reviewer with a fresh context reads each screen against WCAG 2.2, the W3C guidance on cognitive accessibility, Nielsen's heuristics and the sizes of Android and Apple. What it finds in Vaivén is fixed here, or the README says why not.
7. The card, the picture and the story of Vaivén in the portfolio describe the kit, in English and in Spanish.

- Content: plain English. Spanish has "vos" and names no gender. The studies are told in our own words, with their authors.
- Privacy: no account and no AI inside. What a person writes stays in the browser, until that person sends it.
- UX: WCAG 2.2, levels A and AA, and `apps/portfolio/STUDIO.md`.

Skills: none
Prompt: "Perform the changes on vaivén. And if you have more tools please add them. Both in repo and artifact" (the owner, 27 December)

## Files to change, in order
1. `apps/mas-cerca/cases.json`: the cases of the kit, and the old cases on `preguntas.html`.
2. `apps/mas-cerca/site/`: the first screen with four tools, and the 36 questions on a page of their own.
3. `apps/languages/texts/mas-cerca.en.json`: the English.
4. `apps/portfolio/studio/projects/mas-cerca.js`, `apps/portfolio/saved.js`: the drawings, and the names of what the kit saves.
5. `apps/portfolio/smoke.js`, `apps/quality-smoke.js`, `apps/check-pages.js`: the tests that open Vaivén.
6. `apps/projects.json`, `apps/portfolio/stories/mas-cerca.json`, `apps/portfolio/pictures/`: the card, the story and the picture.
7. `apps/mas-cerca/README.md`, `apps/mas-cerca/CLAUDE.md`, `README.md`, `THIRD-PARTY.md`: the records.

## Risk and the test that covers it
- Risk: a pair loses its place in the 36 questions. Test: the cases of the saved place, and `apps/portfolio/smoke.js`, which opens an older save inside the portfolio.
- Risk: a person in distress opens Ocho minutos. The case `kit: the crisis line is on the screen that opens Ocho minutos, outside what a person has to open` fails when the line moves.
- Risk: a page of a kit that nobody tested sounds like proof. The README and the pages say what a study found and what it did not.
- Removed callers: none

## Not in this change
Version bump, Version history entry and visual baseline: none. The risk level of the project in `ops/projects.json` stays as it is, because the owner sets it. More tools come in a pull request of their own. The publish of the portfolio follows the merge.

## How we will know
- Leading measure (read during the change): each tool starts with one tap from the first screen, in both languages, in the cases and in Chromium.
- Lagging measure (read after the change lands): a person who opens Vaivén on a phone says which tool they used, and with whom.

## Status
Proposed
