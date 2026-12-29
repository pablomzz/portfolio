# Plan: a look at the public address after each deploy

## Intent
none: a repair of how the site is published. No page changes for the people who read it.

## Spec
`site.yml` ends when GitHub Pages takes the files. Until this change, nothing opens the public address afterwards.

1. The build writes the commit into the front page, as `<meta name="site-commit">`. The repository is public, so the commit is public too. A build outside of GitHub Actions has no commit, and writes nothing.
2. A last job, `live`, opens the address that the deploy step gives: the front page, `es/`, two short addresses, the slide address of a project on claude.ai, one project, and `visits.js`. Each one must answer 200 with the right page, and the front page must have the commit of this run.
3. An older copy can stay in a cache for a few minutes. The job asks again for up to ten minutes, and only for what was wrong.
4. When a job of a run on `main` fails, one more job opens one issue with the label `intent`, as `full-tests.yml` does. While that issue is open, the next red run adds a comment. Only this job may write, and only issues.
5. `ops/runbooks.md` gets two recipes: put the last good site back, and turn the ratings off.

Skills: plain-english@1a7189f
Prompt: "do quick fixes and under the hood"

## Files to change, in order
1. `apps/site/live.js` (new): the look, with its self-test. The self-test builds the site and serves it on this computer
2. `package.json`, `tools/check-all.js`, `docs/building.md`: `check:live` runs the self-test
3. `apps/site/build.js`: the commit in the front page
4. `.github/workflows/site.yml`: the jobs `live` and `intent-on-failure`
5. `ops/runbooks.md`, `apps/site/README.md`, `docs/project/loop-learnings.md`

## Risk and the test that covers it
- Risk: a slow cache turns a good deploy red, and the issue is a false alarm. The self-test has an old copy that turns into the new one.
- Risk: the site has no database one day, and the look asks for a `visits.js` that is right to be gone. The self-test has that case.
- Risk: someone opens an issue with the same title. The job adds its comment only to an issue of `github-actions[bot]`.
- Test: `npm run check:live`. The case of the commit fails before the build writes it.
- Removed callers: none

## Not in this change
A look at the site on a schedule, a copy of the ratings, and an issue for `reviews-awake.yml`.

## How we will know
- Leading measure (read during the change): `npm run check:live` is green, and each of its broken sites is red for its own reason.
- Lagging measure (read after the change lands): the job `live` is green after the merge, and says how long the new page took to show.

## Status
Proposed
