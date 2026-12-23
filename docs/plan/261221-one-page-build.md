# Plan: the one page for real, with a move for saved data

## Intent
Link to `docs/intent/261221-one-page.md`. Its Status is Accepted.

## Spec
Link to `docs/spec/261221-one-page.md`.

Skills: none
Prompt: "Yes, build it", then the reviews that the owner asked for in chat (see the spec)

## Files to change, in order
1. `apps/one-page/move-smoke.js`, `package.json` and `.github/workflows/ci.yml`: the browser test, first and failing. It saves a made-up board on the old page and loads it on the new one, with a made-up account.
2. `apps/job-funnel/site/move.js` and `apps/job-funnel/site/index.html`: the save, the load, the notice and the offer.
3. `apps/one-page/page.js` and `apps/one-page/jobs-look.css`: the frame that can reload, the downloads, and the look of the offer.
4. `README.md`, `CONTRIBUTING.md`, `REVIEW.md` and `apps/job-funnel/README.md`: one page, its build and its publish steps.
5. `apps/one-page/smoke.js` and `apps/one-page/move-smoke.js`: checks for the review findings, before the fixes. They cover the short menu, Undo, the counts after a load, and two devices.
6. `apps/one-page/build.js`, `apps/one-page/page.js`, `apps/one-page/page.css`, `apps/one-page/jobs-look.css` and `apps/one-page/jobs-look.js`: the menu of 12 views, the step picker, shorter texts and the calmer look.
7. `apps/job-funnel/site/index.html`, `move.js`, `cv.js`, `coach.js`, `compass.js`, `compass.html`, `grow.js` and `grow.html`: the fixes from the 25 simulated users, data safety first.
8. `apps/one-page/public-data.js`, `apps/one-page/build.js`, `apps/one-page/smoke.js` and `package.json`: the page for everyone, and its check. The neutral start in `apps/job-funnel/site/compass.js`.
9. `apps/one-page/build.js`, `apps/one-page/page.js` and `apps/job-funnel/site/index.html`: AI transformation and enablement first, the rest folded.
10. `apps/one-page/crowd.js`, `apps/one-page/test-page.js`, `package.json` and `.github/workflows/ci.yml`: 100 simulated users in a real browser, before the fixes that they ask for in `apps/one-page/` and `apps/job-funnel/site/cv.js`.
11. `docs/project/loop-learnings.md`: the loop entries.

## Risk and the test that covers it
- Risk: a load loses or mixes saved data. Test: `move-smoke.js` compares each saved item before and after, asks before it replaces data, and refuses a wrong file.
- Risk: a load changes the kit's saved data, because both apps have a document named `coach`. Test: `move-smoke.js` checks that the kit's document is the same after the load.
- Risk: an open view writes old data after the load. Test: `move-smoke.js` loads while the CV view is open and has a change that is not saved yet.
- Risk: two devices change the board at the same time and one change is lost. Test: `move-smoke.js` changes the account copy while the board is open, and both changes stay.
- Risk: data that only the account holds is replaced without a question. Test: `move-smoke.js` loads a file in a new browser, and the page asks first.
- Risk: a view leaves the menu and nobody can reach it. Test: `smoke.js` opens the quiet views from their links.
- Risk: the public page serves data made for one reader. Test: `npm run check:public`, and the check on the built folder before a publish.
- Risk: the AI focus hides a role that the person applied to. Test: a moved or starred role always shows, checked with a role outside the focus.
- Risk: the frame reloads and the menu loses it. Test: `move-smoke.js` opens the views again after the reload.
- Removed callers: none.

## Not in this change
No version bump, Version history entry, publish of a live page or visual baseline. The live saved data of the owner does not move. Each of these waits for the owner.

## How we will know
- Leading measure (read during the change): the move test passes in CI.
- Lagging measure (read after the change lands): the owner's board, stars and CV are on the new page, and the old page can close.

## Status
Proposed
