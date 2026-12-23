# The path of this portfolio to an AI-native SDLC

Short on time? [A tour in five minutes](tour.md), or [en español](recorrido.md).

This folder follows one article with real numbers: ["The path to an AI-native SDLC: where and how to start"](https://claude.com/resources/articles/the-path-to-an-ai-native-sdlc-where-and-how-to-start) (17 December 2026). The article says to find the stage where work waits longest, fix it on a real change, measure, and take the next one. One person owns this repository and Claude builds in it. It is an independent work: Anthropic did not make, review or endorse it.

## What the numbers said

Where a change waited, before this work. These are the numbers of 23 December 2026. [`stage-map.md`](stage-map.md) has the table, its source and the newest reading.

- Building was not the slow part. From the request in chat to a pull request took 15 minutes, as a median of 6. An earlier version of this page said that writing the code took 3 minutes. That was the time from the first commit to the pull request, and an agent commits after it writes.
- **A known problem waited 28 days for its fix**, as a median of 5 incidents. That is the slowest stage. The newest reading is lower, 14 days for 6 incidents, and that is no improvement: two new problems were written down on the day they were found. One more record stays in the private repository, so it is not counted here. So few incidents cannot carry a trend.
- The cause was the same three times: the sign went to a place that nobody opens. Two problems that reached the owner's chat were fixed within 13 hours.

## The targets

Both are a proposal of 23 December 2026, and the owner can change them.

| | Then | Target on 22 January 2027 |
|---|---|---|
| **Speed:** a pull request from opened to merged, median | 31 min | 20 min |
| **Quality:** merged pull requests that needed a repair within seven days | 5 of 52 (10%) | not more than the old share by the same rule, which the tool prints again |
| The first bottleneck: a problem from detected to fixed, each new one | 28 days, median of 5 | no new one waits more than 7 days |

The comparison on 22 January reads only what is new: `node tools/flow.js --collect`, then `node tools/flow.js --since 2026-12-24`. Between the two, a session reads the new pull requests and adds what they repaired to `flow.json`. Until then the tool says that the quality is not known. It counts each pull request by the day of its merge, so this work counts too if it is merged by then. Each one gets the same seven days to show a defect, and so do the old ones. It says when there are too few cases to tell, and with one owner that can be the answer in January. Speed went up and quality held: go on. Speed went up and repairs too: add tests for what was missed. No change in speed: look for the bottleneck again.

## The rounds

| Round | The stage | What changed | Proof |
|---|---|---|---|
| 1 | Maintain | `npm run signals` lists what waits, with its age. Each session starts with it, and a weekly task can post it to the owner. | `tools/signals.js --replay` runs it on the real history: the red tests of 23 November are on the list on 24 November. The owner found them on 21 December. The list reaches the owner only when the weekly task is on, and it is not on yet. |
| 2 | Deploy: checks | The 52 suites (50 of them in a browser) run in four groups at once. `tools/impact.js` compares the built page with the one before, and names the suites that a change can affect. It is in shadow mode: it only says so. | The first two runs in groups took 8 and 6 minutes, and the median before was 16. A later run took 23 minutes, because the install of the browser took 19 in one group. [`impact-replay.jsonl`](impact-replay.jsonl): of 66 merged pull requests, 28 needed no suite or one. Five of those 28 had a red job, and by the logs read on 23 December none failed because of the page. |
| 3 | Deploy: review | A reader with a fresh context got our own old changes, and did not know which ones had a mistake. Its misses changed `REVIEW.md`, and its findings closed gaps that were still open. `ops/risk.json` says how closely to look at a change, and `tools/release-ready.js` says if a commit is ready to go live. Then three readers read rounds 1 to 3 themselves. | [`evals/reviews/`](../../evals/reviews/README.md): 7 of 17 known mistakes caught at first, and 12 of 17 with the new rules. That page says why the second number is too kind. [`docs/reviews/`](../reviews/261223-rounds-1-to-3.md): 31 problems in our own three rounds, and what became of each one. |
| 4 | Build, test and maintain, in each project | Each project says what must always hold (`apps/<id>/CLAUDE.md`), and has cases with a result that a person or a source gave (`cases.json`). `node tools/project.js <id>` checks one project in a second. CI and the weekly scan check all ten. `ops/runbooks.md` has the steps for what broke before. | 232 cases at the end of that round, and 30 of them come from a real mistake. They found real defects that every green check had missed. They stay in the same files until their repair, and `npm run signals` counts their age. The first cases caught 5 of 30 mistakes that a fresh reader made on purpose, so they were written again: [`docs/reviews/`](../reviews/261223-round-4.md). [`breaks.md`](breaks.md) counts it with a seed, and holds the newest numbers: from 7% to 63% for each project. |
| 5 | All stages, on real defects | The 28 defects known at that moment went through the path. Seven were in the survival guide, and the reading found six more there. The others got a failing case, a repair, a green case, and a fresh reader. The 13 safety texts of the survival guide waited for the owner, and their repair came in with the move to this repository. [A tour](tour.md) shows the path to a visitor, in two languages. | 21 defects are repaired in eight projects, and the reader found 5 more there, which are repaired too. Each one has its case. The review: [`docs/reviews/`](../reviews/261223-round-5.md). |
| 6 | The entrance, and the weakest project | A strict outside reader said that this was not ready to show. The opening numbers now say what they measure, the score asks what the cases catch, and a defect that the owner leaves stays in sight. The Job Funnel, with the highest risk, had the weakest cases. | Its cases caught 2 of 60 planted mistakes, and now 30 of 60, with a seed that their writer did not see. They found 11 defects, one of them a PDF that could run its own code, and all are repaired. The score of the projects went down, because its question is harder: [`scores.md`](scores.md). The review: [`docs/reviews/`](../reviews/261223-outside-reader.md). |

[`scores.md`](scores.md) has the level of each stage, for the repository and for each project, round by round.

## Shadow mode, and when it ends

`tools/impact.js` chooses, and `ops/impact.json` says if the choice counts. Each run leaves one note that a script can read: the suites that failed, and the ones of them that were not chosen. A failed suite that was not chosen is a miss. The choice can count after ten pull requests in a row with no miss, when the owner changes one word in that file. Only a pull request with a choice smaller than all suites is one of the ten, because no other can show a miss. `node tools/impact.js --shadow <file>` counts the notes, and the head of that file says how to collect them. So far: 0 of 10.

## How closely we look

`npm run risk` reads the paths of a change. On the 66 merged pull requests in git, 35 were critical, 20 routine and 11 exploration. All seven that needed a later repair were critical ones. The rule was written after we knew them, so the next pull requests are the real test. It warns for now, and `ops/risk.json` makes it a gate.

A team would add two things that do not fit here. One owner cannot be a second approver, so the second reader is a session that did not write the change. And in the private repository GitHub did not protect `main`, so our own hook asks before a merge. In a public one GitHub can do it too, when the owner turns it on.

## The older guide

`docs/playbook/` maps the 17 plays of the playbook to files. It says what exists. This folder says how well it works.
