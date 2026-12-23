# Intent: the Ideas board as swim lanes

Author: Pablo
Date: 261026

## Problem
The Ideas board (Settings > Ideas board, owner only) now shows the ideas in stage columns: Idea, Plan, Design, Build, Test, Deploy and Maintain. Each stage is a tall column. With seven columns, the owner scrolls sideways to see the pipeline, and a card in an early stage sits far from the stages it may reach. The owner wants to read the pipeline from top to bottom: each stage is one horizontal lane.

## Outcome
- Each stage is a swim lane: one full-width row with its stage name, its one-line description and its playbook link.
- The lanes run top to bottom in pipeline order. Idea is the top lane. Maintain is the bottom lane.
- Inside a lane, the cards run left to right. The most recent idea is on the left.
- Parked and Dropped stay below the lanes, as collapsed lists, as they are now.
- Each card keeps what it shows now: its artifacts, its move select, its edit form and its drop and restore actions.

## Who and what it touches
- Users: the owner only. No coach sees the board.
- Cards and screens: Settings > Ideas board, `src/app/20g-backlog.js` (the board render) and the `.bk-*` rules in `src/style1.css`.
- Data or packs: none. The database rows and their fields do not change.
- Build, scripts or release steps: the board suite `tests/backlog-board-verify.js` checks the column layout and needs an owner approval for each edit. A release is needed before the live page shows the change.

## Constraints
- Owner only. The rule that hides the board from everyone else stays as it is.
- The stored `col` and `order` values do not change, so no migration is needed.
- The page source stays compact and is not reformatted. Only the bytes of the board change.
- Plain English in every label, with no contractions, as in CONTRIBUTING.md.
- The board keeps working by touch and by keyboard. Moving a card stays a select.
- The Event sources board keeps its own layout and colours.

## Open questions
- "Recent ideas left" is read as: within a lane, the newest card (the highest `order`) is on the left. Is that the reading the owner wants?
- On a phone, a lane is a row that scrolls sideways. Is that acceptable, or should cards wrap onto more rows?

## Done when
- [ ] On the owner's Settings board, the seven stages are full-width lanes, Idea at the top and Maintain at the bottom, in light and dark themes.
- [ ] Inside each lane, the newest card is on the left.
- [ ] Parked and Dropped sit below the lanes as collapsed lists.
- [ ] The board suite passes with the lanes, and the checks in `README.md` pass.
- [ ] Version history is updated only through the release steps.

## Status
Accepted 261026 by owner
