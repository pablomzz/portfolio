# Intent: Coreuta and the Roleplay Academy open on the site too

Author: Pablo Augusto Mazzeo
Date: 270101

## Problem
The owner wants every page of the portfolio on GitHub Pages. Four projects open only on claude.ai. Two of them, Coreuta and the Roleplay Academy, work without Claude in part, and a visitor of the site cannot see that.

## Outcome
Both open on the site, in English and in Spanish, and nobody signs in to see them. Each part that needs Claude leads to the same project on claude.ai, and says so before the press.

## Who and what it touches
- Users: people who come to the site, most of them on a phone and with no Claude account
- Cards and screens: the slides of the two projects, the coach of Coreuta, and in the Academy the button to play, the drills, the free play and the session plan
- Data or packs: none. Nothing goes to a database, and there is no ratings box in these two
- Build, scripts or release steps: `apps/site/site.json` names the projects that open on the site with their Claude parts on claude.ai

## Constraints
No server, no key, no sign-in and no change in the database. What a person writes on one address does not go to the other, and the page says so. Coreuta stays decommissioned and gets no new feature. At a table with children, each made-up player has a wish for that age.

## Open questions
- Do the AI Coach Kit and the Job Funnel follow in the same way?

## Done when
- [ ] A person with no account opens both on a phone, in both languages, and finds no button that does nothing.
- [ ] Each button that needs Claude leads to the same project on claude.ai.

## Status
Accepted 270101 by owner
