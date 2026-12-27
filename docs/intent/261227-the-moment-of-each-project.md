# Intent: a visitor reads the need that each project is for

Author: Pablo Mazzeo
Date: 261227

## Problem
"How it was built" says why Pablo made each project. It does not say when another person would need it, what that person may use instead, and what could hold them back. A hiring manager for AI adoption roles looks for those three things, because a tool that nobody takes up helps nobody.

## Outcome
On each "How it was built" page, a visitor reads one short block: the need, what people may use instead, and what could hold them back, with the answer of the design. The page does not get much longer, because "Why it exists" loses what the block says.

## Who and what it touches
- Users: recruiters, hiring managers, and people who learn from the repository.
- Cards and screens: the ten views "How it was built" of the portfolio. The ten projects do not change.
- Data or packs: `apps/portfolio/stories/<id>.json` gets one more part, `need`.
- Build, scripts or release steps: `apps/portfolio/build.js` stops when a story has no need.

## Constraints
- The method is Jobs to be Done. The page does not name it, because few visitors know the words.
- No interview stands behind these texts. The block says that it is the need that Pablo designs for, in the words of the page, and never that people said it.
- What the design does comes from the records, as in the rest of the story.
- No dates. Both languages. English is plain, and Spanish has "vos" and names no gender.

## Open questions
- None in this change. Conversations with real people can correct a text later.

## Done when
- [x] The build stops when a part of the need is missing.
- [x] A browser test finds the block on each of the ten pages, on a phone and on a computer, in both languages.
- [x] Claude compared each answer of the design with its record, in the session that wrote it.
- [ ] The owner has read the ten texts on the page.

## Status
Accepted 261227 by owner

The owner saw a draft of the ten blocks and chose "Yes, all ten projects" on 27 December 2026. That accepts the work on a branch and a pull request. It does not accept a merge or a publish.
