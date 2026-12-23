# Intent: remove "Your files" from Settings

Author: Pablo Augusto Mazzeo (owner), in chat; written down by Claude in a builder session
Date: 261026

## Problem
The Settings menu (top right) has a "Your files" section with four buttons: save a backup of my data, restore from a backup, put my plan in my calendar, and save my notes as a text file. The owner says the section is not needed any more. It adds a choice that a coach working alone does not use, and it shows a restore path that the owner does not want to keep in Settings.

## Outcome
The Settings menu has no "Your files" section and no four buttons. The other Settings items stay as they are. The file actions that sit outside Settings (the "Save this week as a text file" button on Today, and the backup button in the offline note on Today) stay as they are.

## Who and what it touches
- Users: coaches who work alone, who open Settings from the top right menu.
- Cards and screens: the Settings menu only. No card, part, or week changes.
- Data or packs: none.
- Build, scripts or release steps: the browser suites that click the Settings file buttons (`tests/comeback-and-files-verify.js`, `tests/calendar-file-verify.js`, `tests/long-reads-verify.js`) must change with the code. The suites are gated; the owner approves each edit.

## Constraints
The change only removes. No new text is added. The Settings items that remain keep their wording. The file actions on Today keep working. No release or publish without the owner. The byte-for-byte rule does not hold for this change; the page changes on purpose.

## Open questions
- Restore from a backup goes with the section, so a backup file can no longer be loaded. Should the restore code be deleted in a later change, or kept? This change keeps it and leaves it unreachable.

## Done when
- [ ] The Settings menu has no "Your files" section, and the four buttons are gone.
- [ ] The Today file actions still work.
- [ ] The suites that cover Settings pass after they are updated for the removal.
- [ ] The checks in `README.md` pass.
- [ ] Version history is updated only through the release steps.

## Status
Accepted 261026 by owner
The owner asked for this in chat on 261026: "From the top right settings menu remove the 4 subpages under 'Your files'. Remove that section. Not needed anymore." The request is the acceptance; the agent did not judge it. The owner confirms or corrects this text when merging the pull request.
