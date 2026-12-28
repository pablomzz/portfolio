# Intent: visitors can rate and comment, on a site of our own

Author: Pablo Augusto Mazzeo
Date: 261228

## Problem
A visitor of Vaivén has no way to say if a tool helped. The page on claude.ai cannot save anything from a visitor from outside, and it cannot talk to another service.

## Outcome
A visitor gives stars to a tool with one tap, with no account, and can add a comment. The owner approves each comment before it shows. The same box can serve every project.

## Who and what it touches
- Users: visitors of Vaivén, and the owner, who approves the comments
- Cards and screens: the twelve tools of Vaivén, on the new site only
- Data or packs: one table in a Supabase project of the owner
- Build, scripts or release steps: a build for GitHub Pages, and a workflow that a person starts

## Constraints
The kit stays as easy as it is: nothing new on the first screen before a tool ends. Little is saved about a person, and they can delete it. A project that needs claude.ai stays there.

## Open questions
- Does the site need a bot check?

## Done when
- [ ] A visitor rates a tool on the site, and the owner approves a comment.
- [ ] `npm run check:reviews` and `npm run test:site` are green, and so is the same test on the real database.

## Status
Proposed
