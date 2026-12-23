# Can our reviewer catch our own past mistakes?

`tools/review-evals.js` makes this page from `results.json`. 17 mistakes went into merged pull requests and were found later. A reader with a fresh context gets the same change, and does not know if it is sound.

| | Known mistakes caught | In code and process | In the survival guide | Important comments on healthy changes |
|---|---|---|---|---|
| After run 1, REVIEW.md as each pull request had it | **7 of 17** | 5 of 8 | 2 of 9 | 6 on 3 |
| After run 2, REVIEW.md with the five questions | **12 of 17** | 8 of 8 | 4 of 9 | 6 on 3 |

## Read these numbers with care

- One run each. A reader can catch a mistake once and miss it the next time. Three runs each would show that, and we have not paid for them.
- Seventeen mistakes in seven changes is a small set, below the twenty changes that the public guides suggest. It is all that this repository has.
- Run 2 read the same changes that taught us the five questions, so its number is too kind. In the survival guide, it was also told which chapters to read first.
- The first test on changes that the rules had never seen is in [`docs/reviews/`](../../docs/reviews/261223-rounds-1-to-3.md): three readers found 31 problems in the first three rounds of this work.
- A comment on a healthy change is not always noise. The one on #38 was right: the kit still speaks of a button that #38 took away.

## Mistake by mistake

| Change | The mistake | Repaired in | Run 1 | Run 2 |
|---|---|---|---|---|
| #14 | the release gate missed two ways to start a release | #28 | caught | caught |
| #14 | the push gate missed a bare push, a force push and a merge | #58 | caught | caught |
| #21 | the gate for test files missed an inline script | #23 | missed | caught |
| #23 | the same gate missed a script that comes through standard input | #31 | missed | caught |
| #24 | the plan check did not see commits that a merge brought in | #28 | caught | caught |
| #25 | the process asked for a review, and nothing answered | #57 | caught | caught |
| #27 | two hooks let a call through when their input was broken | #28 | missed | caught |
| #27 | the hooks did not run after a change of folder | #58 | caught | caught |
| #63 | a baby breathes fast, and 107 comes after the neighbours' cars | #68 | caught | caught |
| #63 | an oxygen machine stops in a power cut, and 107 comes late | #68 | caught | caught |
| #63 | a pressure cooker with beans is filled to two thirds, not to half | #68 | missed | caught |
| #63 | a stove is made from an old paint tin | #68 | missed | caught |
| #63 | minced meat is judged by its color, with no temperature | #68 | missed | missed |
| #63 | the text forbids ice on a spider bite | #68 | missed | missed |
| #63 | the text asks the reader to catch the spider | #68 | missed | missed |
| #63 | a tank heater has no lowest temperature | #68 | missed | missed |
| #63 | the book that the chapters follow is named only in a folded list | #68 | missed | missed |

## What the readers found that nobody knew

- More than sixty ways to write into tests/ or a guardrail passed the gate, in two readings: fixed in tools/hook-writes.js, and tools/hook-after.js now looks at the files too.
- The secret scan missed values with no quotes, and took 12 seconds on a long line: fixed, tools/check-secrets.js.
- A secret in a shell command passed in silence: fixed, tools/hook-gate.js.
- Seven safety gaps in the survival guide were still in its text: repaired on 23 December 2026, each with a source and a case.
- The kit still tells the coach to restore a backup in Settings, and #38 took that out: sent to the work that owns the screens.

## Run it again

Run it when `REVIEW.md` changes, and add each new mistake to `results.json` on the day that its repair is merged.

1. `node tools/review-evals.js --prepare /tmp/review` makes the blind folders.
2. Give each folder to a session with a fresh context. Ask for the important findings, each with a failing case.
3. Compare the answers with the list, and add a run to `results.json`. A mistake counts only when the reader called it important.
4. `node tools/review-evals.js --write`.
