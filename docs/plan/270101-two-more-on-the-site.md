# Plan: Coreuta and the Roleplay Academy open on the site too

## Intent
docs/intent/270101-two-more-on-the-site.md

## Spec
none: `apps/site/README.md` has the rules, and `apps/site/smoke.js` a test for each one.

Skills: none
Prompt: "Let's plan how to make the full portfolio (all pages) be in git pages (claude and non claude)", then "Start with those two", and "something like for them to be able to open in claude(similar to today)"

## Files to change, in order
1. `apps/roleplay-academy/cases.json`: the made-up players at a table with children, a case that fails first
2. `apps/roleplay-academy/site/index.html`: that wish, and the way to claude.ai in each button that needs Claude
3. `apps/coreuta/site/index.html`: the way to the coach on claude.ai
4. `apps/portfolio/inside.js`, `apps/portfolio/page.html` and `apps/portfolio/build.js`: one shared link, "Open in Claude", that any project can use, also when Claude cannot answer
5. `apps/site/site.json`, `apps/site/build.js` and `apps/site/smoke.js`: the two projects, the rule of the build and the tests
6. `apps/portfolio/smoke.js`: what changes around them, and `apps/portfolio/studio/projects/roleplay-academy.js`: the links look like the round buttons, from the owner's "Do a ui pass too"
7. `apps/languages/texts/`: the new texts in the other language
8. `docs/intent/270101-two-more-on-the-site.md`, `docs/project/loop-learnings.md`, `docs/building.md` and the READMEs: `README.md`, `apps/site/README.md`, `apps/portfolio/README.md`, `apps/coreuta/README.md`, `apps/coreuta/CLAUDE.md`, `apps/roleplay-academy/README.md`, `apps/roleplay-academy/CLAUDE.md`

## Risk and the test that covers it
- Risk: a button that needs Claude does nothing on the site.
- Test: `npm run test:site` presses each one in both languages, and reads where it leads.
- Risk: a later project goes to the site with such a button.
- Test: the build stops when a project that needs Claude does not use the address that `inside.js` gives it.
- Risk: the two projects change on claude.ai.
- Test: `npm run test:portfolio`, and the cases of both projects.
- Risk: a person who comes from the site to claude.ai for the coach is sent back by the list of names.
- Test: `npm run test:portfolio`: the list keeps the two projects on claude.ai.
- Removed callers: none

## Not in this change
A server, a key, a sign-in, the database, the ratings box for these two, the AI Coach Kit and the Job Funnel.

## How we will know
- Leading measure (read during the change): the tests are green, and the owner opens both on a phone.
- Lagging measure (read after the change lands): visits of the two projects, 30 days after the publish.

## Status
Accepted 270101 by owner
