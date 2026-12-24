# Plan: one weekly refresh for every project

## Intent
none: no text or view of a project changes. The owner asked on 24 December 2026: "Update the tasks so are combined into a weekly tasks that works for all the projects in the repo. Then delete the old tasks".

## Spec
Written here, because the change adds tools and no view:
1. One weekly run goes through every project in `apps/projects.json`. A project that joins the list later is in the next run, and nobody changes the schedule.
2. A project with content that grows old names its steps in `ops/projects.json`: `refresh` for steps that publish data, and `proposes` for steps that end in a pull request. The Job Funnel and the kit have the first kind. The good news of the survival kit has the second kind, on the first Monday of a month.
3. Every project gets the same three questions: do its links open, does its live page have what the repository has, and do its own checks pass with the date of today? The run changes no project because of an answer. It tells the owner.
4. The run says only what is new. It compares its findings with those of the week before, so a difference that the owner knows is said once.
5. One part that stops does not stop the others. A part with no answer says so, because silence would look like good news.
6. GitHub reads the links, because Duet's computer cannot reach most sites. The job runs in this repository, keeps no secret, and can only read. Its result is in its log, so it needs no right to write.
7. The job postings that GitHub collects stay in the owner's private repository, with the steps for the owner's own page. The scripts and the texts come from here.

Skills: plain-english@1a7189f
Prompt: "Update the tasks so are combined into a weekly tasks that works for all the projects in the repo. Then delete the old tasks"

## Files to change, in order
1. `refresh/links.js`: the links of every project, and a way to read the last result from GitHub.
2. `refresh/weekly.js`: the list of the week, the comparison with the live pages, and the report of what is new.
3. `.github/workflows/weekly-links.yml`: runs `refresh/links.js` on Sundays.
4. `apps/kit/live.json`: the kit had no record of its live page.
5. `ops/projects.json`: `proposes` for the survival kit. `ops/signals.json`: the new workflow must run each week. `apps/survival-kit/live.json`: the version that is live.
6. `refresh/weekly.md`, `refresh/README.md`, `refresh/jobs.md`, `refresh/kit.md`, `refresh/survival-kit.md`: the steps.
7. `package.json`, `docs/building.md`, `apps/README.md`, `apps/portfolio/README.md`, `README.md`, `ops/runbooks.md` and `docs/project/loop-learnings.md`: the check and the records.

## Risk and the test that covers it
- Risk: a page that nobody read counts as a page with no problem. Test: `node refresh/weekly.js --self-test`, the case of a missing answer.
- Risk: the same finding comes back each week, and the owner stops reading. Test: the same self-test, with the findings of two weeks.
- Risk: the link job gets a right that it does not need. Test: `npm run check:config`, and a reader with a fresh context.
- Risk: the link check calls a page gone that is only closed to scripts. Test: `node refresh/links.js --self-test`, and the run opens each new one again by another way.
- Removed callers: none

## Not in this change
Version bump, Version history entry, artifact publish and visual baseline: none. The scheduled task itself is in Duet, and the owner's side sets it.

## How we will know
- Leading measure (read during the change): a full run with the live pages of today, with nothing written to a page.
- Lagging measure (read after the change lands): the first weekly run ends with one report for ten projects, and no page lost content.

## Status
Proposed
