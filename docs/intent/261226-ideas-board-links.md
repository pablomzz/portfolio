# Intent: the ideas board links only to pages that open

Author: Pablo Mazzeo
Date: 261226

## Problem
The ideas board of the kit turns the pull request number of an idea into a link. The link goes to an address that only the owner can open. The numbers also start again in this repository, so the same number can mean two different pull requests. The code is public, and a link in it that answers "not found" helps nobody.

## Outcome
The board shows the number as text. Each link that stays opens for everyone.

## Who and what it touches
- Users: the owner, who is the only one who sees the ideas board.
- Cards and screens: the Deploy row of the ideas board, in Settings.
- Data or packs: none. The saved numbers stay as they are.
- Build, scripts or release steps: none.

## Constraints
- A number that is saved on a card stays on the card.
- The links to the intent, spec, plan and incident files stay.

## Open questions
- none

## Done when
- [ ] No text of the kit's source links to a repository of the owner other than this one.
- [ ] A card with a number shows "PR #" and the number, without a link.
- [ ] The checks in `README.md` pass.

## Status
Accepted 261226 by owner

The owner read what the change does and said yes to it and to its merge, in a chat on 26 December 2026. That does not accept a publish.
