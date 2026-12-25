# Plan: who is behind the projects, in the first screen

## Intent
`docs/intent/261225-who-is-behind.md`

## Spec
Written here, because the change is the front page and one view of it:
1. The carousel starts with a slide about Pablo: what he does, his name, one sentence, three facts, a button to the page about him, a button to write to him, and three places to start.
2. `#about` opens the page about him: what he does, how he works with people, how he measures, where each of these shows in a project, his path, talks, certificates, languages, and who does what here.
3. The names are in two groups. "AI at work" has the AugenLoop Toolkit, the Reinvention Kit and the AI-Native SDLC, each with a few words under its name. "Everyday life" has the other seven.
4. Each slide has a label: what its project is an example of.
5. The view "How it was built" starts with what the project shows, and ends with a way to the page about Pablo and to write to him.
6. The foot invites a person to talk, and no longer only to report a problem.
7. Each button says its project to a person who hears the page. The main heading is the name of Pablo.
8. The count of the slides counts projects: the slide about Pablo has no number.
9. `README.md` has the same order and groups, and says what the work is made of before the list of small projects.

- Content: only facts that the owner wrote about himself. Plain English, 25 words or fewer in a sentence.
- UX: WCAG 2.2, levels A and AA, and `apps/portfolio/STUDIO.md`.

Skills: none
Prompt: the message of the owner on 25 December, named in the intent

## Files to change, in order
1. `apps/portfolio/smoke.js`, `apps/quality-smoke.js`: the tests.
2. `apps/projects.json`, `apps/portfolio/about.json`: the texts.
3. `apps/portfolio/about.js`, `apps/portfolio/stories.js`, `apps/portfolio/build.js`, `apps/portfolio/page.html`: the slide, the view and the groups.
4. `README.md`, `apps/portfolio/README.md`, `apps/portfolio/STUDIO.md`, `docs/intent/261225-who-is-behind.md`: the records.

## Risk and the test that covers it
- Risk: a public text says something about Pablo that is not true or not his to publish. Each fact has a source in his own words, and the owner reads the page before a merge.
- Risk: one more slide disturbs the carousel. Test: `apps/portfolio/smoke.js` keeps its older tests of each way to move, and starts them from the new first slide.
- Risk: an old address opens another project. Test: the addresses in `apps/portfolio/smoke.js` stay the same.
- Removed callers: none

## Not in this change
Version bump, Version history entry and visual baseline: none. The publish of the portfolio waits for the owner.

## How we will know
- Leading measure (read during the change): the tests of the first screen are red before the change and hold after it.
- Lagging measure (read after the change lands): the owner sends `#about` to a person who does not know him.

## Status
Proposed
