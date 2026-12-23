# Intent: remove the dead restore code

Author: Pablo Augusto Mazzeo (owner), in chat; written down by Claude in a builder session
Date: 261026

## Problem
The restore path in Settings was removed from the menu on 261026 with "Your files". The code behind it (the Replace your data and Restoring steps, and the restore functions) can no longer run. It is dead code that the page still carries.

## Outcome
The page has no restore code. Coaches see no change: Settings shows the same rows, and backup and the calendar file still work.

## Who and what it touches
- Users: none. No coach sees a difference.
- Cards and screens: Settings only, in the code. No text or layout changes.
- Data or packs: none.
- Build, scripts or release steps: none. The suites that open Settings still run.

## Constraints
No change to what a coach sees. No new text. Backup and the calendar file keep working. No release or publish without the owner.

## Open questions
- none

## Done when
- [ ] No restore names remain in src/ (restoreApply, restorePending, the Replace your data and Restoring steps).
- [ ] The suites that open Settings pass.
- [ ] The checks in README.md pass.
- [ ] Version history is updated only through the release steps.

## Status
Accepted 261026 by owner
The owner said in chat on 261026: "Yes, Remove the dead restore code." The request is the acceptance; the agent did not judge it. The owner confirms or corrects this text when merging the pull request.
