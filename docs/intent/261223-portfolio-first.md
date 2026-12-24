# Intent: a stranger sees the ten projects first, and the kit has a folder of its own

Author: Pablo Mazzeo
Date: 261223

## Problem
The source of the Reinvention Kit stands at the root, beside the folders that all ten projects share. The front page is mostly the manual of the kit. A person who opens this repository sees one project first, and it takes a while to find the other nine.

## Outcome
The kit's source is in `apps/kit/src/`, beside the other nine projects. The front page shows all ten, each with a picture, one line and a place to open it. The kit's manual is in the kit's folder.

## Who and what it touches
- Users: a person who reads the repository, and a builder session that looks for a file. A coach who uses the kit sees no change.
- Cards and screens: none.
- Data or packs: none change. The packs move with the source.
- Build, scripts or release steps: the tools, the tests and the workflows read the new folder.

## Constraints
- The built page stays the same byte for byte, but for the list of document names that the ideas board reads.
- No guard gets weaker. A change to the kit's source still needs an intent and a plan, and still runs all suites.
- The browser suites stay in `tests/`, and the root `build.js` still makes the page.

## Open questions
- none

## Done when
- [ ] The outcome is visible in the page, or in the check that covers it.
- [ ] The checks in `README.md` pass.
- [ ] Version history is updated only through the release steps.

## Status
Accepted 261223 by owner

The owner read the plan of the move, which has both steps before the repository opens, and said on 23 December: "Do your best to mitigate all you can. And consider migrating current code but not history (to the newly created repo). Aim all public". That accepts the build. The owner merges each pull request.
