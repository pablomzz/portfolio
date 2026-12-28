# Intent: each project says its status

Author: Pablo Augusto Mazzeo
Date: 261228

## Problem
The portfolio shows every project with the same weight, also one that the owner no longer works on. A visitor cannot see which ones are finished, tried out or left behind. Many texts say "ten projects", and the number changes when a project joins.

## Outcome
Each project says its status: published, prototype or decommissioned. A decommissioned project comes last and is quieter, and it still opens. The texts say "10+ projects".

## Who and what it touches
- Users: every visitor of the portfolio, on claude.ai and on the site
- Cards and screens: the names, the slides and the view "How it was built" of the front page
- Data or packs: one new field, `status`, in `apps/projects.json`
- Build, scripts or release steps: the build stops when a project has no status

## Constraints
The owner named three: Coreuta is decommissioned, and Job Funnel and Noche de los Museos are published. Every address keeps working, and what a person saved in Coreuta stays.

## Open questions
- The other seven say "published" as a first value. The owner did not name them, and confirms or changes each one before the merge.

## Done when
- [ ] Each slide shows the status, in both languages.
- [ ] Coreuta is last, in a group of its own, and opens as before.
- [ ] No text for a visitor says "ten projects".

## Status
Proposed
