# Plan: the AI Coach Kit opens on the site too

## Intent
docs/intent/270101-kit-on-the-site.md

## Spec
none: `apps/kit/CLAUDE.md` and `apps/site/README.md` have the rules, and the tests below say each new one.

Skills: none
Prompt: "Let's plan how to make the full portfolio (all pages) be in git pages (claude and non claude)", then "Build both"

## Files to change, in order
1. `docs/intent/270101-kit-on-the-site.md` and this plan
2. `apps/kit/content/` and `apps/kit/content.js`: the news, the Library additions and the check dates, in both languages, and the script that reads and checks them
3. `apps/kit/build.js`, `apps/kit/page.js`, `apps/kit/texts.js`, `apps/kit/page.css` and `apps/languages/build.js`: the page takes that content, and on the site each Claude part leads to claude.ai
4. `apps/portfolio/saved.js`, `apps/portfolio/bring.js`, `apps/portfolio/progress.js`, `apps/portfolio/inside.js` and `apps/portfolio/page.html`: one file with all of a person's plans, and the view that takes it, on both addresses
5. `apps/projects.json`, `apps/site/site.json`, `apps/site/build.js`: the project opens on the site
6. `apps/kit/cases.json`, `apps/site/smoke.js`, `apps/site/kit-smoke.js`, `apps/portfolio/moved/`: the tests
7. `refresh/kit/files.js`, `refresh/kit.md`, `refresh/README.md`, `refresh/weekly.md`, `refresh/links.js`, `ops/projects.json`, `package.json`, `tools/check-all.js`: the Monday run writes these files in a pull request
8. `apps/languages/texts/ai-coach-kit.es.json`: the new texts in Spanish
9. `docs/project/loop-learnings.md`, `docs/building.md`, `README.md`, `apps/kit/README.md`, `apps/kit/CLAUDE.md`, `apps/site/README.md`, `apps/portfolio/README.md`

## Risk and the test that covers it
- Risk: a plan is lost or cut on the way from one address to the other.
- Test: `npm run test:site` and `npm run test:portfolio` move two plans each way, in both languages, and compare each saved part.
- Risk: something private goes into a public file.
- Test: `node apps/kit/content.js` accepts only the three lists and their known fields, and `npm run check:private` reads the files.
- Risk: the two copies show different news after a Monday run that comes before the publish.
- Test: `node refresh/kit/files.js --from` brings the newer documents in, and its self-test covers a document that is newer on either side.
- Risk: a button needs Claude and does nothing on the site.
- Test: `npm run test:site` presses each one.
- Removed callers: none

## Not in this change
A server, a key, a sign-in, a change in the database, the Job Funnel, the suites in `tests/`, and the source of the kit in `apps/kit/src/`. The publish needs the owner's word, and the steps of the private refresh change on that day.

## How we will know
- Leading measure (read during the change): the tests are green, and the owner opens the kit on a phone.
- Lagging measure (read after the change lands): visits of the kit on the site, 30 days after the publish.

## Status
Accepted 270101 by owner
