# Plan: the Reinvention Kit is called AI Coach Kit

## Intent
`docs/intent/261228-ai-coach-kit.md`

## Spec
A small change in what it does, and wide in the files that it touches.
1. The project has the id `ai-coach-kit` and the name AI Coach Kit, in both languages.
2. **The place of the saved data keeps its name.** The browser and the account keep the kit's data under `reinvention-kit`, and the shared collections of the database do too. `apps/portfolio/saved.js` says so in one place, `STORE`. Nothing is copied, so nothing can be lost on the way, and the weekly refresh writes to the same collections.
3. `#reinvention-kit`, with or without a part, opens the kit. A copy of saved work that an old page made is still read. The old short address of the site leads to the kit too.
4. The records of the past keep the old name, as the intent says.

Skills: none
Prompt: "Update all that you can. I'm the only person using it"

## Files to change, in order
0. `docs/intent/261228-ai-coach-kit.md`: the intent.
1. `apps/portfolio/moved/build.js`, `apps/portfolio/smoke.js`, `apps/portfolio/moved/smoke.js`: the cases for points 2 and 3.
2. `apps/projects.json`, `apps/languages/`, `apps/portfolio/`, `apps/site/`, `apps/reviews/visits.sql`, `apps/README.md`, `apps/quality-smoke.js`: the id, the name, the pictures, the story, the place of the saved data and the old address.
3. `apps/kit/`, `apps/job-funnel/`, `apps/one-page/`: the name in the texts, the reports, the prompts and the backup.
4. `build.js`, `bump.js`, `release.sh`, `tools/`, `refresh/`, `ops/`, `.github/workflows/`, `.claude/rules/`, `.claude/skills/`, `README.md`, `REVIEW.md`, `CLAUDE.md`, `docs/building.md`, `docs/playbook/`, `docs/sdlc/`, `docs/project/README.md`, `docs/incidents/TEMPLATE.md`: the instructions and the checks that name the kit.
5. `tests/`: the suites that read the visible name, and the name of the built page. The owner says yes first.

## Risk and the test that covers it
- Risk: saved progress is out of reach under the new id. Test: a case in a browser that saves under the old name and opens the kit under the new one (`apps/portfolio/smoke.js`).
- Risk: the rules of the database name other collections than the ones that hold the data. Test: a case for `needs` in the portfolio's self-test.
- Risk: a visit to the kit is not counted, because the live table does not know the new id. Test: none here. The live table changes with the publish, and the owner says yes to it.
- Risk: a publish without the new `inside.js` makes the kit look empty, because only that file knows the place of the data. Test: none in a suite. The publish is the whole folder, and the hash of each file is compared after it.
- Risk: the site links to a kit that the claude.ai page does not know. The order is: the claude.ai page, the live table of visits, the merge, and then the pages at the old addresses.
- Removed callers: none.

## Not in this change
Version bump, Version history entry and visual baseline: none. The new name reaches people with the merge (the site) and with a publish of the claude.ai page. The older artifacts, the skills and the weekly task are outside this repository.

## How we will know
- Leading measure (read during the change): the number of places in use that say "Reinvention Kit". Source: `git grep`.
- Lagging measure (read after the change lands): the owner opens the kit and finds the same ticks. Source: the owner.

## Status
Accepted 261228 by owner
