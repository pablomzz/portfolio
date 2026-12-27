# Coach panel, 25 October 2026: the second run, after the one-hour change

The same 31 coaches and the same walked weeks as the first run (`docs/project/coach-panel-261025-findings.md`). Three agents read the page built at `2423a99`, after the five pack sessions merged. Their reports are in `docs/project/coach-panel-261025/rerun/` (AB, CD and EF).

## The count
| Group | Card | Walked weeks | Fit before | Fit after |
|---|---|---|---|---|
| A | `aen` | 8 | about 3 | 8 |
| B | `safety` | 8 | about 2 | 7 |
| C | `atl` | 10 | 2 | 6 |
| D | `ai` | 8 | 1 | 2 |
| E | `fdpm` | 10 | 2 | 8 |
| All | | 44 | about 10 | 31 |

"Fit" means the core takes 60 minutes or less for most of the group's coaches, or 65 minutes as "about even". The minutes are the agents' estimates from the text, not timings.

## Group F, the whole week, in the browser
- Fixed: the weekday strip and Reports read each card's own store (F1, F2). Open on today's card goes to Today (F8). Every time label says one hour (F10). The Overview counts plan weeks (F11).
- Partly fixed: at 390 px, today's line moved from y 1141 to y 302 (F9). "Your hour this week" is now lower, at y 1105, under the strip.
- Still open: one calendar for five cards (F3 to F7), and text size, targets and keyboard order (F12 to F18). The strip does not redraw after a tick until the next render (F19).
- F1 holds only when the cards share a start date, which is F3.

## Fixed on the branch after this run
The run found these, and the branch fixed them before the pull request:
- Eleven prep and closing weeks had a core index past their targets, so every target counted. Each now has one core target. This was the main cost in the `atl` and `safety` closes.
- Today now names a week's reading slice (`crs`), as Path does. A test (`cert`) is never cut into a slice.
- `atl` week 2's core read named an item that was not in the week. It is now the Loom test.
- The cards' own loop lines asked for a 30-minute block and three summaries. They now fit the minutes.
- Old times outside the packs: the minimum week, a Reports note and four advisory lines. `check:hours` now reads every app and data file.
- The Field tab said eight conversations in each part. It says four, as the cards do.

## Still open after this run
- `ai` fits 2 of 8 walked weeks. Its checkpoints still hold about 60 minutes of tasks under a 40-minute label, and weeks 12, 18 and 30 run 60 to 95 minutes. This is the first item for the next change.
  - 261226: the nine checkpoints now add up to 40 minutes (`docs/project/checkpoint-minutes.md`), and a case keeps it. Still open: weeks 18 and 30, Week 0 and the closing week, and the core target of week 16, a Forge app that needs a session of its own.
- `atl` week 3 (a 60-minute exam), week 19 and week 29 run 65 to 80 minutes.
- Today: the strip pushes "Your hour this week" off the first screen on a phone, and the "Apply it" line of a long Library item can contradict the week's slice.
- The next run should start from a page that has all the fixes above, and should count the same 44 weeks again.
