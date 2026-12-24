# Review: repairs from a test with thirty perspectives

Read on 24 December 2026, before the pull request.

**Who read it:** one session of Claude with a fresh context, which did not write the changes. It got the diff and `REVIEW.md`, and ran the branch beside `main`. No person has read these changes yet.

## What it found
| # | Important finding | What became of it |
|---|---|---|
| 0 | `check:flow` was red, because the stage map was older than its numbers | Fixed: `node tools/flow.js --write` |
| 1 | The first role that a person opens got the wrong advice, because the number of applicants came late | Fixed: the advice is drawn again. Test in `apps/quality-smoke.js` |
| 2 | A card kept an old match after the person added a CV | Fixed: the cards and the order start again when the details arrive. No test |
| 3 | What a person typed in the CV panel disappeared when the details arrived | Fixed: the panel stays, and only its list of matches is drawn again. No test |
| 4 | A search said that nothing matches while the details were on their way, and a reader never heard the correction | Fixed: the search runs again and says the new count. Same test as 1 |
| 5 | The interview coach started without the first lines of the example roles | Fixed: the details load when the page is idle, as before this branch |
| 6 | Without a CV the board still said "Suggested". With a CV it showed the gaps that were found for another reader | Fixed: neither shows. The test asks for the tag and the sentence |

Findings 1 to 5 came from one idea of this branch: to read the details of the roles only when something needs them. It is withdrawn. The repairs for a late arrival stay, because a slow network had the same problem before.

Smaller ones that were repaired: a long search word is cut no more, a locked `window.claude` that refuses the change says so in the console, and the plan names the right test. Two stay. `contrast` in `apps/quality-smoke.js` does not read a ground made with a gradient or with opacity. After the details fail to load, an open role shows "…" for its work mode, as before.

## What held
Claude in each project, also in the frames inside the Job Funnel, with the data of each project apart. The emergency panel in seven types, two languages, light and dark, at two widths, on the screen and on paper. The sample profile of the kit in five plans and two languages. The arrows, the language switch and the foot of the front page.

## Not read and not tried
- A real phone, Safari, a real screen reader, and real answers of Claude.
- Two tabs, or a save from another device, at the moment when the details arrive.
- `job-funnel/cv.html` is 1 pixel too wide at 320 pixels in the Chromium of the cloud container. It is so on `main` too, and it stays.

Findings: important=7 nit=7
