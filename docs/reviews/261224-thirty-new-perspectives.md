# Review: repairs from a second test, with thirty new perspectives

Read on 24 December 2026, before the pull request.

**Who read it:** one session of Claude with a fresh context, which did not write the change. It got the branch and `REVIEW.md`, and ran the branch beside `main`. No person has read it. The session that wrote the change made and tested the repairs below, and nobody else has read them.

## Important findings
| Finding | What became of it |
|---|---|
| In Spanish, most areas of work match no role, because the job files have their names in English. It was so on `main` too | Fixed: the names stay in the code, and change on the screen only. With the live jobs, each of the seven areas now has the same number in both languages. Test in `apps/quality-smoke.js`, red on `main` |
| In Spanish, the years that a posting asks for were added again at each new count, and the score fell | Fixed: the text stays in English in the code. The same test counts four times |
| The reader of a CV with simple rules put wrong words in boxes that were empty before: "Portfolio" as a place, "Top Skills" as a headline | Fixed: only two clear forms count, and in doubt a box stays empty. Five more examples in `cases.json` |

## Small findings
- Fixed: English words inside longer Spanish lines of the board and the Compass. The printed walk was dark on dark when a person prints the grounds too. The plan did not list two files.

## What held
A saved board of the owner keeps its stages, stars, notes and CV. No safety text of the guide changed: only the form of a number, a label and the menu. An exact half now rounds up there. The header of the kit from 600 to 1000 pixels, the menu of the guide from 760 to 1100, the focus in high contrast, the printed front page, the new sentence of Tanteo, and the games for children.

## Left open
- A plan that somebody made in Grow in Spanish has its gaps under their Spanish names. They stay in the saved data, and no longer join the list.
- Three links on the home of the guide show no outline for the Tab key in high contrast. This change does not touch them.
- `job-funnel/cv.html` is 1 pixel too wide at 320 pixels in the Chromium of the cloud container, as before.

## Not read and not tried
A real phone, Safari, a real screen reader, Windows itself, a real printer, and real answers of Claude.

Findings: important=3 nit=3
