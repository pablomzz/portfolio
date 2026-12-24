# Plan: the portfolio opens with a carousel

## Intent
`docs/intent/261224-carousel-front-page.md`

## Spec
Written here, because the change is one page:
1. One slide for each project, with its name, one sentence, one main button, its details, and a picture. The edge of the next slide always shows.
2. The ten names stay beside the slides on a computer and under them on a phone. A press goes straight to a project.
3. The carousel is a native scroller. A finger, a trackpad, the arrow keys, the two arrows and the edge of the next slide each move one step. A longer way jumps.
4. Only the slide that shows takes the focus and is read aloud. A change is told to a reader.
5. On a phone a picture shows the part that a person can read there. `projects.json` says which part.
6. Only the picture that shows and its neighbours load.
7. The pictures of the kit and the Job Funnel lose their old row of links, because the portfolio hides it.

- UX: WCAG 2.2, levels A and AA, and the rules in `apps/portfolio/STUDIO.md`.
- A conflict: usability research says that people reach few slides of a long carousel. The ten names answer it.

Skills: none
Prompt: the messages of the owner on 24 December, named in the intent

## Files to change, in order
1. `apps/portfolio/page.html`, `apps/portfolio/build.js`, `apps/projects.json`: the front page.
2. `apps/portfolio/pictures.js`, `apps/portfolio/pictures/*`: the pictures without the old row.
3. `apps/portfolio/smoke.js`, `apps/quality-smoke.js`: the browser tests.
4. `apps/portfolio/README.md`, `apps/portfolio/STUDIO.md`: what a new project needs, and how the front page looks.
5. `docs/intent/261224-carousel-front-page.md`: the intent.

## Risk and the test that covers it
- Risk: a project cannot be reached, or Back loses the place. Test: `npm run test:portfolio` opens each project from its slide and comes back to it, at three widths, in light and dark.
- Risk: a swipe skips a slide or stops between two. Test: the same command, with a real touch.
- Risk: a word is cut, or a picture leaves a hole. Test: the same command measures both on each slide.
- Risk: the page loads all twenty pictures. Test: `npm run test:quality -- portfolio`.
- Removed callers: none

## Not in this change
Version bump, Version history entry and visual baseline: none. The live portfolio gets the new front page when someone publishes it, after the merge.

## How we will know
- Leading measure (read during the change): each check of the two browser tests holds.
- Lagging measure (read after the change lands): none. The page counts no visitors.

## Status
Built, on the branch `claude/carousel-front-page`
