# Intent: the Ideas board shows each idea's history

Author: Pablo
Date: 261027

## Problem
The Ideas board now shows every idea in seven stage lanes. With many ideas, the board is long and hard to read. The owner cannot follow one idea from its first note to its finish. The Parked and Dropped lists at the bottom add more to scan.

## Outcome
- The board shows only the latest four ideas, by their date. Each idea is one column.
- The seven stages are the lanes, from Idea at the top to Maintain at the bottom. Each cell in a column is one stage of that idea.
- Each cell holds a short narrative for that stage and the artifact link for it (intent, spec, plan, incident or pull request), when the idea has reached it. A stage the idea has not reached shows as not reached.
- Reading down a column gives the history of one idea, from its origin to its completion.
- The Parked and Dropped lists at the bottom are removed from the board.

## Who and what it touches
- Users: the owner only. The board stays hidden from everyone else.
- Cards and screens: Settings > Ideas board, `src/app/20g-backlog.js` and the `.bk-*` rules in `src/style1.css`.
- Data or packs: the database collection `backlog`. The narrative for each stage is a new text field per stage. The stored stage and artifact fields are read as they are now.
- Build, scripts or release steps: the two board suites select the lanes. A release is needed before the live page shows the change.

## Constraints
- Owner only. The rule that hides the board from others stays as it is.
- Nothing is deleted. Parked and Dropped ideas stay in the database. They are not shown on the board.
- The page source stays compact and is not reformatted.
- Plain English in every label and every narrative prompt, with no contractions.
- The board keeps working by touch and by keyboard. Moving an idea stays a select.

## Open questions
- Which ideas are the latest four: the four newest by when they were added, or the four with the newest activity? This intent reads "latest" as the newest by when they were added.
- Where does the owner see a Parked or Dropped idea after the lists go? This intent assumes a separate place, such as a count or the database itself, and does not decide it.
- Is a narrative per stage written by hand, or filled from the artifact's own text? This intent assumes it is written by hand.

## Done when
- [ ] On the owner's Settings board, the board shows the four latest ideas as columns, and the seven stages as rows, in light and dark themes.
- [ ] Each cell shows the stage's narrative and its artifact link, or "not reached".
- [ ] The Parked and Dropped lists are gone from the board.
- [ ] The board suites pass, and the checks in `README.md` pass.
- [ ] Version history is updated only through the release steps.

## Status
Accepted 261027 by owner
