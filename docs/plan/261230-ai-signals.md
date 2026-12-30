# Plan: a page of AI news for AI champions

## Intent
none: a new project. No coach-facing file of the kit changes.

## Spec
The owner asked on 30 December 2026 for a new prototype: the AI news that he follows, through the lens of AI transformation and enablement.

- A static page with no AI inside. It opens on the site.
- Newest story first, by the date of its source. Filters, and a sign of how fresh each story is.
- Each story says what its source says, what it does not show, and links it.
- Each story has a note for AI champions, marked as the view of the page, and one thing to try where it fits.
- A like and a comment for each story, with the ratings database. A comment waits until the owner approves it.
- Each story has its own short address to share, LinkedIn first. The preview shows its title.
- Public repository: nothing that is only for the owner.
- OpenDyslexic is the reading font by default, on this page only, with Inter one button away.
- A pass on the screen and its access (WCAG 2.2), and a pass on the architecture, as the other projects had.
- The headlines say who makes a claim. A source that sells what it measures is marked.

Skills: none
Prompt: none

## Files to change, in order
1. `apps/ai-signals/`: data, rules, cases, page and build.
2. `apps/reviews/`: the like and the comment of a story, and the rule of the database for the ids of stories.
3. `apps/site/`: the short address of each story.
4. `apps/projects.json`, `apps/languages/`, `apps/portfolio/` (story, look, pictures, card), `ops/projects.json`, `refresh/`.
5. What comes with a new project: `apps/README.md`, `apps/check-pages.js`, `apps/quality-smoke.js`, `THIRD-PARTY.md`, `docs/decisions.md`, `docs/sdlc/breaks.md`, `refresh/README.md`, `refresh/ai-signals.md`.
6. Added the same day, at the owner's ask: AI Adoption Signals is the fourth card of the first slide, with a "New" stamp (`apps/portfolio/start.json`, `start.js`, `page.html`, `apps/site/share.js`).
7. From the review: `.github/workflows/reviews-awake.yml` counts the comments that wait in every project.
8. `docs/reviews/261230-ai-signals.md`: who read the change, and what became of each finding.
9. At the owner's ask, the learnings for a next project: `apps/portfolio/README.md` and `docs/project/loop-learnings.md`.

## Risk and the test that covers it
- Risk: a number that a source does not say. Test: a person opens each link, and `node apps/ai-signals/data-test.js` asks for the source and the limit of each story.
- Risk: the new rule of the database lets through more than stories. Test: `npm run check:reviews` asks the real rules and the stand-in the same questions.
- Removed callers: none.

## Order of release
The new `setup.sql` and `visits.sql` run on the database before the merge, because a merge publishes the site.

## Not in this change
A merge or a publish. The owner says yes first. The migration of the database is run by the owner's assistant, not by this change.

## How we will know
- Leading measure: all checks are green.
- Lagging measure: visits, likes and comments of the page.

## Status
Built, waiting for the owner
