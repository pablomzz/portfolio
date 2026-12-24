# Review: ten projects that are ready for visitors

Read on 24 December 2026, before the pull request.

**Who read it:** sessions of Claude, each with a fresh context. No person has read these changes. Five of them looked for problems, two projects each. Three others read the repairs, and none of the three wrote them. They got the diff and `REVIEW.md`, and tried to lose a person's data, to reach a wrong number, and to find a wrong safety step.

## The new test, before and after
`apps/quality-smoke.js` opens the ten projects in a real browser, 71 pages in both languages. It ran on the old code first.

| | Questions that hold |
|---|---|
| Before any change | 804 of 923 |
| After the first pass | 928 of 935 |
| After the readers and the second pass | 938 of 941, and the last 3 were mistakes in the test |
| After the last reading | 941 of 941 |

The largest group before: each of the 71 pages stayed white for as long as one font server did not answer. The rest was damaged saved data that closed a project for good, places that the keyboard could not see, and weak contrast.

## The first pass
It asked about lost data, wrong numbers, accessibility, small screens and dark mode, a browser that keeps nothing, text that becomes code, safety texts, both languages, and the speed of the checks. The case or the test of each repair says what it came from, in its `from` line. The main ones:

| Project | What changed |
|---|---|
| Reinvention Kit | Two tabs no longer delete the work of each other. Long notes are no longer cut in silence. Texts about parts that do not exist are gone |
| Job Funnel | Two tabs keep the newer copy. A list that does not load says so. A role that leaves the list stays on the board with its notes |
| Survival guide | The emergency button works before the whole page is there. First aid has the steps for a person who does not breathe. A car floats in 30 cm of water, and the guide said 60 |
| Noche de los Museos | It works when the map does not load. The button to go back closes a museum |
| AugenLoop Toolkit | Pull requests from two repositories are counted right. A sample asks before it replaces real numbers. The first path can be walked to its end |
| Tanteo | The secret number no longer shows after a reload. A double click no longer skips the result. A new game has new scenes |
| Roleplay Academy | Rules of three games are right. Content from a safety card stays out of later scenes. Four features that nobody could reach are gone |
| Coreuta | The range test hears only sung notes. A file that is not a recording changes nothing. The song of the day changes at midnight |
| Vaivén | A reload keeps the clock of four minutes. The end has a sound and a vibration. A pinch to zoom does not turn the page |
| Clarita la Cuenta | "2 x 4500" is refused and explained, because it became one number. Two tabs join their lists. It warns when it cannot save |
| The page that holds them | A phone gets only its own language and no hidden pictures. Links that leave open a new tab |

For the repository: one browser test for ten projects, no page that waits for another site, all the checks in half the time with the reason of each failure, and a `CLAUDE.md` that is half as long and speaks of all ten.

## The second pass
Every question of the first pass was about today. None asked about **time**: what becomes false, red or annoying when nobody touches the repository for a year. A public portfolio of one person can stay as it is for months, so this was the angle that was missing. The clock of each page and each check went forward, up to 400 days.

- `check:config` would have failed from 26 January 2027 for everybody, because `REVIEW.md` had an age limit. Repaired: a date no longer makes a check red.
- A weekly task would have added the same comment to GitHub each week. It now speaks once.
- Some plans, prices and promises had no year or a past date. They now say when they were true, or do not depend on a date.
- After the night of 31 October, Noche de los Museos still spoke of tonight.
- The kit kept a person in a plan from last year. It now offers a new start.

`npm run later` runs the checks as they would be 400 days from now.

## What the readers of the repairs found
| Reading | Important | Smaller | What became of it |
|---|---|---|---|
| The kit, the Job Funnel and the guide | 7 | 7 | The important ones are repaired |
| The other projects and the repository | 3 | 7 | The important ones are repaired |
| The repairs of the two readings above | 3 | 7 | The important ones are repaired. One: a new first aid step could leave a person on their back, because it said not to move someone after any fall |

All three of the last reading were in the repairs, not in the old code. That is why the last reading was needed.

After that, the full tests of the pull request found one more: a person who finished the last part of the kit with few ticks lost the list of what to do next. It is back.

Left as it is, with a reason: a typed date in the kit moves the focus once when its week changes. In the guide, a removed row of the list comes back without the focus.

## Not read and not tried
- The guide was compared with official sources by a session, and not by a person with first aid training. That reading is still needed.
- A real phone, a real screen reader, Safari, paper, and an account of claude.ai.
- The rules of Far West, Hitos, Comandos, Stormbringer, and Lasers & Feelings were not compared with their books.
- The pictures in `apps/portfolio/pictures` were not taken again.
- The live pages do not have these repairs.

Findings: important=13 nit=21
