# Intent: a code name and a job line for each card

Author: Claude, in a builder session (the author of the first commit, `85ea552`)
Date: 261024

## Problem
The five cards on the first screen have official names only. A coach has to read each card to tell them apart. The official names are long, and two of them, "AI enablement" and "non-technical AI enablement", sound alike. Pack titles also disagree: the `aen` pack is titled "AI Enablement", and the `ai` pack has the page title only.

## Outcome
Each card shows a short code name of two plain words, then a job line that says in one sentence when a coach would use it. The code name replaces the official name on the first screen, the overview, the library, the sources list and the pack titles. A coach can pick a card from its code name and job line alone.

## Who and what it touches
- Users: coaches who pick a card on the first screen.
- Cards and screens: the first-screen card list (the five cards), and the card header on each pack's detail page (decided: code names show in both places).
- Data or packs: the pack `title` in `src/packs/{ai,aen,atl,fdpm,safety}.json`. The job line is static markup in `src/shell.html` (no pack field, nothing reads one).
- Build, scripts or release steps: none. Job lines were checked by hand (25 words or fewer, no contractions); `tools/check-copy.js` does not read the first-screen markup.

## Constraints
- Each job line has 25 words or fewer and no contractions (CONTRIBUTING content rules).
- Official names stay in pack prose (taglines, tours, role text). This change does not alter them.

## Proposed names and job lines
Names are a draft. Each job line follows one shape: "Use this kit when you need to ...".

| Pack | Official name | Code name (proposed) | Job line (proposed) |
|---|---|---|---|
| `ai` | AI-native engineering enablement | Engineering Enabler | Use this kit when you need to lead AI-native engineering work with a team that ships software. |
| `aen` | Non-technical AI enablement | Team Champion | Use this kit when you need to help non-technical teams use AI well in their own work. |
| `atl` | Atlassian and Rovo | Atlassian Specialist | Use this kit when you need to set up and run Atlassian and Rovo well for a team. |
| `fdpm` | Forward Deployed Consultant | Field Consultant | Use this kit when you need to put an AI workflow into real use with the people who depend on it. |
| `safety` | AI Safety | Safety Assessor | Use this kit when you need to check an AI feature for safety before people rely on it. |

Check the proposed names against the part names in each pack (Adopt, Enable, Lead, Build, Specialise, Teamwork, Service, Strategy, Fluency, Field craft, Position). Team Champion was chosen for the non-technical card. It shares no stem with a part name.

## Open questions
- Which official name belongs to the `aen` pack? Its title says "AI Enablement", which is the name the README gives to the `ai` pack.

## Done when
- [ ] The outcome is visible on the first screen, and in the check that covers it.
- [ ] The checks in `README.md` pass, including the copy check on the job lines.
- [ ] Version history is updated only through the release steps.

## Status
Accepted 261024 by owner, PR #16

Note, added later: the owner approved the names and job lines in chat, and that day is not recorded. The date is the day of commit `87075ba`, which marked this file Accepted, and of the merge of pull request #16 that shipped it.

Decisions: code names replace official names everywhere in the UI; job line under each code name on the first screen; Team Champion for the non-technical card; Safety Assessor for safety. Official names remain in prose (pack taglines, tours, role text), not changed here.
