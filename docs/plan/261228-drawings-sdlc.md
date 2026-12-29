# Plan: a drawing for each stage of the AI-Native SDLC story

## Intent
none: the owner asked for it on 28 December 2026. "I liked the images that were added to the library of the survival kit, wondering if images like that could be added to other projects". After 12 samples, the owner chose "All three": Dinner, Decided, then Vaivén, then AI-Native SDLC, each with its own pull request.

## Spec
- Each of the six stages has one drawing, above its words, in the box that a press opens. The first screen does not change until a person presses a stage.
- A drawing shows what the words of that stage say, and adds no fact.
- A drawing holds no words but the numbers of the story, 7.5 and 7. A screen reader passes over it.
- The motion ends by itself in five seconds, and there is none for a person who asks for less motion.
- It takes the colours of the page, in light and in dark.

Skills: plain-english@d4ed663
Prompt: "All three", on the card that asked which full sets to draw first

## Files to change, in order
1. `apps/ai-native-sdlc/cases.json`: the case that fails first
2. `apps/ai-native-sdlc/source/story.html`
3. `apps/ai-native-sdlc/CLAUDE.md`, `apps/ai-native-sdlc/README.md`

## Risk and the test that covers it
- Risk: a drawing tells something that the story does not. A stage has the drawing of another one.
- Test: `each stage opens with its own drawing, hidden from a screen reader`, which does not pass before this change. A person looks at each drawing beside its words.
- Removed callers: none

## Not in this change
Merge and publish: the owner says when. The drawings of the other two projects.

## How we will know
- Leading measure (read during the change): each check of the pull request is green.
- Lagging measure (read after the change lands): none planned, because the page counts nothing about its use.

## Status
Proposed
