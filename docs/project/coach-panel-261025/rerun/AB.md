# Coach panel, second run: Groups A (`aen`, coaches 1-5) and B (`safety`, coaches 6-10)

Commit 2423a99. Page: `scratchpad/panel2/page.html` (generator "Reinvention Kit 261025.231").
Method as in `docs/project/coach-panel.md`. The same weeks as the first run were walked.
Sources: `src/packs/aen.json`, `src/packs/safety.json`, `src/app/05-today.js`, `src/app/02m-model.js`, `src/app/06-path.js`, `src/data/40-loop.js`.
Browser: Playwright at 390px, Today for aen weeks 1, 6, 12 and safety weeks 1, 6, 12 (clock fixed on the card's weekday).
Core = what Today lists under "Your hour this week": core target + Build + core read.
Consume budget at the one-hour level is 18 minutes (`LOOP_HOURS_BY_LEVEL.light.consume` 0.3 h).
Prep 2 and the close have no valid core index (see N1), so the page counts every target there. The estimates do the same.

## Group A: Monday, `aen`

Per-coach order: Ana / Bruno / Carla / Diego / Elena (minutes).

| week | before (first run) | after, per coach | after (median) | fits? |
|---|---|---|---|---|
| Week 0 | 150 to 180 | 55 / 55 / 35 / 40 / 40 | 40 | yes |
| W1 | 80 | 60 / 60 / 55 / 60 / 75 | 60 | yes (Elena over by 15) |
| W6 | 125 | 55 / 50 / 55 / 55 / 60 | 55 | yes, if the coach follows Path's 10-minute slice (Today shows OPS-03 as ~1 h, N2) |
| W12 | 63 | 50 / 50 / 50 / 50 / 55 | 50 | yes |
| Prep 2 | 65 | 55 / 55 / 50 / 55 / 60 | 55 | yes (45 without the two "If you have time" targets) |
| W18 | 85 to 100 | 65 / 65 / 55 / 70 / 65 | 65 | about even (Diego over when no learner is free on Monday) |
| W31 | 60 | 55 / 55 / 50 / 55 / 60 | 55 | yes |
| Close | 105 | 60 / 60 / 55 / 60 / 60 | 60 | yes (40 without the two "If you have time" targets) |

Notes: W0 core is now target[0] + the two notes and tool rules + the FND-03 first lesson. Ana and Bruno still add about 15 minutes for tool rules.
W1: the reviewer ask moved to extras and the three questions are written (saves about 15). W18: setup 20 + session 30 + notes 10 + LRN-10 7.

## Group B: Tuesday, `safety`

| week | before: Farid / Grace / Hugo / Iris / Jonas | after: Farid / Grace / Hugo / Iris / Jonas | after (median) | fits? |
|---|---|---|---|---|
| Week 0 | 75 / 55 / 90 / 90 / 45 | 45 / 35 / 40 / 40 / 30 | 40 | yes |
| W1 | 280 / 230 / 230 / 220 / 240 | 65 / 45 / 50 / 45 / 45 | 45 | yes (Farid about even) |
| W6 | 80 / 50 / stuck / stuck / 45 | 60 / 45 / 55 / 55 / 40 | 55 | yes (no-code route now exists) |
| W12 | 65 / 50 / 50 / 45 / 50 | 70 / 55 / 55 / 50 / 50 | 55 | yes (Farid over by 10) |
| Prep 2 | 70 / 55 / 120+ / 120+ / 45 | 70 / 50 / 60 / 60 / 45 | 60 | yes (Hugo and Iris set up the no-code chat assistant) |
| W18 | 75 / 55 / 60 / 60 / 50 | 65 / 50 / 55 / 55 / 50 | 55 | yes |
| W30 | 85 / 65 / 65 / 60 / 60 | 75 / 55 / 60 / 55 / 55 | 55 | yes (Farid over: groups and rules in English) |
| Close | 120 / 100 / 100 / 95 / 100 | 100 / 75 / 80 / 75 / 75 | 75 | no: four targets all count, none marked optional (N1) |

Close breakdown: three closing notes + three lessons 25, thanks and closing the agreement in writing 20, postings tracker 15, keep list 10, IDN-06 15.
Recall (5 minutes) is not in the core. It still has to fit in the hour, so a week at 60 has no slack.

## Finding status, Group A

- A1 fixed: COMMIT_LEVELS "One hour a week", Overview "1 hour", Today "about 1 h, against 1 h", Path "about 12 hours".
- A2 fixed: Week 0, prep and close connect say "one session of about one hour". Week 0 core is the Build.
- A3 fixed: heading "Your hour this week", the note matches, the counter is 0/3 for three listed items.
- A4 partly fixed: `week0.learn[0][1]` says first lesson, about 15 minutes. Today's Week 0 block (`week0HTML`) still shows FND-03 as "~4 h".
- A5 partly fixed: W5 and W6 have `crs` (15, 10 min). W15 and W28 still read OPS-03 as an 18-minute slice. Today shows "~1 h" in W6 (N2).
- A6 fixed: `weeks[0].build` names the three questions.
- A7 partly fixed: both texts now offer a self-check, but `weeks[0].connect` and `weeks[0].connectSolo` still differ on Path and Today.
- A8 fixed: `week0.target[2]` has the no-tool route.
- A9 partly fixed: `weeks[2].learn[0][1]` gives function clauses. `weeks[19]` and `weeks[25]` have no note, and Today still shows the library Apply line on coding agents.
- A10 fixed: `weeks[3].learn[0][1]` says the story is about engineers and what to read it for.
- A11 fixed: LRN-04 is gone from W6. W10 notes "about recall cards, not about AI prompts".
- A12 fixed: the W12 case is "before the change", with a self-check before posting.
- A13 still open: ENB-20 is still the W12 core read. Its Apply line ("exit condition for your work with each team") does not help a case.
- A14 fixed: `weeks[17].connect` is a 30-minute session, one learner is enough.
- A15 fixed for W31: `weeks[30].field` works without a manager.
- A16 still open: no "Missed Monday? Do the core on another day" line anywhere in `src/`.
- A17 partly fixed: the day strip with today's core target comes first. The focus card still starts about 1,100px down at 390px.
- A18 fixed: LOOP retrieve says one five-minute Recall session in each hour.
- A19 fixed: each `parts[n].tracks[2][1]` says about 15 minutes a week.
- A20 partly fixed: Path says "At the end of the hour: one line for next week". "Run it with colleagues" still says "one Friday session" (`05-today.js:174`).
- A21 still open: "Plan this week with the advisory board" stays at the top of Today when the board is off.
- A22 still open: no "If you have taught before" route in `weeks[9]` or `weeks[17]`.
- A23 fixed: `week0.target[0]` has a people-work example.
- A24 fixed in text: the close reads three notes, and thanks and owners are "If you have time". The page still counts them (N1).
- A25 fixed: `prep["2"].target[0]` says a template or habit counts.

## Finding status, Group B

- B1 fixed: one hour everywhere; the Path part line says about 12 hours.
- B2 fixed: `weeks[0].build` is the start of chapter 1 (15 min) and five terms. Fifteen terms moved to extras.
- B3 partly fixed: Build, `crs` and Path agree. Today still shows SAF-01 as "~15 h" with Apply "Read chapter 5 and chapter 4" (N2).
- B4 fixed: `weeks[4].crs`, `weeks[11].crs` (chapter 5) and `weeks[17].crs` (chapter 2) match their notes.
- B5 fixed: `weeks[5].build` has the spreadsheet route; `weeks[5].learn[0][1]` makes the run optional.
- B6 fixed: `parts[1].honest`, `prep["2"].build` and `weeks[12].build` name the no-code chat assistant.
- B7 fixed: one session of about one hour in all four extra weeks.
- B8 fixed: the notebook account is optional and waits for week 3; the trial is optional and 10 minutes.
- B9 fixed: W11 and W12 are self-reviews; `phases[2].say` says "review it yourself".
- B10 fixed: Part 2 Field lines say "you, as the owner" or "a peer"; `weeks[15].build` tests the Part 1 Week 7 versions.
- B11 fixed: W18 has one core slice (chapter 2 start); SAF-07 and SAF-10 are optional.
- B12 partly fixed: prefill and release candidate are defined. "Evaluation awareness" (`weeks[9].learn[0][1]`) and "sandbagging" are not.
- B13 partly fixed: `weeks[0].build` gives ten terms to pick from, but no starter definitions to check against.
- B14 fixed: SAF-16 optional in `weeks[12]`, SAF-20 optional in `weeks[18]`.
- B15 fixed: SAF-05 is optional, "if you live near Buenos Aires".
- B16 fixed: `weeks[28]` asks for one conversation.
- B17 partly fixed: `close.target[0]` reads only the three closing notes. The other three targets are not optional and all count (N1).
- B18 fixed: `prep["2"].field` asks an engineer which feature to test first.
- B19 fixed: `parts[0].tracks[2][1]` says about 15 minutes a week.
- B20 fixed: one heading, three items, 0/3.
- B21 fixed: `weeks[2].target[0]` says one call.
- B22 partly fixed: `week0.learn[0][1]` has its own note. The shared library `why` for FND-01 still says "It is below your level now".
- B23 partly fixed: as A17; the focus card starts about 1,100px down at 390px.
- B24 fixed: a space now sits between "Unschedule" and the date.
- B25 kept (positive): weeks 5 to 10 still fit Grace and Jonas.

## New or exposed problems

N1. Prep and close weeks have no core, so the hour is not the hour. Evidence: `aen prep["2"].c`=5, `close.c`=7, `safety prep["2"].c`=7, `close.c`=7, each with only 4 targets.
`weekStats` and `week0HTML` then count and show every target as core (X/6), including "If you have time" items in aen.
This was already there before the change. It now breaks spec R3 ("their core target is the one to finish in that hour"). It also makes the safety close about 75 minutes.

N2. Today's core read ignores `crs` when the slice fits the budget. `focusHTML` passes `readPlan(w).slice[...]`, which is set only when `crs.m` is above 18 minutes.
So Today shows the full item and the library Apply line: aen W6 "OPS-03 ~1 h"; safety W1 "SAF-01 ~15 h" plus "Read chapter 5 and chapter 4"; safety W6 "SAF-14 ~3 h"; safety W12 "~15 h".
Path shows the right part (`coreReadHTML`). Two tabs give two different readings.

N3. aen W1 gives two lengths for one read. `weeks[0].crs.m`=25, above the 18-minute budget, so Today says "about 18 min of it this week". Path says "about 25 minutes".

N4. The loop text no longer fits the minutes. `aen loopText.practice` and `safety loopText.practice` ask for "a 30-minute block with no tool/agent", which is the whole 30-minute practice share.
`loopText.consume` (both) says "At most three items ... each ends with a five-minute summary": 15 minutes of an 18-minute budget.

N5. Two new sentences are over 25 words. `aen week0.target[4]` has 28 words ("If you have time: in a 15-minute trial, ..."). `safety phases[3].say` has 29 words ("On a small AI feature of your own, such as a chat assistant you set up: ...").

N6. The Part 2 no-code feature is not the same everywhere. `safety parts[1].honest` accepts a chat assistant, but `parts[1].say` and `loopText.practice` still say "a small AI feature you built yourself".

N7 (minor, older). The Path Week 0 header (`06-path.js:47`) says week 1 starts with "one commit already pushed". That is wrong for aen (non-technical), and the same header shows on every card.
`safety parts[0].drop` still names "Python exercises" and "the reviewers" for a solo, no-code coach.

## Count

Group A: 8 of 8 walked weeks fit; Group B: 7 of 8.
(Group A: W1 and W18 are about even at the median. Elena in W1 and Diego in W18 run over. Group B: the close is about 75 minutes.)
