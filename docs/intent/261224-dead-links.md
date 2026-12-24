# Intent: repair the links that no longer open

Author: Pablo Mazzeo
Date: 261224

## Problem
The first weekly check of the links found 23 that are gone, in four projects. A second look showed one more, in the map of the museums. A person who presses one of them gets an error page, and cannot check what the project says.

## Outcome
Each of these links opens a page that says the same as the old one, or the text around it changes to what the new page says.

## Who and what it touches
- Users: people who use the Reinvention Kit, the Job Funnel, the survival guide and the map of the Noche de los Museos.
- Cards and screens: four items of the kit's Library, two of its flashcards, two of its example postings, one course of the Job Funnel, the sources of three chapters of the guide, and thirteen places of the map.
- Data or packs: `apps/kit/src/packs/fdpm.json`, for links only.
- Build, scripts or release steps: none.

## Constraints
- Each new page was read before its link went in.
- The advice of the survival guide stays the same. A source that does not support it goes to the owner.
- Both languages get each change.

## Open questions
- none

## Done when
- [ ] The link check on GitHub finds none of these links any more, and opens each new one.
- [ ] The owner has read which pages change.

## Status
Accepted 261224 by owner

The owner read that the check found 23 dead links, and asked for this in a chat on 24 December 2026: "Fix the dead links". That accepts the work on a branch. It does not accept a merge or a publish.
