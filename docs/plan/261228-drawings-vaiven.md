# Plan: a drawing for each tool of Vaivén

## Intent
none: the owner asked for it on 28 December 2026. "I liked the images that were added to the library of the survival kit, wondering if images like that could be added to other projects". After 12 samples, the owner chose "All three": Dinner, Decided, then Vaivén, then AI-Native SDLC, each with its own pull request.

## Spec
- Each of the 12 tools has one drawing at the top of its first screen, with the people that the tool is about. The list of tools stays as it is, and so does each later step.
- The crisis line of Ocho minutos comes first. It shows with no scroll on a small phone, so the drawing is smaller there, or it goes.
- A low window, such as a phone on its side, has no drawing.
- A drawing holds no words. A screen reader passes over it.
- The motion ends by itself in five seconds, and there is none for a person who asks for less motion.

Skills: plain-english@d4ed663
Prompt: "All three", on the card that asked which full sets to draw first

## Files to change, in order
1. `apps/mas-cerca/cases.json`: the cases that fail first
2. `apps/mas-cerca/site/index.html`, `apps/mas-cerca/site/preguntas.html`
3. `apps/mas-cerca/CLAUDE.md`, `apps/mas-cerca/README.md`

## Risk and the test that covers it
- Risk: the drawing pushes the crisis line under the fold. A later step shows a drawing and pushes its question down.
- Test: `kit: each tool opens with its drawing, and a later step has none`, `kit: a drawing is hidden from a screen reader and has no words`. Neither passes before this change. `npm run test:quality -- mas-cerca` already asks for the crisis line on a phone of 360 by 590.
- Removed callers: none

## Not in this change
Merge and publish: the owner says when. The drawings of the other two projects.

## How we will know
- Leading measure (read during the change): each check of the pull request is green.
- Lagging measure (read after the change lands): none planned, because the page counts nothing about its use.

## Status
Proposed
