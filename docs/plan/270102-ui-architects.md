# Plan: the portfolio reads as one well-built interface

## Intent
none: the front page of the portfolio and the shared look over its projects. No coach-facing file of the kit changes.

## Spec
The owner asked on 2 January 2027: act as a team of UI architects, and improve the portfolio.

Four readers looked at each page with one point of view each: the way around, the shared parts, a phone, and access with states. Claude played each one, and no person has tested it. They opened the front page, the stories and the 14 projects, in light and in dark. What they found, and what changes:

**The way around**
- The button Back of the browser leads from a card to the slide of its project. It returns to the first slide, with the focus on the card. "Home" on the page about Pablo leads to the first slide too.
- An open project has no way to its story. The list at the top right starts with "How it was built". In a story, the same place opens the project.
- "What happens with your data" stands far down on the page about Pablo. It becomes a page of its own, with the same texts and the same address.
- On a computer, the groups in the list of names stand against each other. Each group gets room above it where the window has it. A window 900 pixels high still shows every name.
- On a phone, the button of the list says "Start here" and looks like the main action. It says "All projects" there. On each slide it is one line, so the page does not jump.

**What a person sees first**
- A story has the picture of its project in its empty half, on a computer.
- "How it was built" on a card looks like plain text. It gets a line under it.
- Between 900 and 1199 pixels, the cards of the first slide drop a strip of picture that nobody can read.
- The bar over a project takes the ground of the project: dark over the night of the museums, light over the map of Córdoba and over Vaivén.

**The shared parts** (`studio/parts.css`)
- New part `field`: one border that can be seen (3 to 1), one radius, 16 pixels of text, and one arrow for the lists to choose from.
- New part `note`: one look for "this is an example".
- Cards in the dark stop being pale grey. Buttons share their weight. Ticks take the colour of the project.

**A phone**
- Job Funnel: the place of a job no longer runs under its button, and a column scrolls with the page.
- Survival Kit: the words of its menu have 12 pixels, and 11 on the smallest phone, not 9 or 10.
- AI Coach Kit: on a tablet and on a phone held sideways, one bar stays, not three.
- AI Adoption Signals: the first story starts higher. The text on how to read a story folds.
- Coreuta, Roleplay Academy and Córdoba Cultural: a row of views that goes on shows it at its edge.
- AugenLoop: the sky starts at the bar.

**Access and states**
- The focus never hides under a bar that stays. The focus ring can be seen on the open view of both maps, on Coreuta by day and on the quiet arrow.
- On a computer, one press of the Tab key leads over the names to the project that shows.
- A project that takes more than twelve seconds to open says so, and offers to try again.

These stay as the owner decided: less about him, no key to the rings, the drop-down at the top right, the four cards with their order and their stamp, Inter, and the title faces.

Skills: none
Prompt: none

## Files to change, in order
1. `apps/portfolio/smoke.js` and `apps/quality-smoke.js`: the cases, which fail first.
2. `apps/portfolio/page.html`, `about.js`, `mistakes.js`, `stories.js`, `build.js`, and a new `your-data.js`.
3. `apps/projects.json`: `ground`, for a project that is always light or always dark.
4. `apps/portfolio/studio/`: `parts.css`, `build.js` and the files of the projects.
5. `apps/ai-signals/source/index.html` and `apps/movie-picks/source/index.html`.
6. `apps/portfolio/README.md`, `apps/portfolio/STUDIO.md`, `docs/decisions.md` and `docs/project/ideas.md`.

## Risk and the test that covers it
- Risk: a way back leads to another place, here or on claude.ai. Test: `npm run test:portfolio`, which has the site and claude.ai.
- Risk: the shared parts cut a text or hide a control in one of 14 projects. Test: `npm run test:quality -- all`, and pictures of each project before and after.
- Risk: the survival guide opens slower or its emergency panel moves. Test: `node tools/cases.js apps/survival-kit`. Only the size of the words of its menu changes.
- Removed callers: none. Lint shows no leftover.

## Not in this change
- The Library of the kit draws 153 cards at once on a phone. That is its source, and its suites in `tests/` may count the cards.
- A dark theme for Córdoba Cultural.
- The cover of the survival guide never stops moving. The owner likes that cover, so he decides.
- No publish of the site or of the page on claude.ai without the owner's yes.

## How we will know
- Leading measure (read during the change): pictures before and after, at 390 and 1440 pixels, in light and in dark.
- Lagging measure (read after the change lands): the owner on a computer and on a phone.

## Status
Accepted 270102 by owner, PR #108
