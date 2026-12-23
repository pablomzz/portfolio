# Review by a strict outside reader

Read on 23 December 2026, before the merge, on the last commit of round 5.

**Who read it:** a Claude session that saw none of the work. It read both articles first, then the repository as a visitor, and it ran the tools. A person has not done this reading yet.

**The verdict:** good as honest work in progress, and not ready to show as an example. The best parts were the test of our reviewer on real past mistakes, the rules of each project, the tool that plants mistakes, and the open list of what failed. The caveat to keep, in its words: "one owner with Claude sessions, built in one day on two months of history; it shows how to set up the practices, not that they make work faster or better".

| | Finding | What became of it |
|---|---|---|
| 1 | "Writing the code took 3 minutes" measured the time from the first commit to the pull request. An agent commits after it writes | Repaired. The page now uses the time from the request in chat, 15 minutes, with its sample of 6 |
| 2 | The 28 days had become 30.5 hours in the newest reading, and no page said why | Repaired. Two new records pulled it down. The pages say that it is no improvement |
| 3 | Thirteen known safety gaps of the survival guide had left the list of what waits | Repaired in part. The owner decided to leave the texts. The list then showed them in a line of its own. Their repair came in later the same day |
| 4 | None of the rounds is merged or live, and the tour told a repair as finished | The words are repaired. The merge and the publish wait for the owner |
| 5 | The weekly tests are still red on `main`, and their incident is closed | Named in the tour. The next weekly run, or a run by hand, will show if the repair works |
| 6 | The score asked if files exist. The Job Funnel had the highest level of Test and caught 2 of 60 planted mistakes | Repaired. The highest level asks for one in three. Four projects went down. The Job Funnel now catches 30 of 60 |
| 7 | The comparison in January left out the pull requests of this work, and gave new ones less time to show a defect | Repaired. Each one counts by its merge and gets seven days, and so do the old ones |
| 8 | "A stranger" and "someone else" were Claude sessions | Repaired in both languages |
| 9 | The README sent a visitor through 3,000 words before the example | Repaired. It starts with the tour, and the notes on the projects moved to `apps/README.md` |
| 10 | Two pages that a visitor may open first did not say that Anthropic has no part in this | Repaired |
| 11 | Old numbers: 7% to 65%, 232 cases, the count of the shadow mode with no file, a slow run that no page named | Repaired |
| 12 | The Spanish page had stiff words, and lost who asks and who decides | Repaired |

What we leave as it is:

- **Plan before code is a matter of seconds here.** One plan was committed 17 seconds before its code. The check sees the order and not the thinking. It stops a change with no plan, and nothing more.
- **The amount of text.** `docs/playbook/`, `docs/spec/` and `docs/project/` hold a lot of words for ten small pages. They are the record of two months. A visitor does not need them, and the README no longer sends one there first.
- **The number of critical changes.** Half of the changes are critical by the rule. The next ones will show if the rule is too wide.

## A second reader, on the repairs

Another Claude session with no memory of the work read this round before its last commit. It would show the example as honest work in progress, after these repairs:

| | Finding | What became of it |
|---|---|---|
| 1 | Job Funnel: an import counted C# as a skill that the record had, because the record had C++. **This round caused it** | Repaired, with a case |
| 2 | In January the quality would read 0%, because nobody was told to list the repairs by hand | Repaired. The tool says "not known yet" until a session has read the new pull requests |
| 3 | The quality target counted repairs at any time, and the tool counts seven days | Repaired. The target uses the rule of the tool |
| 4 | "The numbers went down each time" was too strong | Repaired. The page gives the two falls that are on record |
| 5 | The first lines of the README promised proof for each change | Repaired |
| 6 | The tour told new steps as daily practice | Repaired. A line says that they have not run on `main` yet |
| 7 | The hook that asks before a test changes had 64 ways around it, and the tour did not say so | Repaired, with a link to the incident |

Findings: important=19 nit=10
