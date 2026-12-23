# Coach panel: 31 simulated coaches with one hour each weekday

The panel tests the kit as a coach who works alone would use it. Each coach is a simulated person, played by an agent that reads the built page and the packs. The panel first ran on 25 October 2026 (`docs/project/coach-panel-261025-findings.md`). Run it again after each change to the weekly time, and add its findings to `docs/project/loop-learnings.md`.

## The one rule every coach shares
Each coach can give the kit one hour on each weekday, and no more: five hours a week. The kit keeps its weekday rotation, so each weekday is one card's session. Each card gets one hour a week, for 40 weeks: Week 0, three parts of twelve weeks, two prep weeks and the closing week.

| Day | Card |
|---|---|
| Monday | AI enablement for non-technical teams (`aen`) |
| Tuesday | AI Safety (`safety`) |
| Wednesday | Atlassian and Rovo (`atl`) |
| Thursday | AI enablement (`ai`) |
| Friday | Forward Deployed Consultant (`fdpm`) |

## How a run works
1. Build the page: `node build.js dummy.html`.
2. Six agents each play five or six coaches. Each agent reads the page in the browser and reads its card's pack in `src/packs/`.
3. Each coach walks Week 0, weeks 1, 6 and 12 of Part 1, a prep week, one week of Parts 2 and 3, and the closing week. On each day the coach asks: can I finish this in one hour?
4. Each agent writes its findings in one format: the coach, the week, what failed, the evidence (file and JSON path, or the screen), and a proposed fix.
5. The builder joins the findings, counts how many coaches hit each one, and writes the loop entry.

## The coaches
| # | Coach | Background | Group |
|---|---|---|---|
| 1 | Ana | Scrum Master for 6 years at a bank, no code | A: Monday, non-technical teams |
| 2 | Bruno | Agile coach in a public hospital, uses AI chat weekly | A |
| 3 | Carla | Former teacher, now a team coach at an NGO | A |
| 4 | Diego | Kanban coach in logistics, works shifts | A |
| 5 | Elena | HR business partner moving into agile coaching | A |
| 6 | Farid | Delivery lead at an agency, English as a second language | B: Tuesday, AI Safety |
| 7 | Grace | Former QA lead, now an agile coach | B |
| 8 | Hugo | Coach in insurance, compliance background | B |
| 9 | Iris | Lawyer who retrained as an agile coach | B |
| 10 | Jonas | Coach at a startup, some Python | B |
| 11 | Kemi | Jira admin turned agile coach | C: Wednesday, Atlassian and Rovo |
| 12 | Luis | SAFe consultant, no Atlassian Cloud admin rights | C |
| 13 | Mei | Coach at a telecom, uses Confluence daily | C |
| 14 | Nadia | Independent coach, no employer site, small budget | C |
| 15 | Omar | Coach in government, strict data rules | C |
| 16 | Priya | Engineering manager now coaching teams | D: Thursday, AI enablement |
| 17 | Quentin | Former developer, ten years away from code | D |
| 18 | Rosa | Coach in a games studio, uses Copilot | D |
| 19 | Sam | Product owner moving to coaching, no code | D |
| 20 | Tariq | DevOps engineer moving into coaching | D |
| 21 | Uma | Management consultant, client-facing | E: Friday, Forward Deployed Consultant |
| 22 | Victor | Coach at a consultancy, travels four days a week | E |
| 23 | Wen | Business analyst, strong in workshops | E |
| 24 | Ximena | Sales engineer moving to coaching | E |
| 25 | Yusuf | Coach in retail, no client work yet | E |
| 26 | Zoe | Parent of two, works only from 6 to 7 in the morning | F: the whole week, all five cards |
| 27 | Arturo | Coach aged 58, uses a large font and a tablet | F |
| 28 | Bea | Coach who uses a screen reader | F |
| 29 | Chen | Coach who works only on a phone, on the train | F |
| 30 | Dana | Coach who misses one week in four for travel | F |
| 31 | Eli | Coach who starts in Week 14, late | F |
