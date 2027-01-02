# Where a change waits

`node tools/flow.js --write` makes this page from `docs/sdlc/flow.json` and the incident records. Do not edit it by hand: `npm run check:flow` compares them.

Read on 2026-12-23. 79 merged pull requests, from 2026-10-23 to 2026-12-23.

| Stage | From → to | Sample | Median wait | Longest | Source |
|---|---|---|---|---|---|
| Plan and design | request in chat → plan committed | 5 | 7 min | 1.7 h | chat times, git |
| Plan to pull request | request in chat → pull request opened | 6 | 15 min | 1.8 h | chat times, GitHub |
| Deploy: checks | checks start → last check ends, on the last commit | 79 | 16 min | 1.4 h | GitHub Actions |
| Deploy: review | checks end → merged by the owner | 79 | 11 min | 10.5 h | GitHub |
| Deploy: release | merged → live | 9 | minus 16 min | 23 min | GitHub, version of the page |
| Maintain **(slowest)** | problem detected → fix live | 8 | 13.9 h | 70 days | `docs/incidents/` |

## The two numbers of the target

- **Speed:** a pull request takes 34 min from opened to merged (median of 79). The checks are about 47% of that.
- **Quality:** 7 of 79 merged pull requests (9%) needed a repair in a later one. None was reverted after its merge.

## What else the numbers show

- **From commit to pull request:** 5 min from the first commit to the opened pull request (median of 79). This is not the time to write the code. An agent commits after it writes, so the writing before the first commit is not in it.
- **Reviews:** 23 of 79 pull requests asked for a review on GitHub. 0 got one.
- **Releases:** 7 of 9 changes were live before the checks of their pull request had finished.
- **Incidents:** 8 have a record, and 0 are open. An open one counts with its age on the day of reading.

## The incidents

| Incident | Detected | Wait until the fix was live | The signal went to |
|---|---|---|---|
| [every request for a review went unanswered](../incidents/261024-reviews-without-an-answer.md) | 2026-10-24 | 70 days | a line in a handoff note |
| [a suite edit passed the tests gate without asking the owner](../incidents/261025-tests-gate-heredoc.md) | 2026-10-25 | 12.8 h | the builder session, and the chat with the owner |
| [the guardrails were off in every subfolder](../incidents/261030-hooks-off-in-a-subfolder.md) | 2026-10-30 | 53 days | a report in another repository of the owner |
| [the weekly full tests were red for four weeks](../incidents/261123-weekly-tests-red.md) | 2026-11-23 | 28 days | GitHub issue #53, with one more comment each week |
| [the survival guide named the emergency number too late](../incidents/261223-late-emergency-call.md) | 2026-12-23 | 5.6 h | the owner's chat, with the fix as one of three choices |
| [the gate missed the same write in other words](../incidents/261223-same-write-other-words.md) | 2026-12-23 | 15.0 h | this work, in a report to the owner |
| [the first aid steps were white on near-white](../incidents/261224-first-aid-white-on-white.md) | 2026-12-24 | 56 min | the owner's chat, in a report with the repair |
| [the hooks did not run in the cloud tasks](../incidents/270102-hooks-off-in-cloud-tasks.md) | 2027-01-02 | 5.5 h | a chat with the owner, who had asked what an article could teach us |

## The repairs

Each line is a judgement, made by reading both changes. `docs/sdlc/flow.json` holds the list.

| Pull request | Repaired in | What was wrong |
|---|---|---|
| #14 | #28 | The release gate missed two ways to start a release. |
| #14 | #58 | The push gate missed a bare push, a force push and a merge. |
| #21 | #23 | The gate for test files missed an inline script. |
| #23 | #31 | The same gate missed a script that comes through standard input. |
| #24 | #28 | The plan check did not see commits that a merge brought in. |
| #25 | #57 | The process asked for a review, and nothing listened. |
| #27 | #28 | Two hooks let a call through when their input was broken. |
| #27 | #58 | The hooks did not run after a change of folder. |
| #63 | #68 | The survival guide named its book only in a folded list. |
| #63 | #68 | Two scenes of the survival guide called 107 late, and some steps had no warning. |

## Limits of these numbers

- One person decides and Claude builds, so a queue between teams does not exist here.
- The start of the writing is not recorded, only the request in chat. Those times were noted for few pull requests.
- The incidents are few, and each new record moves their median. A record of the same day as its problem makes it look faster. So read the table of incidents, not only the median.
- The wait of an idea before its request in chat is not recorded.
- A night counts as a wait. The longest reviews are nights.
- The times of the requests and of the pages were copied by hand into `docs/sdlc/flow.json`.
