# Plan: the Job Funnel opens on the site, with made-up jobs

## Intent
docs/intent/270101-job-funnel-on-the-site.md

## Spec
none: `apps/job-funnel/CLAUDE.md` and `apps/site/README.md` have the rules, and the tests below say each new one.

Skills: none
Prompt: "Let's plan how to make the full portfolio (all pages) be in git pages (claude and non claude)", then "Build both"

## Files to change, in order
1. `docs/intent/270101-job-funnel-on-the-site.md` and this plan
2. `apps/site/public-jobs.js`: the check of the finished files, with its self-test, before anything else
3. `apps/job-funnel/site/away.js`, the five pages in `apps/job-funnel/site/` and `apps/job-funnel/site/move.js`: the line that says that the jobs are made up, and the way to claude.ai for each part that needs Claude
4. `apps/site/site.json`, `apps/site/build.js`, `apps/projects.json`, `apps/portfolio/build.js`: the project opens on the site, and its pages may read their own files
5. `apps/portfolio/saved.js`, `apps/portfolio/bring.js`: a board goes both ways
6. `apps/site/funnel-smoke.js`, `apps/site/smoke.js`, `apps/portfolio/moved/`, `apps/job-funnel/cases.json`: the tests
7. `apps/languages/texts/job-funnel.es.json`: the new texts in Spanish
8. `apps/portfolio/start.json`, `about.json`, `progress.js` and `pictures/`, `apps/site/share.js`: the front page, where no text may say that a project opens only on claude.ai (asked by the owner on 1 January 2027)
9. `tools/check-all.js`, `package.json`, `ops/projects.json`, `docs/building.md`, `README.md`, `apps/job-funnel/README.md`, `apps/job-funnel/CLAUDE.md`, `apps/site/README.md`

## Risk and the test that covers it
- Risk: a real job, or something private, goes into a public file.
- Test: `apps/site/public-jobs.js` reads every finished file of the project at each build, and compares the jobs and the companies with the sample, one by one. Its self-test puts each forbidden thing in a copy.
- Risk: a person takes a made-up job for a real one.
- Test: `npm run test:site` finds the words "made-up" on the board and in each job, and no link to a posting.
- Risk: a made-up job goes to the board of a real search.
- Test: a board that leaves the site has no made-up job in its file.
- Risk: a button needs Claude and does nothing on the site.
- Test: `npm run test:site` presses each one.
- Removed callers: none

## Not in this change
A server, a key, a sign-in, a change in the database, a real job on the site, and the owner's private part, which stays on claude.ai. The publish needs the owner's word.

## How we will know
- Leading measure (read during the change): the tests are green, and the owner opens the board on a phone.
- Lagging measure (read after the change lands): visits of the Job Funnel on the site, 30 days after the publish.

## Status
Accepted 270101 by owner
