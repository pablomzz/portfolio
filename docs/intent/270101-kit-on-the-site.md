# Intent: the AI Coach Kit opens on the site too

Author: Pablo Augusto Mazzeo
Date: 270101

## Problem
The owner wants every page of the portfolio on GitHub Pages. The AI Coach Kit opens only on claude.ai, because its news and a part of its Library are in a database there. Its plans, skills and notes need no Claude. A backup of a plan cannot be loaded anywhere.

## Outcome
A person opens the kit on the site with no account, in English and in Spanish, with the same news and the same Library. A plan that they saved on claude.ai comes along in one file, whole, and it can go back in the same way.

## Who and what it touches
- Users: coaches who follow a plan, and people who come to the site on a phone with no Claude account
- Cards and screens: News, Library, the advisors, the notice on Today, Settings, the example roles, and the view that brings saved work
- Data or packs: news, Library additions and check dates become files in `apps/kit/content/`
- Build, scripts or release steps: `apps/site/site.json`, and the kit part of the weekly refresh, which ends in a pull request

## Constraints
No server, no key, no sign-in and no change in the database. What a person wrote is never lost: a copy stays before a replace. The private collections stay where they are: the ideas board, the list of event sources and the cohort. The example job postings stay there too, because job data does not enter this repository.

## Open questions
- none

## Done when
- [ ] A plan with ticks, notes and skills in two of the five plans goes from claude.ai to the site and back, and nothing is different.
- [ ] No button on the site does nothing, in both languages, at the width of a phone.
- [ ] The two copies of the kit show the same news from the same files.

## Status
Accepted 270101 by owner
