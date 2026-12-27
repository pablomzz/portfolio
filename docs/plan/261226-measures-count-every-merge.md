# Plan: the stage measures count every merged pull request

## Intent
none: a repair of a report for the builder. No page changes.

## Spec
Written here, because the change is small. `npm run measures` said "not merged by a PR" for 44 plans, and that was wrong for 43 of them:

- A pull request that GitHub squashes leaves one ordinary commit that ends in "(#N)", and no merge commit. The report did not see it, so #15 was missing, and the plan in it too.
- 42 plans came in with the first commit of this repository, because their history is older. Nobody can say here how they were merged. The report now says "older than this history". It also leaves them out of the medians, because every file of that commit has the same time.

The report also asked git twice for each plan and each merge. It now reads the commits of each merge once.

Skills: none
Prompt: none

## Files to change, in order
1. `tools/test-tools.js`: a test with a merge commit, a squash commit, a direct commit and a plan of the first commit.
2. `tools/measures.js`: the merges, and the plans, specs and intents of the first commit.
3. `tools/check-bands.js`: a comment that said "the same merges".
4. `docs/project/measures.md`: how a merge is found, and what is left out.

## Risk and the test that covers it
- Risk: a direct commit that names a pull request in its text counts as a merge. Test: the direct commit of the new test. The number has to stand at the end.
- Risk: a number that somebody reads changes its meaning. Test: `none: the report is read by a person`. `docs/project/measures.md` says what changed.
- Removed callers: none.

## Not in this change
Version bump, Version history entry, publish and visual baseline: none. The control bands keep the merge commits only: a squash commit does not say when its work began.

## How we will know
- Leading measure (read during the change): the merged pull requests in the report are the ones on GitHub. Source: `node tools/measures.js`, and the list of closed pull requests.
- Lagging measure (read after the change lands): no plan of a merged pull request says "not merged by a PR". Source: `npm run measures`.

## Status
Accepted 261226 by owner
The owner said yes to this repair in chat on 261226.
