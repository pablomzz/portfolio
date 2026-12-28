# Intent: count the visits of the site

Author: Pablo Augusto Mazzeo
Date: 261228

## Problem
The owner will share the site and cannot know if anybody opens it, or which projects they open.

## Outcome
Each visit counts from the first day, for the site and for each project. Only the owner sees the numbers. From 100 visits on, the front page shows the total. The owner picked this: "Count now, show later".

## Who and what it touches
- Users: every visitor of the site, who does nothing and sees nothing new under 100 visits
- Cards and screens: one small number at the foot of the front page
- Data or packs: three closed tables and two views in the database of the reviews
- Build, scripts or release steps: none

## Constraints
No cookie, and nothing about a person that lasts longer than the day. The page works the same with no answer. One connection cannot push the number up without end.

## Open questions
- Is an estimate enough? A person who comes back on another day counts again.

## Done when
- [ ] A visit from a real browser adds one, and a second visit of that day adds nothing.
- [ ] The owner reads the numbers by project and by day.

## Status
Proposed
