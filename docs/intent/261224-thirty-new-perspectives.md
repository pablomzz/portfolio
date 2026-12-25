# Intent: repairs from a second test, with thirty new perspectives

Author: Pablo Mazzeo
Date: 261224

## Problem
A session used the published portfolio as thirty other visitors than the first test. It used whole flows: a CV, a full game, a bill for twelve people, a walk, a recording. Two problems are serious, and both are in the Job Funnel. In Spanish, the board shows roles that are out of reach as if a person could apply, and most areas of work find too few roles or none. For the owner of the page, each role has the score 0, and there is no way to set up a search. Smaller problems make a text wrong, hide a word, or hide a colour that has a meaning.

## Outcome
The Job Funnel gives the same roles in both languages, and the owner uses it like any other person. A visitor who reads English knows which cards of the guide are in Spanish before opening one. A table with children gets no game about crime or war, and Claude knows that children play.

## Who and what it touches
- Users: every visitor of the portfolio, above all people who read Spanish in the Job Funnel, people with a tablet, and people who use high contrast.
- Cards and screens: the Job Funnel board and its CV page, the search and the menu of the survival guide, the header of the kit, the games for children, the map of the museums, the front page on paper, the start of Tanteo.
- Data or packs: none. What a person saved keeps its names and its form.
- Build, scripts or release steps: the build of the portfolio turns off the profile of the first reader in the Job Funnel.

## Constraints
- Both languages get each change.
- A repair starts with a case that fails for the reason of the mistake.
- `apps/kit/src/` stays byte for byte the same.
- No advice of the survival guide changes.

## Open questions
- none

## Done when
- [ ] Each of the two serious problems has a test that was red before the repair.
- [ ] The number of roles that a person can apply to is the same in English and in Spanish.
- [ ] The published portfolio has the changes, and a session read it back.

## Status
Accepted 261224 by owner

The owner asked for it in a chat on 24 December 2026: a full test from thirty new perspectives, then the improvements from there, and "In the end both repo and live portfolio must be better". That accepts the work on a branch and the publish of the portfolio. It does not accept a merge.
