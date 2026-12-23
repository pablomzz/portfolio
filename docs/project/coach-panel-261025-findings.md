# Coach panel, 25 October 2026: joined findings

Panel: 31 simulated coaches, one hour each weekday (`docs/project/coach-panel.md`). Six agents played them on the page built from `main` at `fdbb5f2` (generator `Reinvention Kit 261025.231`). Each agent's own report is in `docs/project/coach-panel-261025/` (A to F). The intent is `docs/intent/261025-one-hour-weekday.md`.

## The verdict
- 131 findings in all: A 25, B 25, C 21, D 18, E 23, F 19.
- Groups A to E estimated 44 walked weeks. About 10 fit their core in 60 minutes: mostly week 12, the prep week before Part 2, and one Part 3 week. Week 0, the prep weeks and the closing week take 75 to 240 minutes. Most teaching weeks take 80 to 280 minutes.
- Every group found the same first cause: the page plans two hours a week for each card, and some weeks plan three.
- Group F found a bug that is not about time. The views that show all five cards read only the open card's store. So the weekday strip, the Overview progress line and Reports "Each card" never show another card's work.

## Themes, counted
"Coaches" counts the coaches who hit the theme. A theme is fixed in this change, planned for a later change, or closed with a reason.

| # | Theme | Findings | Coaches | Decision |
|---|---|---|---|---|
| T1 | The page says two hours a week, and the reading line says 45 to 90 minutes | A1, A19, B1, B19, C1, C15, C21, D1, D16, E1, E16, F10 | 31 | This change: one hour everywhere, read from the level |
| T2 | Week 0, the prep weeks and the closing week ask for three hours | A2, A24, B7, B17, C12, C13, D3, E12, E15 | 25 | This change: one session of about one hour, one core target |
| T3 | Today says "two things", then "these three" | A3, B20, C14, D10, E17 | 25 | This change: one rule, the core is the week |
| T4 | Today's hour is not the first thing on the page; Open goes to Path | A17, B23, E18, F8, F9, F15 | 31 | This change: today's card line first, Open goes to Today on today's card |
| T5 | Cross-card views read the wrong store | F1, F2, F19 | 31 | This change: one read-only helper, test first |
| T6 | Recall and the Friday review do not fit the hour | A18, A20, E2 | 10 | This change: one five-minute Recall session in each hour, a ten-minute review inside the hour |
| T7 | Checkpoints ask for 90 minutes | D2, D13 | 5 | This change: 40 minutes, and the checkpoint is that week's build |
| T8 | Heavy weeks: builds, tests and reads that need two to four hours | A5, A12, A14, B2, B3, B4, B11, B16, C2, C3, C6, C10, C11, C19, D4, D6, D7, D17, E5, E6, E7, E10, E23 | 25 | This change, in part: each card trims its heaviest walked weeks by JSON path. The rest is the next panel run's work |
| T9 | People work every week: a conversation each week, meetings with no way out | C9, D15, E3, E4, E8, E9, E14 | 15 | This change: one conversation every second or third week, and an "if no one is free" line |
| T10 | No route for a coach without code, admin rights or a public voice | A8, B5, B6, B8, C16, C17, C18, D5, D11, E19 | 18 | This change, in part: no-code and private-post lines in the packs. Later: a separate "no code yet" field (`buildLite`) |
| T11 | Readings and words that do not fit the card | A6, A9, A10, A11, A13, A23, A25, B12, B13, B14, B15, B21, B22, D12, D18, E20, E22 | 20 | This change, in part: wrong or missing items in walked weeks. Later: plain definitions for terms |
| T12 | The solo coach is asked for a reviewer, a manager or a release manager | A15, B9, B10, B18 | 10 | This change: solo wording in the walked weeks |
| T13 | Each card keeps its own calendar and pauses | F3, F4, F5 | 6 (all who use five cards) | Later intent: one calendar for five cards needs a data migration |
| T14 | Missed weeks and past start dates get no message | A16, F6, F7 | 8 | Later intent, with T13 |
| T15 | Text does not scale, small targets, keyboard order | F12, F13, F14, F16, F17, F18 | 4 | Later intent: a page-wide style change, planned on its own |
| T16 | Cost and plan facts for Rovo; paid exams | C4, C5, C7, C20 | 5 | This change, in part: Week 0 asks for the plan and a budget line. Later: check the trial dates against the facts |
| T17 | Part 2 of `ai` repeats the `atl` card | D8, D9 | 5 | Later intent: a new subject for a part is a content decision for the owner |
| T18 | Coaches who already know a week have no skip | C8, D14, E21, A22 | 6 | Later: "I can already show this" for Part 1 weeks |
| T19 | Small bugs: a missing space, the 36 against 40 count, "two weeks" left in week 30 | B24, F11, D12 | 31 | This change |
| T20 | Positive: the test weeks fit Grace and Jonas | B25 | 2 | Closed: no change needed |

## The one-hour split
All five groups proposed the same split, which keeps the owner's shares from 18 October 2026: practice 50%, consume 30%, retrieve 10%, feedback 5%, publish 5%. On one hour that is 30, 18, 6, 3 and 3 minutes.

## What the panel cannot tell us
The coaches are simulated. Their minute estimates are guesses from the text, not timings. When real coaches use the kit, their timings replace these. The next panel run reads the page after this change and checks the same walked weeks.
