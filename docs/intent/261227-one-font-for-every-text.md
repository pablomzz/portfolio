# Intent: every text of the portfolio is in one font

Author: Pablo Mazzeo
Date: 261227

## Problem
The ten projects set their texts in seven fonts, and one more uses the font of the device. A person who goes from one project to the next has to get used to new letters each time. Many short sentences are also in a slanted serif face, at a small size.

## Outcome
Each text that a person reads is in Inter, on the front page and in all ten projects, in both languages. The title of a screen and the name of a thing keep the face of their project, so the projects still look different.

## Who and what it touches
- Users: every visitor.
- Cards and screens: every page of the built portfolio. The source of a project does not change.
- Data or packs: none.
- Build, scripts or release steps: `apps/portfolio/build.js` and `apps/portfolio/pictures.js`.

## Constraints
- Numbers in columns, codes and typed text keep the face where all letters are equally wide.
- The CV that the Job Funnel makes keeps its own fonts, in the preview and in the file.
- A page still shows its texts when the font does not arrive.

## Open questions
- None.

## Done when
- [x] A check finds no other text font in the built pages, and it fails when one comes back.
- [x] A browser test finds Inter behind the texts of each project, in both languages.
- [x] The dense screens show no cut text that they did not have before, on a phone and on a computer.
- [ ] The owner has seen the screens before and after.

## Status
Accepted 261227 by owner

The owner compared fonts on a private page and chose Inter for everyone on 27 December 2026. That accepts the work on a branch and a pull request. It does not accept a merge or a publish.
