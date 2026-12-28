# Plan: each project says its status

## Intent
docs/intent/261228-project-status.md

## Spec
none: a small change of the front page. `status` is one of three words. A decommissioned project stands last in the file and in its own group of names, its slide has a grey colour and an outlined button, and nothing else about it changes. The texts are in English and in Spanish of Argentina.

Skills: none
Prompt: "I would like that each subproject has a status like published, prototype, decommissioned", less emphasis on the last one, and "10+ projects" for "10 projects"

## Files to change, in order
1. `apps/portfolio/smoke.js` and `apps/quality-smoke.js`: the cases, which fail first
2. `apps/projects.json`, `apps/portfolio/build.js`, `apps/portfolio/stories.js` and `apps/portfolio/page.html`: the status and its look
3. `apps/portfolio/about.json`, `apps/portfolio/mistakes.json`, `apps/portfolio/stories/lo-justo.json`, `apps/portfolio/stories/coreuta.json`, `apps/ai-native-sdlc/source/story.html` and its Spanish: "10+ projects"
4. `docs/intent/261228-project-status.md`, `CLAUDE.md`, `apps/site/build.js`, `README.md`, `apps/portfolio/README.md`, `apps/coreuta/README.md`, `package.json`, `docs/building.md`, `docs/sdlc/tour.md` and `docs/sdlc/recorrido.md`

## Risk and the test that covers it
- Risk: the decommissioned project cannot be reached, or loses what a person saved.
- Test: `npm run test:portfolio` opens every project from its name, its slide and its address, and reads back what each one saved.
- Risk: the quiet look has too little contrast.
- Test: `npm run test:quality -- portfolio` runs axe in light and dark.
- Removed callers: none

## Not in this change
The publish on claude.ai, a new picture for shared links, and the new project about Córdoba. Old plans and records keep "ten projects", because they say what was true on their day.

## How we will know
- Leading measure (read during the change): the new cases fail before the change and pass after it.
- Lagging measure (read after the change lands): the next project joins with one word for its status, and no text about the number changes.

## Status
Proposed
