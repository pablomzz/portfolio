# Plan: round 2, the tests that a change can affect

## Intent
`docs/intent/261222-ai-native-sdlc-example.md`

## Spec
Written here, because the change is one rule and one workflow:
1. The checks take 16 of the 31 minutes of a pull request. Nearly all of it is the job `suites`, which ran 52 suites and the guard one after another, on every pull request.
2. `tools/impact.js` compares the built page with the page of the base commit. When only harmless files changed and the page is the same, no suite can give another result. A short list says which files are harmless, and any other file runs everything.
3. The suites run in four groups at the same time, and the guard runs beside them.
4. The rule starts in shadow mode: it says what it would skip, and everything still runs. `ops/impact.json` changes that, and only the owner changes it.
5. The weekly run always runs everything.

- Content: none.
- Security: the jobs keep a read-only token. The names of the suites come from the files in the repository.
- UX: none.

Skills: none
Prompt: the owner's message of 22 December, quoted in the intent

## Files to change, in order
1. `tools/impact.js`, `tools/impact-times.json`, `ops/impact.json`: the rule, with its replay on the merges in git.
2. `.github/workflows/full-tests.yml`: the groups, the guard and one result.
3. `docs/sdlc/impact-replay.jsonl`, `docs/sdlc/README.md`, `docs/sdlc/scores.md`, `docs/sdlc/rounds.json`: the numbers.
4. `README.md`, `package.json`, `docs/project/loop-learnings.md`.

## Risk and the test that covers it
- Risk: the rule skips a suite that would have failed. Test: the replay on the real history, the shadow mode, and the full run each Monday.
- Risk: a group runs a wrong name and passes in silence. Test: a step fails when a suite of its group did not run.
- Risk: the jobs cost more minutes on GitHub. Each group has about one minute of setup, and two small jobs are new, so a full run costs about five more. A skipped run saves about sixteen.
- Removed callers: none.

## Not in this change
No suite in `tests/` changes. The mode stays at shadow.

## How we will know
- Leading measure (read during the change): the time from the start to the last check of this pull request.
- Lagging measure (read after the change lands): the median of the checks on 22 January 2027, and the misses in shadow mode.

## Status
Proposed
