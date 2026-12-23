# Group B: Tuesday, AI Safety (`safety`), coaches 6 to 10

Coaches: 6 Farid (delivery lead, English as a second language), 7 Grace (former QA lead), 8 Hugo (insurance, compliance), 9 Iris (lawyer, retrained coach), 10 Jonas (startup coach, some Python).
Rule: one hour a week on this card (the Tuesday session), 40 weeks.
Sources: `src/packs/safety.json`, `src/data/40-loop.js`, `src/app/02m-model.js` (readPlan, weekStats), `src/app/06-path.js`, `src/app/04o-overview.js`, `src/data/10-library.js`.
Browser: page.html at 1280px and 390px with `rs2.goal="safety"`; Today and Path walked. No horizontal scroll at either width (scrollWidth equals clientWidth).

The kit counts a week as done from three things (weekStats): the core target, Build and the core read. The estimates below use that core. Publish, Field and the other reads sit under "See more" and are not counted.

## 1. Findings

| id | coaches | week(s) | area | what failed | evidence | proposed fix |
|---|---|---|---|---|---|---|
| B1 | 6,7,8,9,10 | all | time / UI | Every screen says two hours. Today shows "This week asks for about 2 h, against 2 h at your level" and "0 min of 2 h". Path says "Twelve weeks at two hours a week is about 24 hours". The Overview says "Tue · 2 hours". A one-hour coach feels behind from day one. | `src/data/40-loop.js` COMMIT_LEVELS, LOOP_HOURS_BY_LEVEL; `src/app/04o-overview.js:32`; `src/app/06-path.js:50`; Today `.today` time line | Set the level to one hour. Keep the same split: practise 30, consume 18, retrieve 6, feedback 3, publish 3 minutes. Path then says "about 12 hours" for a part. |
| B2 | 6,7,8,9,10 | Week 1 | time / content | Week 1 Build asks to read chapters 1 and 2 of the AI Safety Atlas and write a fifteen-term glossary. The Atlas is 900 minutes for eight chapters, so two chapters take about 3.5 hours. Farid needs more. | `safety.json` weeks[0].build, weeks[0].extra[0]; library SAF-01 m=900 | Build: "Read the start of chapter 1 (about 15 minutes). Write five terms in your own words." Move the fifteen-term glossary to weeks 1 to 4 as an extra. |
| B3 | 6,7,8,9,10 | Week 1, 5, 12, 18 | UI / content | One week gives three different reading orders. Build says chapters 1 and 2. The core read line says "Current Capabilities, the start of the chapter (about 15 minutes)". "Apply it" says chapters 5 and 4. Farid cannot tell which one counts. | Path W01 `.checks` core read line; weeks[0].build; weeks[0].crs; library SAF-01.a | Make the Build name the same part as `crs`. Give each week its own Apply line when the item is long, or hide the library Apply line when `crs` is set. |
| B4 | 6,7,8,9,10 | Week 5, 12, 18 | content | The `crs` part does not match the learn note. Week 12 says "chapter 5, the closing read" and week 18 says "chapter 2, risks". Both show "Current Capabilities, the start of the chapter" (chapter 1) on Path. | weeks[4].crs, weeks[11].crs, weeks[17].crs vs weeks[n].learn[0][1] | Give each of these weeks its own `crs`: chapter 5 start for weeks 5 and 12, chapter 2 start for week 18, each about 15 minutes. |
| B5 | 6,8,9 | Week 6 | content / time | Build says "score with a script" and has no no-code option. Weeks 3, 7, 10 and 17 have one. The read asks to run a prebuilt Inspect evaluation (code=1). Hugo and Iris stop here. | weeks[5].build; weeks[5].learn[0]; library SAF-14 code=1 | Add: "No code? Score the five cases with a second rule in a spreadsheet and compare the two columns." Mark the Inspect run as optional for that route. |
| B6 | 6,8,9 | Week 0, prep 2, Part 2 | structure | Part 2 needs "a small AI feature you built yourself". A lawyer or compliance coach cannot build one in one hour a week. The prep week says "choose or build", with no example. | parts[1].honest; weeks[12].build; prep["2"].connect, prep["2"].build | Name a no-code feature: "a chat assistant you set up with written instructions in a free chat tool, on public data". Say this counts as your feature. |
| B7 | 6,7,8,9,10 | Week 0, prep 2, prep 3, close | time | Each says "about three hours, in two sessions". Path says "two sessions of about 90 minutes". At one hour this is three Tuesdays. | week0.connect; prep["2"].connect; prep["3"].connect; close.connect; `src/app/06-path.js:47` | Say "about one hour, in one session". Keep one core target. Move the other targets to "if you have time". |
| B8 | 8,9 | Week 0 | content | Week 0 asks for a notebook account and a print statement. It also asks for a 30-minute trial. With accounts and two notes, Hugo and Iris need about 90 minutes. | week0.target[2], week0.target[4] | Move the notebook account to Week 3, where the first call happens. Mark the 30-minute trial as optional. |
| B9 | 6,7,8,9,10 | Week 12 | structure | Week 12 says "act on the review" and "someone who can say no reads it". No one reviewed: week 11 Field is a self-review date. The extra says "The reviewer's comments are logged". Phase 3 says "reviewed by a named person". Publish says "no reviewer named". | weeks[11].connect, weeks[11].extra[0], weeks[11].publish; weeks[10].field; phases[2].say | Pick one rule. Write: "Read your report against the six parts. Make one change. If someone reviewed it, log their comment." Remove "named person" from phases[2].say. |
| B10 | 6,7,8,9 | Weeks 15, 16, 18, 20, 22 | structure / content | Part 2 Field asks a "release manager", "decision owner" and "incident owner". The coach works alone and is all three. Week 16 tests the gate "against last release's notes" on a new feature with no releases. | weeks[14].field, weeks[15].build, weeks[15].field, weeks[18].field, weeks[19].field, weeks[21].field | Write "you, as the release owner" or "a peer who reads it". Week 16: "Test the gate on the two versions from Part 1 Week 7." |
| B11 | 6,7,8,9,10 | Week 18 | time | Three required reads: Atlas chapter 2 (about 110 minutes), NIST AI 600-1 (120 minutes) and an open question on "prefill". The core read is cut to the budget, but the page still lists all three. | weeks[17].learn | Keep one read: the NIST risk list, pages 2 to 11 (22 minutes). Mark the Atlas chapter optional. Drop the prefill question or mark it optional. |
| B12 | 6 | Weeks 9, 10, 18 | content | Jargon with no plain definition: "prefill", "sandbagging", "evaluation awareness", "release candidate". Farid looks each one up, which costs 10 minutes a week. | weeks[17].learn[2][1]; library SAF-09.t; weeks[9].learn[0][1] | Add one plain sentence the first time each term appears. Example: "Prefill: text you write at the start of the model's answer." |
| B13 | 6,8,9 | Week 1 | content | The glossary starts from nothing. Farid writes fifteen terms in his second language, and he cannot check them. | weeks[0].build | Give a starter list of ten terms with the kit's plain definitions. The coach rewrites five in their own words. |
| B14 | 8,9 | Parts 2, 3 | content | The legal and compliance sources sit only in the library and side quests: ISO/IEC 42001 (SAF-16), Article 101 (SAF-18) and Moffatt v. Air Canada (SAF-20). Hugo and Iris see none in the weekly path, which is where their strength is. | library SAF-16, SAF-18, SAF-20; `src/data/89-side-quests.js:260`; no weeks[] reference | Add SAF-20 as an optional read in week 19 (the drill scenario). Add SAF-16 as an optional read in week 13 (the working agreement). |
| B15 | 6,7,8,9,10 | Week 30 | content | The Buenos Aires hub is a required read for every coach. It only helps coaches who live near Buenos Aires. | weeks[29].learn[1] | Mark it optional: "optional: if you live near Buenos Aires". |
| B16 | 6,7,8,9,10 | Week 29 | time | Three conversations in one week, each with three prepared questions and notes. At one hour this is not possible. | weeks[28].connect, weeks[28].target[0] | Ask for one conversation this week. Spread the other two over weeks 30 to 32. |
| B17 | 6,7,8,9,10 | Close | time | The core target says "read my notes from week 0 to week 36". That alone takes more than one hour. | close.target[0] | Read only the three part closing notes (weeks 12, 24 and 36). Write the three lessons from them. |
| B18 | 6,7,8,9,10 | Prep 2 | structure | Prep 2 Field asks an engineer to read "the working agreement draft". The draft is first written in week 13. | prep["2"].field; weeks[12].build | Move this Field line to week 13. In prep 2, ask an engineer which small feature they would test first. |
| B19 | 6,7,8,9,10 | Part 1 | time | The Part 1 Learn track says "About 45 to 90 minutes a week". That is more than the whole hour. | parts[0].tracks[2][1] | Say "About 15 to 20 minutes a week, one part of one source." |
| B20 | 6 | every week | UI | Today says "If you only have time for two things", lists two, then says "A week with these three done is a good week" and shows 0/3. A second-language reader reads this as an error. | Today, the focus card under "If you only have time for two things" | Say "three things" and list the core read as the third, or count only two. |
| B21 | 6,7,8,9,10 | Week 3 | content | Connect says "one call". The target says "five calls". | weeks[2].connect, weeks[2].target[0] | Say "one call" in the target. Move five calls to the extra list. |
| B22 | 8,9 | Week 0 | content | The Week 0 read (FND-01) says "It is below your level now". A coach new to AI safety reads this as a judgement. | week0.learn[0]; library FND-01.why | Give this card its own note: "An 18-minute overview of how a language model works." |
| B23 | 6,7,8,9,10 | Week 0 to 1 | UI | At 390px the week's core starts about 1460px down, under the welcome card. At 1280px it starts at 1330px. A one-hour session starts with scrolling. | Today at 390px: "If you only have time" top = 1462px | Put a one-line link to this week's core at the top of the welcome card. |
| B24 | 6,7,8,9,10 | Path | UI | The Part start line reads "UnscheduleMonday, November 2, 2026", with no space after the button. | Path, Part 1 start line, 390px and 1280px | Add a space or a separator between the button and the date. |
| B25 | 7,10 | Weeks 5 to 10 | content | Positive. Grace and Jonas finish the test set, scoring and repeat runs inside one hour. The weeks match their skills. | weeks[4] to weeks[9] | No change. Keep the extras as their stretch. |

## 2. Minute estimates (core only: core target, Build and core read)

The numbers are minutes. Available time is 60 minutes.

| week | Farid (6) | Grace (7) | Hugo (8) | Iris (9) | Jonas (10) | main cause |
|---|---|---|---|---|---|---|
| Week 0 (as written: about 180) | 75 | 55 | 90 | 90 | 45 | accounts, a print statement, two notes, the trial |
| Week 1 | 280 | 230 | 230 | 220 | 240 | Atlas chapters 1 and 2 plus a fifteen-term glossary (B2) |
| Week 6 | 80 | 50 | stuck at 45 | stuck at 45 | 45 | script scoring with no no-code route (B5) |
| Week 12 | 65 | 50 | 50 | 45 | 50 | the README and the changes; 140 or more if the coach reads chapter 5 as the learn note says (B4) |
| Prep 2 (as written: about 180) | 70 | 55 | 120 or more | 120 or more | 45 | choosing or building a feature (B6) |
| Part 2, week 18 | 75 | 55 | 60 | 60 | 50 | the misuse case is fine; three reads listed (B11) |
| Part 3, week 30 | 85 | 65 | 65 | 60 | 60 | finding two groups, a first post in English, the directory read |
| Close (as written: about 180) | 120 | 100 | 100 | 95 | 100 | reading 36 weeks of notes (B17) |

With the fixes in B2, B5, B6, B7, B11 and B17, each walked week fits in 45 to 60 minutes for coaches 7, 9 and 10. It fits in about 60 to 70 minutes for coach 6. Recall (about 6 minutes) also has to fit in the hour. The Part 1 drop rule says never to drop Recall.

Notes by coach:
- Farid (6): his reading speed in English adds about a third to every read and every post. Jargon (B12) and the "two things or three" wording (B20) cost him the most.
- Grace (7): Part 1 is her home ground. She is held back only by the Week 1 reading load and the self-review contradiction (B9).
- Hugo (8): he is strong on risk, controls and residual risk (weeks 14 and 15). He stops at the scripts (B5) and the "build a feature" premise (B6). The compliance sources he needs are hidden (B14).
- Iris (9): she reads rule text fast and does well in weeks 19, 26 and 31. She gets stuck where Hugo does. She also notices the review contradictions (B9, B10) and loses trust in the page.
- Jonas (10): he finishes the build work fast. He tends to skip the long reads. Week 1 is the only week that blocks him.

## 3. Top 5 changes, ranked

1. **Make the time one hour everywhere (B1, B7, B19).** Change COMMIT_LEVELS and LOOP_HOURS_BY_LEVEL to one hour, with the same split. Change the Overview label and the Path text. Change Week 0, the prep weeks and the close from "about three hours, in two sessions" to "about one hour, in one session".
2. **Cut Week 1 to one read and five terms (B2, B3, B13).** Build reads the start of Atlas chapter 1 (15 minutes) and rewrites five terms from a starter list. Hide the long library Apply line when a week has `crs`.
3. **Give a no-code route for the feature and the scripts (B5, B6, B8).** Week 6 gets a spreadsheet scoring option. Part 2 names a no-code feature: a chat assistant set up with written instructions in a free chat tool, on public data. Move the notebook account to Week 3.
4. **Fix the reviewer and role wording for a coach who works alone (B9, B10, B18).** Week 12, phases[2] and the Part 2 Field lines say "you, as the owner" or "a peer who reads it". Remove "release manager" and "last release's notes" for a new feature.
5. **Match each week's reading to one hour (B4, B11, B16, B17, B15).** Fix the `crs` parts in weeks 5, 12 and 18. Keep one required read in week 18. Ask for one conversation in week 29. Read only the part closing notes in the close. Mark the Buenos Aires hub optional.

Next after these: add the legal sources to the weekly path for Hugo and Iris (B14), and add plain definitions for the jargon (B12).
