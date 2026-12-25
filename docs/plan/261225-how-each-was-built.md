# Plan: how each project was built, one press from its slide

## Intent
`docs/intent/261225-how-each-was-built.md`

## Spec
Written here, because the change is one view of the front page:
1. Each slide has a third control, "How it was built". It is a link, beside "Open" and "Details". The story is too long for the place of the picture on a phone, so it has a view of its own.
2. The view has an address, `#<id>-built`, so a person can send it. claude.ai passes on a plain name only, so it has no slash. The Back button of the browser returns to the slide.
3. The view opens under the sky of its project. It has the name, one sentence, and the button that opens the project. Then it has the intent, the choice, the technology, the six stages, what the project shows about Pablo, and what comes next.
4. All six stages show at once. A person who skims reads six names and six short texts, and presses nothing.
5. Each stage has one link to its proof in this repository.
6. The counts of cases and of caught mistakes come from `cases.json` and `docs/sdlc/breaks.md` at the build, so no text carries an old number.
7. A line at the end says where the stages come from, and that Anthropic has no part in this.
8. Second round, after the owner read the first: each story starts with the original idea, and says what the project shows about Pablo. No text has a date, and the build stops on one. The limits stay, as what comes next.

- Content: only facts with a record. Plain English, 25 words or fewer in a sentence.
- UX: WCAG 2.2, levels A and AA, and `apps/portfolio/STUDIO.md`.

Skills: plain-english@1a7189f
Prompt: the message of the owner on 25 December, named in the intent

## Files to change, in order
1. `apps/portfolio/smoke.js`: the tests, red first.
2. `apps/portfolio/stories/*.json`: the ten stories.
3. `apps/portfolio/stories.js`: reads and checks a story, and makes its view.
4. `apps/portfolio/build.js`, `apps/portfolio/page.html`: the link and the view.
5. `apps/portfolio/README.md`, `docs/intent/261225-how-each-was-built.md`: the records.

## Risk and the test that covers it
- Risk: a story claims something that did not happen, in front of an employer. Each statement comes from a named record, the session compares it with that record again before the pull request, and the owner reads the stories before a publish.
- Risk: the new view disturbs the carousel or an open project. Test: `apps/portfolio/smoke.js` goes from slide to story, to project, and back, and the older tests stay as they are.
- Risk: a link to a proof is gone after a move of files. Test: the build stops when a linked file does not exist.
- Removed callers: none

## Not in this change
Version bump, Version history entry and visual baseline: none. The publish of the portfolio waits for the owner.

## How we will know
- Leading measure (read during the change): the new tests are red before the change and hold after it.
- Lagging measure (read after the change lands): the owner uses the address of a story in an application.

## Status
Proposed
