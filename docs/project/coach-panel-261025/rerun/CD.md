# Coach panel, second run: Group C (`atl`, Wednesday) and Group D (`ai`, Thursday)

Commit 2423a99. Rule: one hour a week for each card (spec `docs/spec/261025-one-hour-weekday.md`).
Sources: `src/packs/atl.json`, `src/packs/ai.json`, `src/data/10-library.js` (minutes), `src/app/02m-model.js` (`readPlan`, `weekStats`), `src/app/05-today.js`, `src/app/06-path.js`, `src/data/86-reviewers.js`.
Browser: the built page `panel2/page.html` in headless Chromium, with `rs2.goal="atl"` and `rs2.atl-main` = `{v:2,startDate,startPicked:true}`. Today showed atl weeks 1, 2, 3 and 5. The `ai` store did not move past week 1, so the `ai` weeks come from the pack and the code. The focus card shows exactly the core target, Build and the core read, as `focusHTML` builds it.
Core = core target + Build + core read (`cr`), plus the checkpoint in checkpoint weeks. "Fits" = every coach at 60 or less; "about even" = 65 or less.

## Group C: `atl` (11 Kemi, 12 Luis, 13 Mei, 14 Nadia, 15 Omar)

| week | before (11/12/13/14/15) | after (11/12/13/14/15) | fits? |
|---|---|---|---|
| Week 0 | 75/110/95/120/130 | 30/45/40/45/50 (site, sample items, plan note; no core read: `cr` ATL-01 is not in `learn`) | yes |
| Week 1 | 100/120/110/115/125 | 45/60/50/50/55 (baseline 20, smallest map 20, ATL-06 10) | yes |
| Week 2 (test) | 115/120/115/115/125 | 55/65/60/60/65 (Loom test 45, map from memory 15) | about even |
| Week 3 (test) | 120/150/140/140/140 | 65/75/70/20/75 (exam 60 + booking and check-in; Nadia takes the "date and plan" route) | no |
| Week 6 | 95/120/105/110/115 | 50/60/55/65/60 (instructions + one run 35, ATL-08 slice 18; Nadia starts the trial) | about even |
| Week 12 | 60/65/60/60/60 | 50/55/50/55/50 (note with free route 35, ATL-06 10) | yes |
| Prep week 2 | 40/45/40/40/45 | 35/40/35/35/40 | yes |
| Week 19 | 70/90/80/80/90 | 60/80/70/70/80 (build unchanged: go live + three friends + owners) | no |
| Week 29 | 120/130/120/130/140 | 70/75/70/70/80 (run session 30-40, answers, three lines, ENB-13 slice 18) | no |
| Close | 105 each | 70/75/75/75/75 (`close.c` is 7 with 4 targets, so all four targets count) | no |

Test weeks 4 and 5 (not in the count): week 4 matches week 3 (Confluence exam 60). Week 5 is about even (Rovo test 45 + two lines 10).

## Group D: `ai` (16 Priya, 17 Quentin, 18 Rosa, 19 Sam, 20 Tariq)

| week | before (16/17/18/19/20) | after (16/17/18/19/20) | fits? |
|---|---|---|---|
| Week 0 | 120/200/120/240+ blocked/50 | 55/85/60/30*/35 (one ordered session, BLD-26 15) | no (Quentin; *Sam stops after accounts, so the core target, a pushed change, is not met) |
| Week 1 | 70/110/85/blocked/55 | 60/70/65/60/45 (reviewers 20, three files 30, IDN-06 15) | no (Quentin 70; 4 of 5 fit) |
| Week 6 | 120/170/140/blocked/90 | 50/65/55/50/40 (skill run once, CTX-04 slice 18) | about even |
| Week 12 (checkpoint) | 165/180/170/180/165 | 85/95/90/90/85 (checkpoint content is about 60, plus one page change 15, MKT-15 15) | no |
| Prep week 2 | 45/50/50/55/40 | 45/50/50/50/40 | yes |
| Week 18 | 75/100/90/110/65 | 60/75/65/60*/50 (Flow Snapshot 35-50, MSR-17 slice 18; *Sam's by-hand route does not meet the core target) | no |
| Week 30 | 80/85/80/80/80 | 70/70/70/70/70 (volunteers session 45-60, ENB-19 10) | no |
| Close | 90 each | 75/80/75/75/70 (four-step build, checklist 15, IDN-06 15) | no |

**Group C: 6 of 10 walked weeks fit; Group D: 2 of 8.** (Before: C 1 of 10, D 0 of 8 for teaching weeks, prep fitting only when cut.)

## Finding status

### Group C
- C1 two-hour level: **fixed** on Today, Path, Overview. Two stale texts remain (N3, N4).
- C2 test weeks: **partly fixed**. Builds now say the test is the whole session. Learn still lists the test as optional (week 2) or as an 18-minute slice (weeks 3 to 5). See N1.
- C3 cert sliced by `readPlan`: **still open**. Today shows "Jira Essentials · ~1 h · about 18 min of it this week; it spans several weeks" (`02m-model.js:132`).
- C4 free site and Rovo: **fixed** (`week0.target[0]`, `week0.build`).
- C5 trial timing and billing: **partly fixed**. A spending-limit line is in `week0.build` and `weeks[5].build`, but ATL-28 still says "start the trial in week 5" (`10-library.js`, ATL-28). There is no no-Rovo route.
- C6 week 7 cases: **fixed** (`weeks[6].build`: ten cases, once, credit note).
- C7 exam prices: **partly fixed**. The budget is `week0.target[3]` (not core), and the free route is in `weeks[11].build`. The page still shows no price.
- C8 "I can already show this": **still open** (out of scope, T18).
- C9 weekly conversations: **fixed** (`weeks[0].field`: weeks 1, 6 and 9; others optional).
- C10 week 8 two users: **fixed** (`weeks[7].build`).
- C11 week 29 recruiting: **fixed**. The invites moved to `prep["3"].build`. But `prep["3"].c` is 5 with 4 targets, so prep 3 has no core (N5).
- C12 three hours in extra weeks: **fixed** in the four `connect` lines and Path. The Path Week 0 line still says "one commit already pushed", which is wrong for `atl` (`06-path.js` phase-h).
- C13 close reads 37 weeks: **fixed** (`close.target[0]`). But see N5: the close has no core target.
- C14 two things / three: **fixed** ("Your hour this week").
- C15 Learn track 45-90 minutes: **fixed** (`parts[0..2].tracks[2][1]`).
- C16 admin and Enterprise items: **fixed** (`weeks[9].learn`, `weeks[17].learn`, `weeks[17].target`).
- C17 public posts, ATL-36: **partly fixed**. `week0.publish` and `week0.connect` cover it, and `weeks[0].publish` has the private line. Later publish lines do not repeat it.
- C18 personal device: **fixed** (`week0.connect`).
- C19 smallest version: **fixed** for weeks 3 and 6 (`weeks[2].build`, `weeks[5].build`). Week 19 still has none.
- C20 ATL-48 at 0 minutes: **still open**. Today shows it as "Ongoing" in weeks 19 and prep 2 (core read).
- C21 "0 min of 2 h": **fixed** ("Time logged 0 min of 1 h").

### Group D
- D1 two-hour level: **fixed** on Today, Path, Overview. Stale text remains (N3, N4).
- D2 checkpoints 90 minutes: **partly fixed**. The label says 40, but the tasks are unchanged (N2).
- D3 two sessions of 90: **fixed** (`week0`, `prep`, `close` `.connect`/`.build`). The Jira project moved to "before week 2" (`week0.target[3]`).
- D4 required reads: **fixed**. Only `cr` is required, and the others say "optional: if the hour has time left".
- D5 no-code route: **partly fixed**. Each walked build has a "No code yet" line. The core targets still need code (`week0.target[2]` pushed commit, `weeks[17].target[0]` Flow Snapshot runs).
- D6 week 1 build: **fixed** (three files; REVIEW.md and the gate in week 9).
- D7 week 6 split, Copilot: **fixed** (`weeks[5].build`, `weeks[5].target[0]`).
- D8 Part 2 repeats `atl`: **still open** (out of scope). `parts[1].honest` has no pointer to the Wednesday card.
- D9 shared Atlassian site: **fixed** (`week0.target[0]`). But it still says "my own free Atlassian Cloud site", while `prep["2"].target[2]` needs Rovo turned on, and free plans have no Rovo (ATL-28).
- D10 two things / three: **fixed**.
- D11 Week 0 marked "Optional": **still open**. Path says "Before week 1 · optional". Today says "Optional: Week 0 setup on Path".
- D12 "two weeks" in week 30: **fixed** (`weeks[29].publish`, `weeks[29].extra[0]`, booking in `weeks[28].field`).
- D13 week 12 overload: **partly fixed**. The draft moved to week 11 (`weeks[10].build`). The checkpoint is still about 60 minutes (N2).
- D14 "skip if" for experts: **still open**. No such line in `week0.build` or `weeks[0].build`.
- D15 weekly conversations: **partly fixed**. Part 1 has four, every three weeks. Parts 2 and 3 are still weekly ("Sixth conversation" in `weeks[17].field` and `weeks[29].field`).
- D16 reading 45-90: **fixed** (`parts[1..2].tracks[2][1]`).
- D17 no "stop here" line: **partly fixed**. There are "In the time left" and "No code yet" lines, but no per-step times. The build is still one paragraph.
- D18 staff engineer: **fixed** (`weeks[0].target[0]`).

## New problems the change introduced (or made visible)

| id | problem | evidence |
|---|---|---|
| N1 | In the `atl` test weeks, the Build says the test is the session, but Learn says otherwise. Week 2: "About 0 minutes" of reading, and the Loom test sits under "If there is time" as "optional at One hour a week commitment". Weeks 3 to 5: the exam shows as "about 18 min of it this week; it spans several weeks". ATL-32's Apply it says to book the exam only after more practice. | `atl.json` `weeks[1].cr` is ATL-01, which is not in `weeks[1].learn`; `weeks[2..4].build`; `readPlan` slice; ATL-32 `a` text. Seen on Today. |
| N2 | Nine `ai` checkpoints were relabelled "40 minutes", but their tasks were not cut. Checkpoint 3 still has ten questions, a 20-minute session, a defence, a skills update and an ADKAR scan (about 60). Checkpoint 5 still has error analysis on twenty outputs. Today then says "so the hour still holds". | `ai.json` `weeks[11].checkpoint`, `weeks[19].checkpoint` (only "90" changed to "40"); `05-today.js` cp-hours line. |
| N3 | The minimum-week note still asks for about 180 minutes: "four ten-minute Recall sessions and one 90-minute build slice", plus 20 minutes of feedback and a 30-minute post. The loop caps a minimum week at 42 minutes. `check:hours` misses "90-minute". | `src/app/05-today.js:144`; `loopFor` in `40-loop.js`. |
| N4 | The advisory text still says "Keep to the two-hour week" (three times) and "Start with the two-hour week". `check:hours` does not read this file. | `src/data/86-reviewers.js` `back`, `FIRE_ADVICE.time`, `.work`, `.family`. |
| N5 | The `atl` closing week and prep 3 have no core target, so all four targets count in the hour. This goes against spec R3 ("their core target is the one to finish in that hour"). This was there before, but R3 now depends on it. | `atl.json` `close.c` = 7 and `prep["3"].c` = 5, each with 4 targets; `weekStats` `hasCore`. |
| N6 | Four changed sentences are over 25 words. | `atl.json` `week0.target[4]` (28); `ai.json` `weeks[11].build` (30), `week0.build` (27), `kata.challenge` (28). |
| N7 | `ai` prep 2 marks its core read "optional", but `weekStats` still counts it in Done means. | `ai.json` `prep["2"].learn[0]` "optional: read it now..."; `weekStats` counts `cr` whenever it is in `learn`. |
| N8 | The `ai` week 1 publish line asks for the gate audit, which is now only an extra, and Build says the gate comes in week 9. | `ai.json` `weeks[0].publish` vs `weeks[0].extra[3]`, `weeks[0].build`. |

## Top remaining work
1. `atl` test weeks: never slice a `cert` item, and make the test the week's core read (`weeks[1].cr` = ATL-29) (C2, C3, N1).
2. `ai` checkpoints: cut the tasks so they really fit in 40 minutes (N2, D13).
3. Remove the old times outside the packs (`05-today.js:144`, `86-reviewers.js`), and add "90-minute" and that file to `check:hours` (N3, N4).
4. Weeks that still run over: `atl` 19, 29 and close (fix `close.c`); `ai` 18, 30 and close. Parts 2 and 3 of `ai` still have a conversation every week (D15).
