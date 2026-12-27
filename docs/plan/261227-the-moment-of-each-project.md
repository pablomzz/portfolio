# Plan: a visitor reads the need that each project is for

## Intent
`docs/intent/261227-the-moment-of-each-project.md`

## Spec
Written here, because the change is one block in one view:
1. Each story has `need` with three texts, in English and in Spanish: `job` ("When..., I want..., so..."), `instead` (what people may use) and `doubt` (what could hold them back, and what the design does about it).
2. "How it was built" shows them after "What it shows about my work", under "The need it is for". One line says that it is the need that Pablo designs for. No text says that people were asked.
3. `problems()` in `apps/portfolio/stories.js` names a missing text. Its rules for dates, long sentences and contractions hold for the new texts too.
4. "Why it exists" gets shorter in the stories where it says the same.

- Content: plain English. Spanish has "vos" and names no gender.
- UX: WCAG 2.2, levels A and AA, and `apps/portfolio/STUDIO.md`.

Skills: none
Prompt: "adding some details to each project from that point of view" (the owner, 27 December, on Jobs to be Done)

## Files to change, in order
1. `apps/portfolio/smoke.js`: the test.
2. `apps/portfolio/stories.js`, `apps/portfolio/page.html`: the block and its rules.
3. `apps/portfolio/stories/*.json`: the texts.
4. `apps/portfolio/README.md`, `docs/project/loop-learnings.md`, `docs/intent/261227-the-moment-of-each-project.md`: the records.

## Risk and the test that covers it
- Risk: a guess about people reads as research. The block says whose words they are, and the browser test looks for that line on each page.
- Risk: an answer of the design is not true. Claude compares each one with its record, and the owner reads the texts before a publish. `npm run risk` asks for no reader with a fresh context.
- Risk: the block breaks the page on a phone, or in the dark. Test: `apps/portfolio/smoke.js`, with axe, at each width.
- Removed callers: none

## Not in this change
Version bump, Version history entry and visual baseline: none. The publish of the portfolio waits for the owner.

## How we will know
- Leading measure (read during the change): the new test is red before the change and holds after it.
- Lagging measure (read after the change lands): a person who reads one page can say when they would use the project.

## Status
Proposed
