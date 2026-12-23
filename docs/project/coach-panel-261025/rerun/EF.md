# Coach panel, second run: groups E and F (commit 2423a99)

Page: `panel2/page.html`, generator `Reinvention Kit 261025.231`. A fresh `node build.js` into the scratchpad gives the same bytes (`cmp` silent, "5 packs checked").
Browser: Playwright 1.56.1, Chromium 1243, fixed clock (Mon 26 Oct to Fri 30 Oct 2026). Scripts are in `panel2/scripts/` (e1.js, f1.js, f2.js, f3.js). Screenshots are `panel2/f9-safety-390*.png` and `panel2/e18-fdpm-390.png`.
Group E read Today's card "Your hour this week" for every walked week. It called the page's own `focusHTML` and `readPlan` through a probe copy (`panel2/probe.html`, which adds one line that exposes them). No page errors in any run.

## Group E: Friday card `fdpm` (coaches 21 to 25)

Core = core target + Build + core read, as "Your hour this week" shows them. The read minutes come from `readPlan` (budget 18 min at the one-hour level).

| week | before (core min) | after (core min) | fits 60? | what is left |
|---|---|---|---|---|
| W0 Set up | 20 | 25 (tracker note and a test posting 10, hours line 5, MKT-22 10) | yes | Postman and notebook moved to W5 and W7 |
| W1 Baseline and asks | 140 | 40 (notes 5, three postings 25, MKT-22 10) | yes | the baseline and the reviewers are now extras |
| W6 Data and SQL | 150 | 50 (SQLBolt 1 to 4 about 35, one query 10, read counted as 10) | yes, if the coach ignores the read card | the read card still says "~2 h" and "Finish lessons 1 to 12" (N2) |
| W12 Gate | 55 | 60 (gaps 15, one-page decision 25, choose workflow 5, IDN-06 15) | at the limit | no slack for Recall or the look back |
| Prep 2 (n37) | 40 | 35 (question 10, three lines 10, workflow check 10, ENB-23 5) | yes | none |
| W14 Discovery | 200 | 75 (Mom Test ch. 1 and 2 at 18 to 30, two talks 40, notes 10) | no | two talks plus a book reading do not fit; W13 books them, which helps |
| W19 Rollout live | 45 | 50 (baseline 15, trial setup 15, MSR-20 18) | yes, core only | "review it halfway" still falls between Fridays (E11) |
| W29 Reach people | 50 | 45 (six messages 30, SIG-17 15) | yes | "send today, read next week" fixes "over a week" |
| W34 Defend | 90 + booking | 55 if the three deciders sit together; 85+ if one after another | no (fits only in the together case) | no time to prepare; booked in prep 3 |
| Close (n39) | 120 | 45 (notes from W12, W24, W36 15, three lessons 15, IDN-06 15) | yes | none |

**Group E: 8 of 10 walked weeks fit** (before: 2 of 10). W12 is at 60 exactly. W6 fits only if the coach ignores the read card.
On the strict count, the loop also puts a five-minute Recall and a ten-minute look back inside the hour. That leaves about 45 minutes for the core. At 45, only 5 of 10 fit (W0, W1, prep 2, W29, close).

### E finding status
- E1 fixed: "Fri · 1 hour" on Overview, "about 1 h, against 1 h", level "One hour a week" (`40-loop.js`).
- E2 fixed: How it works says "THE LAST TEN MINUTES OF EACH HOUR", and the GUIDE Path line and the advisory board's working-days note agree. There is no Friday block now.
- E3 fixed: talks in W2, W5, W8 and W11, each booked the week before. The other weeks say "Write one question for your next conversation".
- E4 partly: `parts[0].tracks[1]` says four, one every three weeks. The Field tab and How it works still say eight (N1).
- E5 fixed: W1 core is three postings. Baseline and reviewers are extras, and the reviewers are asked "later, one at a time".
- E6 partly: the core is SQLBolt 1 to 4 and one browser table. The read card still says "~2 h" and "Finish lessons 1 to 12, then the Public Jira Dataset". BLD-31 is still a required read (N2).
- E7 partly: two talks in W14 and two in W15, and the Mom Test is chapters 1 and 2. The core is still about 75 minutes.
- E8 fixed: "If no one is free" lines in W2, W5, W8, W14, W33 and W34. W29 is now "read the answers next week".
- E9 fixed: prep 3 books the W34 defence, and W34 accepts "together or one after another, over weeks 33 and 34". See N8 for one contradiction.
- E10 fixed: W33 is one mock with one person, and the other two are an extra.
- E11 open: W19 has not changed. The baseline is "before the trial began" in the same week, the extra says "real users for two weeks", and the review is halfway through.
- E12 fixed: Week 0, prep and close say "one session of about one hour" in the pack and on Path.
- E13 fixed. E14 fixed: prep 2 checks the W12 workflow. E15 fixed: the close reads three weeks of notes. E16 fixed: "about 15 minutes of reading a week" in all three parts.
- E17 partly: the heading is "Your hour this week", and "two things" is gone. "Done this week 0/3" and "Done means 0/3" still sit next to "the core target alone still counts".
- E18 open: at 390 px on Fri 30 Oct, Today leads with Week 1 ("week 1 starts Nov 9 · up next"). "Week 0 · Set up" sits at y 2581, against 2750 before.
- E19 fixed: client-case line in W1 build, in the Part 2 honest line and in W11 build.
- E20 partly: the weeks and parts say "your country" and "a vendor of my choice, such as Atlassian". Card F55 still asks "What should you ask early about working from Argentina?" and links an Argentina page (`cards[54]`).
- E21 open: no "already done" skip for W3 to W8.
- E22 open: no workshop option in W2 or W15.
- E23 fixed: W31 is "Pick one role. Fit your page to it and send it."

## Group F: the whole week, in the browser (coaches 26 to 31)

Re-check results:
- **F1 fixed (with one condition).** In aen on Mon 26 Oct (start 5 Oct), I ticked the week 4 core (`4:t0`) and reloaded. Then I opened Safety on Tue 27 Oct and gave it the same start. The strip read "Monday | AI enablement for non-technical teams | DONE". With Safety on its own default start (week 1 on Nov 9), the Monday row reads TO DO. The strip checks aen at Safety's week number, so this is F3.
- **F2 fixed.** On the Overview opened from Safety, aen reads "1 of 36 plan weeks started · 0 h logged" and the other four read "Not started yet". In Reports, "Each card" from Safety shows aen at "1 of 1 core targets, in 1 weeks logged" ("1 weeks" is a small grammar slip).
- **F8 fixed.** On Tuesday, Open on Safety goes to the Today tab (`rs2.tab=today`). Open on atl goes to Path. On Thursday, Open on ai goes to Today: the `indexOf>0` test still works, because ai falls back to "ai".
- **F9 partly.** At 390x844, the weekday line ("Today is Tuesday: AI Safety. This week's core target: ...") is now the first block of Today's own content. With the welcome card closed, it sits at **y 302**, below the profile-template note (y 166); before, it was at y 1141. With the welcome card still open (a new coach), it is at **y 1189**. The "Your hour this week" card has moved down from y 559 to **y 1105**, and the offline note still shows on every load (y 971).
- **F10 fixed.** The Overview says "Each weekday is one card's one-hour session, so the week covers all five." and "Mon · 1 hour" to "Fri · 1 hour". Today says "about 1 h, against 1 h at your level".
- **F11 fixed.** The line now says "1 of 36 plan weeks started".
- **F19 open.** After the aen tick with no reload, the strip still reads "Monday ... TO DO". After a reload, it reads DONE.
- Still open, with no change seen: F3 (five calendars; Safety defaults to Nov 9 while aen is on Oct 5), F4 (the welcome card still shows in Safety), F5, F6, F7, F12, F13, F14, F15, F16, F17 and F18. F3 to F7 and F12 to F18 are out of scope in the spec.

## New problems the change introduced (or brought to the front)

| id | problem | evidence | fix |
|---|---|---|---|
| N1 | Conversations contradict each other. `fdpm` Part 1 says four, one every three weeks. The Field tab says "Have eight conversations in each part, about one every week or two" and counts "/ 8". How it works says "eight real conversations" and "eight conversations in each part". | `src/app/10-field.js:13` (`CONVO_TARGET`); `src/app/17-how-it-works.js:23`; `src/data/70-board.js:32`; `fdpm.json parts[0].tracks[1][1]` | Read the number from the pack, or say "the conversations your card asks for". |
| N2 | The W6 core read contradicts the new core. Today shows "SQLBolt · Course · ~2 h" and "Apply it: Finish lessons 1 to 12. Then ask the Public Jira Dataset one question". The build says lessons 1 to 4 and a table in the browser. `crs.m` 10 counts in `readPlan`, but it is not shown. BLD-31 is still a required read. | `fdpm.json library[FND-17].a`; `weeks[5].crs`, `weeks[5].learn[1]`; e1.js output | Show the `crs` slice ("SQL Lesson 1, 10 min") on the card. Make BLD-31 optional in W6, and give W6 its own apply line. |
| N3 | Recall time contradicts itself. The loop and How it works say "one Recall session of about five minutes in each hour". The Recall entry in the guide, shown in How it works, says "Ten minutes, most days". | `src/data/70-board.js:35`; `40-loop.js` retrieve line | "Five minutes in each hour". |
| N4 | Today's line is first, but at 390 px the strip takes 546 px (y 302 to 848). It pushes "Your hour this week" off the first two screens (y 1105). The core target shows twice before the hour card, and the welcome card still comes before everything (y 1189). | f2.js and f1.js output; `panel2/f9-safety-390-nowelcome.png`, `f9-safety-390.png` | Fold the five rows into one line on narrow screens ("Mon done · Tue today · ..."), or move the strip below the hour card. |
| N5 | The first-block line "This week's core target: " plus the target makes 17 first sentences over 25 words across the packs: `fdpm` W2 29, W34 29, W21 26, W32 26; `ai` W12 31, W10 29; `atl` W17 27; `safety` W32 26. `check-copy` reads only the pack string, so it passes them. | `src/app/05-today.js` `todayDayHTML`; node count over `weeks[*].target[c]` | Put the target on its own line under a "Core target" label, with no prefix. |
| N6 | Awkward level text after the rename: "About 10 minutes, inside your 18-minute reading budget at One hour a week commitment." and the label "One hour a week commitment". | `src/app/05-today.js:163`; Today, Learn block | "...inside your 18-minute reading budget for a one-hour week." |
| N7 | A new sentence is over 25 words: `week0.target[4]` "Optional, if time is left: in a ten-minute trial, I did one small piece of work I might want to do more of, and wrote what I noticed." (28 words). `check-copy` splits at the colon, so it passes. | `fdpm.json week0.target[4]` | "Optional: in a ten-minute trial, I did one small piece of work. I wrote what I noticed." |
| N8 | W34 contradicts itself. The target needs "at least three people who decide". The build's way out is "record the talk and send it to one person who decides". A coach who takes the way out cannot tick the target. | `fdpm.json weeks[33].target[0]`, `weeks[33].build` | "...send it to three people who decide, to answer in writing." |
| N9 | How it works, section 1, says "write the names of the three reviewers ... You ask them in week 1". `fdpm` W1 now says "I ask them later, one at a time". | `src/app/17-how-it-works.js:23`; `fdpm.json weeks[0].extra[2]` | Make this line card-neutral: "You ask them one at a time, when your card says." |
| N10 | IDN-06 is now the core read in W12 and in the closing week. Its apply line, "Pick one of each for weeks 1 to 4", is wrong at both points. This was there before, but the line now shows in "Your hour this week". | `fdpm.json library[IDN-06].a`; e1.js output for n 12 and 39 | Give the read a week-specific apply line, or a neutral one. |

Checks that passed: no page errors or console errors in four runs, no sideways page scroll at 390 px (scrollWidth 390), and "Tue · 1 hour" and the one-hour text read the same on all five cards.
