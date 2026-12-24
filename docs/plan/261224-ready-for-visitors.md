# Plan: ten projects that are ready for visitors

## Intent
`docs/intent/261224-ready-for-visitors.md`

## Spec
Written here, because each change is small and stands alone:
1. One browser test asks the same questions of each project, in both languages. It runs before any change, and its result is on record.
2. Reviewers take two projects each. They read the code, use the page without a browser window, and look for what the cases do not see. A finding needs a way to show it.
3. The worst comes first: lost data, a wrong number, a wrong safety step, then a person who cannot finish, then what a visitor sees as careless.
4. A repair comes after a case that fails for the reason that the finding gives.
5. A reader who did not write the changes reads the whole diff before the pull request.

- Content: plain English, sentences of 25 words or fewer, no contractions. Spanish as people speak in Córdoba, with "vos", and with words that name no gender.
- UX: WCAG 2.2, levels A and AA.
- Security: a page does not wait for another site when it opens. What a person typed never becomes code.

Skills: none
Prompt: the message of the owner on 24 December, named in the intent

## Files to change, in order
1. `apps/quality-smoke.js`, `package.json`, `package-lock.json`, `.github/workflows/ci.yml`: the test for all ten projects.
2. The source, the cases, `README.md` and `CLAUDE.md` of each project, `apps/*/**`, one project at a time, with their texts in `apps/languages/texts/`.
3. `apps/kit/src/app/`, `apps/kit/src/shell.html`, `apps/kit/src/style1.css`: what the review finds in the kit.
4. `apps/portfolio/`: what the review finds on the page that holds them.
5. The repository in general: `README.md`, `CLAUDE.md`, `.claude/rules/*`, `tools/*.js`, `docs/*/*`, `docs/building.md`, `REVIEW.md`, `CONTRIBUTING.md`, `.github/workflows/*`, `apps/*.js`.
6. `docs/reviews/261224-ready-for-visitors.md` and `docs/project/loop-learnings.md`: the record.

## Risk and the test that covers it
- Risk: a repair loses what a person saved. Test: the new test opens each project with damaged and with older saved data, and the cases of the project read the form of it.
- Risk: a new text has one language. Test: `npm run check:languages`.
- Risk: a change in the kit breaks a suite. Test: the full tests of the pull request.
- Risk: a safety text says something wrong. Test: the cases of the survival kit, and a reader who compares each step with its source.
- Removed callers: none

## Not in this change
Version bump, Version history entry, artifact publish and visual baseline: none. The live pages stay as they are.

## How we will know
- Leading measure (read during the change): the number of questions that fail in the new test, for each project, before and after.
- Lagging measure (read after the change lands): the share of planted mistakes that the cases catch, in `docs/sdlc/breaks.md`.

## Status
Proposed
