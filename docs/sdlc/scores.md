# The score of each stage

`tools/scores.js` makes this page. It asks the files a fixed list of questions, so nobody types a level. The three levels are those of the article, adapted to one owner:

- **1 crawl:** a person prompts each step.
- **2 walk:** Claude does the step, and a person approves it.
- **3 run:** a person sets the limits, and the step runs inside them.

A higher level is not always better. A page that one person uses once a year does not need level 3.

## Now: round 6, a strict outside reader, and a score that asks what the cases catch

| | Plan | Design | Build | Test | Deploy | Maintain | Total of 18 |
|---|---|---|---|---|---|---|---|
| **The repository** | 3 run | 2 walk | 3 run | 3 run | 2 walk | 1 crawl | 14 (was 11) |
| Reinvention Kit | 2 walk | 3 run | 3 run | 2 walk | 2 walk | 1 crawl | 13 (was 8) |
| Job Funnel | 2 walk | 3 run | 3 run | 3 run | 2 walk | 1 crawl | 14 (was 8) |
| Survival Kit | 1 crawl | 2 walk | 3 run | 2 walk | 2 walk | 1 crawl | 11 (was 7) |
| Roleplay Academy | 2 walk | 3 run | 3 run | 2 walk | 2 walk | 1 crawl | 13 (was 8) |
| Noche de los Museos | 1 crawl | 2 walk | 3 run | 1 crawl | 2 walk | 1 crawl | 10 (was 6) |
| Vaivén | 2 walk | 3 run | 3 run | 3 run | 2 walk | 1 crawl | 14 (was 7) |
| AI-Native SDLC | 1 crawl | 2 walk | 3 run | 3 run | 2 walk | 1 crawl | 12 (was 7) |
| AugenLoop Toolkit | 1 crawl | 3 run | 3 run | 2 walk | 2 walk | 1 crawl | 12 (was 7) |
| Coreuta | 1 crawl | 2 walk | 3 run | 3 run | 2 walk | 1 crawl | 12 (was 7) |
| Clarita la Cuenta | 1 crawl | 3 run | 3 run | 3 run | 2 walk | 1 crawl | 13 (was 7) |

## Round by round

| Round | What it did | Repository, of 18 | Projects, mean of 18 |
|---|---|---|---|
| 0 | before this work, on 23 December 2026 | 11 | 7.2 (10 projects) |
| 1 | a known problem reaches the owner | 11 | 7.2 (10 projects, no change) |
| 2 | the checks run in groups, and a rule names the tests that matter | 11 | 7.2 (10 projects, no change) |
| 3 | a reader with fresh eyes, and a risk level for each change | 13 | 7.2 (10 projects, no change) |
| 4 | each project has its own rules, cases and check | 14 | 12.8 (10 projects, up 5.6) |
| 5 | the known defects go through the path, and a tour shows it | 14 | 12.8 (10 projects, no change) |
| 6 | a strict outside reader, and a score that asks what the cases catch | 14 | 12.4 (10 projects, down 0.4) |

## The questions

A level counts only when the levels under it hold.

### For the repository

| Stage | Level | The question |
|---|---|---|
| Plan | 1 crawl | ideas are written down |
|  | 2 walk | Claude writes the intent, the owner accepts it, and a check asks for it |
|  | 3 run | a signal drafts the intent by itself, within fixed limits |
| Design | 1 crawl | a plan comes before the code |
|  | 2 walk | one spec holds the requirements and the design, with the policies as skills |
|  | 3 run | the risk of a change sets how much design it needs, and a check holds it to that |
| Build | 1 crawl | `CLAUDE.md` holds the commands and the rules |
|  | 2 walk | Claude builds from the plan, behind hooks |
|  | 3 run | several sessions work at once, each with its own area, instructions and quick check |
| Test | 1 crawl | build, tests and lint have one command each |
|  | 2 walk | Claude runs them before it says done, and evals watch the guardrails |
|  | 3 run | evals with the real past bugs show if the setup catches them |
| Deploy | 1 crawl | the checks run on every pull request |
|  | 2 walk | a reader that did not write the change reviews it, and the owner approves |
|  | 3 run | the change decides which tests run and how closely a person looks, and both count |
| Maintain | 1 crawl | scans and tests run on a schedule |
|  | 2 walk | a script finds what is wrong and tells the owner where the owner reads |
|  | 3 run | each fixed problem leaves a test, and a known problem starts its own fix |

### For a project

| Stage | Level | The question |
|---|---|---|
| Plan | 1 crawl | a README says what it is and for whom |
|  | 2 walk | an accepted intent names it |
|  | 3 run | its own signals draft the next intent |
| Design | 1 crawl | the README lists its limits |
|  | 2 walk | what must always hold is written down, for a reader and for Claude |
|  | 3 run | a check guards each of those rules |
| Build | 1 crawl | its source is here |
|  | 2 walk | one command checks it alone |
|  | 3 run | that command runs on its own when the project changes |
| Test | 1 crawl | a check reads the page |
|  | 2 walk | a browser uses its main path |
|  | 3 run | ten or more cases have an expected result, and they catch at least one in three planted mistakes |
| Deploy | 1 crawl | the live version is on record |
|  | 2 walk | it has a risk level, and its steps ask for green checks before a publish |
|  | 3 run | its content went live by itself at least once, inside limits that the owner approved |
| Maintain | 1 crawl | the steps compare the live page with the source |
|  | 2 walk | its cases run every week, and a red run reaches the owner |
|  | 3 run | a real defect of the project became one of its cases |
