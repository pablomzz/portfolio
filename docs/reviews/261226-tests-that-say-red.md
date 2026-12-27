# Review: a failed suite says so, and no suite turns red because time goes by

Reader: an agent with a fresh context, on 26 December 2026. It read the change and its plan, ran the checks that need no browser, and wrote nothing. The question was: does any test get weaker?

| # | Finding | What we did |
|---|---|---|
| 1 | Important: the new test for a fixed clock could not see `help-tour-stamps-verify`, the suite that matters most. Its first part had a clock, and the test read the file as a whole | Repaired: the test reads each part on its own. It is red with the old file |
| 2 | Small: "can end red" is a search for an exit code. A suite that always ends with 0 would pass | The test is now named for what it does. A person reads the rest |
| 3 | Small: `npm test` in a fresh clone always ends with 1, because the visual guard has no baseline there | Written in `docs/building.md` |
| 4 | Small: the plan gave the wrong cause for March 2027 | Repaired |

Clean: the callers of `tests/run.sh` on GitHub and in the release, the lines that `data-check` prints on good and on broken packs, the assertions of the three suites with their new clock (read, not run), and the other suites with a fixed date.

Findings: important=1 nit=3
