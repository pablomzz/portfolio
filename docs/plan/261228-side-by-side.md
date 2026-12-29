# Plan: eight repairs between the projects

## Intent
none: small repairs of texts and links. The owner asked for a coherence check of the projects on 28 December 2026. The check found eight differences, and this plan repairs them. The owner decides on the merge and the publish.

## Spec
1. The slide of the Survival Kit says that no person with medical training has read the guide.
2. The story of the AI-Native SDLC gives no count of the other projects.
3. The map of the museum night leads to Córdoba Cultural after the night, and Córdoba Cultural leads back.
4. The slide and the story of the museum night say "97 places", because not all of them are museums.
5. The English slide of the museum night says what its name means.
6. Both maps say "quienes organizan".
7. The licence in the README names Córdoba Cultural, Dinner, Decided and Movie picks.
8. Coreuta says inside its page that it is decommissioned.

Skills: plain-english@1a7189f
Prompt: "At the end please run a coherence check between projects in portfolio"

## Files to change, in order
1. `cases.json` of the five projects: the cases, which fail first
2. `apps/projects.json`, and `apps/portfolio/stories/` for the AI-Native SDLC and the museum night
3. `apps/noche-de-los-museos/site/index.html`, `apps/cordoba-cultural/source/index.html`, `apps/coreuta/site/index.html`
4. `apps/languages/texts/` for the three pages
5. `README.md`, and `docs/project/loop-learnings.md`

## Risk and the test that covers it
- Risk: a link between the maps opens the wrong place inside the portfolio.
- Test: a press on each link in Chromium, in the portfolio and in the site. The new cases ask for the addresses.
- Risk: a new line breaks the layout of a card.
- Test: a look at the three pages, on a phone and on a computer.
- Removed callers: none

## Not in this change
The merge, the publish on claude.ai, and a check that the licence names each project. No version bump and no visual baseline.

## How we will know
- Leading measure (read during the change): the new cases fail before the change and pass after it.
- Lagging measure (read after the change lands): the next check of this kind finds none of the eight again.

## Status
Proposed
