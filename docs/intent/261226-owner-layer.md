# Intent: one job board, with a part that only its owner sees

Author: Pablo Mazzeo
Date: 261226

## Problem
The public job files hold what everyone may see. The owner uses the same board for a job search of their own, and wants to see more on it: the roles and the ratings that the public files leave out. A second page for one person would need its own updates, and the two would soon differ.

## Outcome
There is one page with one address. A visitor sees the public board. The owner, signed in, sees the same board with more roles and with ratings. Each of those says "Only you see this". One button shows the board as a visitor sees it.

## Who and what it touches
- Users: the owner of the page. For a visitor nothing changes.
- Cards and screens: the board of the Job Funnel and the panel of a role.
- Data or packs: a few documents in the page's own storage. The public job files stay as they are.
- Build, scripts or release steps: one more rule in the declaration of the page, and one script that makes the documents.

## Constraints
- The storage refuses the documents to everyone but the owner. To hide them on the screen is not enough.
- None of that data is in a published file, in this repository, in a test or in a log.
- A person who does not own the page waits for nothing more, and no request is made for them.
- What the clean-up took out about private people stays out of the owner's part too.
- A role leaves the owner's part when it is older than 120 days, as on the public board.
- Both languages, in plain words.

## Open questions
- None in this change.

## Done when
- [ ] The checks fail before the change and hold after it.
- [ ] A reader with a fresh context looked for a way to read the owner's part as another person.
- [ ] After the rule is live and before the data goes in, a read as each lower role finds nothing.

## Status
Proposed

The owner asked for this on 26 December 2026. That is no acceptance of the texts, of a merge or of a publish.
