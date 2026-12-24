# Plan: repairs from a test with thirty perspectives

## Intent
`docs/intent/261224-thirty-perspectives.md`

## Spec
Written here, because each change is small:
1. Claude works inside each project, also where the page around it gives each frame its own `window.claude` that nobody can define again.
2. The emergency panel has a contrast of 4.5 or more in each type of emergency, in light and in dark.
3. The front page says what Pablo works on, and links the code. The README links the portfolio, and the story of the SDLC links its records.
4. The Job Funnel says that a role fits a person, or that it has no gaps, only when it has something to compare it with.
5. The slide of the Job Funnel names the fields of its roles. A search that finds nothing says so.
6. The Job Funnel shows that it loads. When the details of the roles arrive late, it draws again what needs them.
7. A slide says when its project uses Claude, before a person opens it.
8. In the list of names, an arrow key goes to the next name from the one that has the focus.
9. The menu of the kit keeps its names for a reader when it is narrow.
10. The red button in the kit's settings has a contrast of 4.5 or more in dark mode. The row of views in the Roleplay Academy has a valid structure in each view.
11. The picture of the kit shows its first screen. In dark mode the pictures are less bright. Clarita la Cuenta says "this device".

- UX: WCAG 2.2, levels A and AA.
- Withdrawn: "read the details of the roles only when something needs them". It was built, and a fresh reader found five regressions. It saved 1.7 MB of 5, after the board shows.
- Withdrawn: "a later level of the Roleplay Academy does nothing". The levels are open. The press did nothing because of number 1.

Skills: none
Prompt: the message of the owner on 24 December, named in the intent

## Files to change, in order
1. `apps/portfolio/smoke.js`, `apps/quality-smoke.js`, `apps/job-funnel/cases.json`: the tests, red first.
2. `apps/portfolio/inside.js`, `apps/survival-kit/source/styles.css`: the two serious repairs.
3. `apps/portfolio/page.html`, `apps/portfolio/build.js`, `apps/projects.json`: the front page.
4. `apps/job-funnel/site/index.html`, `apps/languages/texts/job-funnel.es.json`: the board.
5. `apps/kit/page.css`, `apps/roleplay-academy/site/index.html`, `apps/lo-justo/source/index.html`, `apps/ai-native-sdlc/source/story.html`, and their translations: the smaller ones.
6. `apps/portfolio/pictures.js`, `apps/portfolio/pictures/*`: the picture of the kit.
7. `README.md`, `apps/portfolio/README.md`, `docs/incidents/`, `evals/cases/`, `docs/reviews/`, `docs/project/loop-learnings.md`: the records.

## Risk and the test that covers it
- Risk: the repair of Claude breaks a page where `window.claude` can still be defined. Test: `npm run test:portfolio` uses the form of claude.ai, and `npm run test:quality` has frames with no `window.claude`.
- Risk: a role has old or missing details, because they load later. Test: `npm run test:funnel`, and the cases of the project.
- Risk: the front page loses a name or a slide on a small screen. Test: `npm run test:portfolio`, at three widths.
- Removed callers: none

## Not in this change
Version bump, Version history entry and visual baseline: none. The own pages of the kit, the Job Funnel and Clarita la Cuenta get these changes when someone publishes them.

## How we will know
- Leading measure (read during the change): the new checks are red before the repairs and hold after them.
- Lagging measure (read after the change lands): Claude answers inside the Roleplay Academy on the live page. Read on 24 December 2026 at 15:41: yes. The owner started the first scene on a phone, and the game master answered.

## Status
Accepted 261224 by owner
