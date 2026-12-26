# Plan: the weekly refresh and a release know one live place

## Intent
none: no text or behaviour of a coach changes. The owner asked on 26 December: "I would like to use the portfolio as a hub". The first part is `docs/plan/261226-one-hub.md`.

## Spec
Written here. The older page of each project becomes a page that leads to the portfolio, so nobody reads its content any more. A refresh that still fills it does work for nobody, and the two copies can differ.
1. **Jobs:** the job files come from the Live portfolio, and go only there.
2. **Kit:** a run reads the five collections of the Live portfolio, checks its batch as before, and writes only there. The Spanish of each new text goes in with the same call.
3. **Every project:** the report compares each older address with the page that `apps/portfolio/moved/build.js` makes. It says when somebody published something else there.
4. **Good news:** the last step publishes the guide only in the Live portfolio.
5. **A release of the kit** publishes its two pages inside the Live portfolio, and reads the generator tag there.
6. The `live.json` of each project stays, as the record of the last version of its older page. Nothing compares with it on Mondays.
7. The links in `README.md` lead to the portfolio.

- Security: no new right and no new place. The writes go to collections that a run writes already.
- Content: plain English.

Skills: release@1a7189f
Prompt: the words of the owner on 26 December, above

## Files to change, in order
1. `refresh/kit/portfolio.js`, `refresh/weekly.js`: the scripts, each with its self-test.
2. `refresh/jobs.md`, `refresh/kit.md`, `refresh/weekly.md`, `refresh/survival-kit.md`, `refresh/README.md`: the steps.
3. `.claude/skills/release/SKILL.md`, `.claude/rules/kit.md`, `apps/kit/README.md`, `apps/job-funnel/README.md`, `apps/survival-kit/README.md`, `apps/roleplay-academy/README.md`, `apps/roleplay-academy/CLAUDE.md`, `apps/portfolio/README.md`, `apps/README.md`, `docs/project/README.md`, `apps/check-pages.js`, `README.md`: who is told where the live place is.
4. `docs/project/loop-learnings.md`: what we learned.

## Risk and the test that covers it
- Risk: a run writes a wrong document, because the batch and the copy are joined in one step. Test: the self-test of `refresh/kit/portfolio.js` changes, adds and replaces a document, and checks the version and the Spanish of each.
- Risk: a run reads the job files of a page that has none any more. Test: none in code. `refresh/jobs/merge.py` stops when more than a third of the roles would leave.
- Risk: the refresh of 28 December runs with half of this. This change merges only after that run has ended, together with the publish of the older addresses.
- Removed callers: `record` in `refresh/weekly.js` reads no `live.json` any more.

## Not in this change
Version bump, Version history entry and visual baseline: none. Nothing is published. The hook that asks before a publish already asks for every page; its message names the older address of the kit, and a change to it is a guardrail that the owner approves.

## How we will know
- Leading measure (read during the change): `npm run check:refresh` passes, and a dry run of the kit part gives the same documents as the old two steps.
- Lagging measure (read after the change lands): the first Monday run after the merge writes to one page, and its report has no line about an older address.

## Status
Proposed
