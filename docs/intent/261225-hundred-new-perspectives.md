# Intent: improvements from a test with one hundred new perspectives

Author: Pablo Mazzeo
Date: 261225

## Problem
A session used the published portfolio in a browser as one hundred other experts than the first two tests. Most of it holds. What does not hold falls in three groups. Something is wrong: a price such as "10.000,555" counts as ten million pesos in Clarita la Cuenta, and a job title shows `&amp;`. Something is silent: a new person joins no earlier expense and nobody says so, and the Compass gives 0 to a skill that it does not know. Something is missing: the guide for emergencies never names a defibrillator or a person who talks about suicide, Vaivén never says that a question can wait, and the voice coach never says when to stop.

## Outcome
A sum is right or is refused. Each page says what it does not know. In an emergency the guide gives the step that an official source gives. A person can skip a question and rest a voice. Spanish names no gender and has no English word left where this test looked.

## Who and what it touches
- Users: every visitor of the portfolio, above all a person in an emergency, a group that splits a bill, and people who read Spanish.
- Cards and screens: the address of each project, Clarita la Cuenta, Vaivén, Tanteo, three tools of AugenLoop, the warm-up of Coreuta, the emergency panel and one card of the guide, the board and the Compass of the Job Funnel, the walks and the map of the museums.
- Data or packs: none. What a person saved keeps its names and its form.
- Build, scripts or release steps: none.

## Constraints
- Both languages get each change.
- A repair starts with a case that fails for the reason of the mistake.
- `apps/kit/src/` stays byte for byte the same.
- A new safety step has an official source, and the record says that no person with medical training has read it.

## Open questions
- none

## Done when
- [x] Each repair has a test that was red before it.
- [x] The two new safety texts name their source in the guide.
- [x] The published portfolio has the changes, and a session read it back.

## Status
Accepted 261225 by owner

The owner asked for it in a chat on 25 December 2026: "I need a full test from 100 new expert perspectives using browser", then "make the improvements" and "Report what was done". That accepts the work on a branch. It does not accept a merge. The owner chose "Publish everything" on 25 December 2026, after a note that no medical person has read the new emergency steps. The 29 changed files went out the same day, and the sha256 of each one was read back and is the one of this branch.
