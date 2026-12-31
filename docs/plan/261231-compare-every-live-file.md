# Plan: the job after a publish reads every file

## Intent
none: a small change to a check. No page changes, and no coach-facing file.

## Spec
none: the change is small, and this plan says it. After each publish, the job `live` of `site.yml` builds the site of the same commit. Then `apps/site/live.js` compares each file of that build with the file at the public address, byte for byte. The looks that it has stay.

Skills: none
Prompt: the owner asked for a check of every live file after each publish, on 31 December 2026.

## Files to change, in order
1. `apps/site/live.js`: the tests first, then the comparison.
2. `.github/workflows/site.yml`: the job `live` installs, builds, and gives the folder to `live.js`.
3. `apps/site/README.md`, `docs/building.md`, `docs/never-fails.md`, `ops/runbooks.md`, `docs/project/loop-learnings.md`: the records.

## Risk and the test that covers it
- Risk: the job is red for a site that is right, and an issue opens. Test: `npm run check:live` builds twice and compares, and it serves an old copy that turns into the new one.
- Risk: the job is green for a wrong file. Test: `npm run check:live` changes one file that no other look opens, and takes one away.
- Risk: the workflow stops giving the folder to `live.js`. Test: `npm run check:live` reads `site.yml`.
- Removed callers: none.

## Not in this change
No version bump, no publish on claude.ai, and no visual baseline. No page of the site changes.

## How we will know
- Leading measure (read during the change): `npm run check:live` fails before the code and passes after it.
- Lagging measure (read after the change lands): the first run of `site.yml` on `main` says how many files it compared, and is green.

## Status
Proposed
