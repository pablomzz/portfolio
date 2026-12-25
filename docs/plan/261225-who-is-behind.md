# Plan: who is behind the projects, in the first screen

## Intent
`docs/intent/261225-who-is-behind.md`

## Spec
Written here, because the change is the front page and one view of it:
1. The carousel starts with a slide about Pablo: the role, the name, what Pablo does, what drives the work, a button to the page about Pablo, a button to write, and four places to start. Four facts and the tools come after them, as support.
2. `#about` opens the page about Pablo. It has who Pablo is, the way of working in four small steps, the work in companies, and the path with its years. Then it shows where each skill is in a project, three numbers that anyone can check in this repository, certificates, talks, studies, tools, and who does what here. A button prints it or saves it as a PDF.
3. The names are in two groups. "AI at work" has the AugenLoop Toolkit, the Reinvention Kit and the AI-Native SDLC, and "More, in everyday apps" has the other seven. Each name says first what the project shows, and under it how it is called.
4. Each slide has a label: what its project is an example of.
5. The page and the stories speak as "I". The view "How it was built" starts with what the project shows, and ends with a way to the page about Pablo and to write.
6. The foot invites a person to talk, and no longer only to report a problem.
7. Each button says its project to a person who hears the page. The main heading is the name of Pablo.
8. The count of the slides counts projects: the slide about Pablo has no number.
9. `README.md` has the same order and groups, and says what the work is made of before the list of small projects.

- Content: only facts from the owner's own CV. Plain English, 25 words or fewer in a sentence.
- UX: WCAG 2.2, levels A and AA, and `apps/portfolio/STUDIO.md`.

Skills: none
Prompt: the message of the owner on 25 December, named in the intent

## Files to change, in order
1. `apps/portfolio/smoke.js`, `apps/quality-smoke.js`: the tests.
2. `apps/projects.json`, `apps/portfolio/about.json`: the texts.
3. `apps/portfolio/about.js`, `apps/portfolio/stories.js`, `apps/portfolio/build.js`, `apps/portfolio/page.html`: the slide, the view and the groups.
4. `README.md`, `apps/portfolio/README.md`, `apps/portfolio/STUDIO.md`, `docs/intent/261225-who-is-behind.md`: the records.

## Risk and the test that covers it
- Risk: a public text says something about Pablo that is not true or not for the public. Each fact is in the owner's own CV, and the owner reads the page before a merge.
- Risk: one more slide disturbs the carousel. Test: `apps/portfolio/smoke.js` keeps its older tests of each way to move, and starts them from the new first slide.
- Risk: an old address opens another project. Test: the addresses in `apps/portfolio/smoke.js` stay the same.
- Removed callers: none

## Not in this change
Version bump, Version history entry and visual baseline: none. The publish of the portfolio waits for the owner.

## How we will know
- Leading measure (read during the change): the tests of the first screen are red before the change and hold after it.
- Lagging measure (read after the change lands): the owner sends `#about` to a new contact.

## Status
Proposed
