# A tour in five minutes

[En español](recorrido.md)

One person owns 10+ small projects here, and Claude builds them. This page shows how the work moves, stage by stage, and where to see that it is true. **It is work in progress.** The rounds were built on one day, 23 December 2026, on two months of history. The stages and the three levels (crawl, walk, run) come from ["The path to an AI-native SDLC: where and how to start"](https://claude.com/resources/articles/the-path-to-an-ai-native-sdlc-where-and-how-to-start). This is independent work. Anthropic did not make, review or endorse it.

## What we learned first

We measured before we changed anything. **From a request in chat to a pull request took 15 minutes. A known problem waited 28 days for its repair.** The first number is the median of 6 requests, and the second one of 5 problems. Both are few. But the reason was clear: the sign of a problem went to a place that nobody opened. So the work started there, and not with more code.

The newest reading is lower, 14 days for 6 problems. That is not an improvement yet. Two new problems were found on the same day as their record, and they pull the median down. [The table shows each one](stage-map.md).

## The six stages

Many of these steps are new. They are in `main` since 23 December 2026, so there are no months of use behind them yet.

| Stage | What happens here | See it |
|---|---|---|
| **Plan** | An idea becomes one page that the owner accepts. A red weekly run drafts the page by itself. | [The page behind this work](../intent/261222-ai-native-sdlc-example.md) |
| **Design** | A plan comes before the code, and a check compares the order. The paths of a change give its risk: exploration, routine or critical. | [A plan](../plan/261223-sdlc-4-projects.md) · [the risk rules](../../ops/risk.json) |
| **Build** | Each project says in a few lines what must always hold. On a computer, a hook asks the owner before a test or a guardrail changes. [In a cloud task](../building.md#where-they-run) it is a written rule. Readers found 64 ways around it, and [they are closed since 23 December](../incidents/261223-same-write-other-words.md). | [The rules of a project that splits a bill](../../apps/lo-justo/CLAUDE.md) · [the hook](../../tools/hook-gate.js) |
| **Test** | The right result comes first, from a source or a count by hand. Claude does the count. Then the page has to agree. | [The cases of the same project](../../apps/lo-justo/cases.json) · [what the cases still miss](breaks.md) |
| **Deploy** | A session that did not write the change tries to prove it wrong. The owner decides. | [31 problems found in our own work](../reviews/261223-rounds-1-to-3.md) · [12 more](../reviews/261223-round-4.md) |
| **Maintain** | One command lists what waits, with its age. Each repaired problem leaves a test. | [Where a change waits](stage-map.md) · [an incident](../incidents/261123-weekly-tests-red.md) · [runbooks](../../ops/runbooks.md) |

## One defect, from start to end

1. **Found:** a case for the bill said that a transfer that changed must not stay marked as sent. The page said the opposite. Beto had sent $ 5,000, his debt grew to $ 20,000, and the page still showed it as done.
2. **Written down:** the failing case went into [`cases.json`](../../apps/lo-justo/cases.json) as a known defect, with its day and who loses money.
3. **Repaired:** the mark now belongs to one amount. The same case turned green.
4. **Read again:** another Claude session, which had not seen the repair, found a second way to lose the same money. That one has a case too.
5. **Live:** the owner said yes, and the page had the repair on 23 December at 15:26 in Córdoba. A copy of the old page was saved first.

## What did not work the first time

- Our own checks looked perfect. Then another Claude session broke 30 things on purpose, and the checks caught 5. Now a tool breaks 60 at random in each project, and the checks catch [from 4 to 38 of them](breaks.md).
- Our reviewer missed 10 of 17 old mistakes. After five new questions it missed 5, and [that page](../../evals/reviews/README.md) says why the second number is too kind.
- Our own score was too kind. We made its questions harder three times. The mean of the projects fell from 13.8 to 12.8 while we worked on round 4, and to 12.4 in round 6.
- A strict outside reader said that this was not ready to show, and why: [the review and what we did](../reviews/261223-outside-reader.md). That reader was a Claude session too.
- The survival guide had 13 texts with a gap in safety, and the first repair waited. They are repaired here since 23 December 2026, with more that a second reading found. [Each one has its source and a case](../../apps/survival-kit/cases.json). A person with first aid training has not read the guide yet.

## What is not here

- **The last step.** In the private repository the weekly tests failed from 23 November until their repair on 21 December. Here GitHub shows each run in the Actions tab.
- **Two people.** One owner cannot be a second approver. A session with a fresh context reads instead, and that is weaker than a colleague.
- **A lock on `main`.** GitHub lets a change in only by a pull request with three green checks, since 24 December 2026. It does not ask for an approval, so the yes of the owner is a written rule.
- **The last level.** Two rules still only give advice: which tests to run, and how closely to look. The owner turns them on after ten changes with no miss. [How that is counted](README.md#shadow-mode-and-when-it-ends).
- **The answer.** The comparison needs ten more merged pull requests. Until then, we know that the work changed, and not that the changes are faster or better.

[All the numbers, round by round](README.md) · [The level of each project](scores.md)
