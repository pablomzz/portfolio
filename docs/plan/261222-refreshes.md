# Plan: the refreshes live in the repository

## Intent
none: no page source changes for a coach. The refreshes wrote to the live pages before; this change moves their scripts and steps out of closed claude.ai projects and into the repository.

## Spec
Written here, because the change adds tools and no view:
1. Three refreshes, each with one page of steps: the jobs (`refresh/jobs.md`), the kit's library, news and example roles (`refresh/kit.md`), and the survival kit's good news (`refresh/survival-kit.md`).
2. GitHub collects, because its runners reach the job sites and the links. Duet judges and publishes, because only it can write to a claude.ai page. The two meet in the branch `refresh-data`, which holds one commit.
3. One job harvest feeds three pages: the Job Funnel, the kit's `jobs/` folder and the older joint page. The public files always pass `apps/one-page/public-data.js` first.
4. The job refresh works without a scoring profile. A profile is personal, so `tools/check-private.js` fails when one is in the shared code.
5. A site that refuses a request is noted as skipped. Nothing tries another way in.
6. The change was written with every schedule off. On 22 December the owner chose "Merge, publish and schedule", so the workflow runs on Sundays, and the task texts become Duet tasks. Both stay in the private repository.

- Security: the workflow that collects has `contents: write` only in the job that pushes the data branch. No secret is needed.

Skills: none
Prompt: "Bring the refreshes into this repo, I mean if scripts are needed and tasks are needed either in repo or duet", then "Supervivencia is also now archived. Same thing"

## Files to change, in order
1. `refresh/jobs/*`: the rules, the boards, the collectors, the merge and their tests.
2. `tools/check-private.js`: the check that keeps personal files out.
3. `refresh/kit/*` and `refresh/links.js`: the work list, the check of new items and the link check.
4. `refresh/*.md`: the steps for each refresh.
5. `.github/workflows/refresh-collect.yml`: the collector, started by hand.
6. `apps/job-funnel/site/index.html`: the footer no longer repeats a collection date, because the header reads it from the data.
7. `apps/job-funnel/README.md`, `README.md`, `package.json` and `docs/project/loop-learnings.md`.

## Risk and the test that covers it
- Risk: a merge loses a role, changes an id that a saved board needs, or drops a reader's scores. Test: `refresh/jobs/test_refresh.py`, and a merge of the live files with an empty harvest.
- Risk: a score, a private contact or an email address reaches a public page. Test: `apps/one-page/public-data.js` on the output, inside `refresh/jobs/publish-set.js`.
- Risk: a personal file enters the shared code. Test: `tools/check-private.js --self-test`.
- Risk: a source is down and the board shrinks. Test: the merge stops when too many roles would leave.
- Removed callers: none.

## Not in this change
No version bump. The owner approved the first publish and the schedules after the test runs.

## How we will know
- Leading measure (read during the change): a dry run on GitHub reaches the job sites and its files merge with the live ones.
- Lagging measure (read after the change lands): the first scheduled run publishes, and no refresh reads an old project.

## Status
Accepted 261222 by owner, PR #64
