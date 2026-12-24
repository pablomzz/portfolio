# Plan: a weaker glow behind the texts in the dark

## Intent
none: a small fix. The owner sent a picture of the live Roleplay Academy on a phone, in the dark. A golden light covered the right side of the title and of its sentence. The owner said "Go ahead" to the repair and to the publish on 24 December 2026.

## Spec
The golden light in the sky stays, because it is part of the look (`apps/portfolio/STUDIO.md`, rule 1). In the dark it is weaker, so that each text on it has a contrast of 4.5 to 1, or 3 to 1 for a large text. The light look does not change.

Skills: none
Prompt: "Go ahead, and also report yes", after the offer to repair the glow and publish it

## Files to change, in order
1. `apps/quality-smoke.js`: a case that reads the pixels behind each text, in the dark. It is red first.
2. `apps/portfolio/studio/light.css`: the shared light.
3. `apps/portfolio/studio/projects/job-funnel.js`: its first screen has a light of its own.
4. `apps/portfolio/STUDIO.md`, `docs/plan/261224-thirty-perspectives.md`, `docs/project/loop-learnings.md`: the records, with the check of the live page.

## Risk and the test that covers it
- Risk: the look loses its light, or the light look changes. Test: pictures before and after, in light and in dark, compared by their pixels.
- Risk: another project has the same problem. Test: the new case opens the ten projects, on a phone and on a computer.
- Removed callers: none

## Not in this change
Version bump, Version history entry and visual baseline: none. The projects' own pages do not have the studio look, so they do not change. The portfolio page is published again.

## How we will know
- Leading measure (read during the change): the new case is red before the repair and green after it.
- Lagging measure (read after the change lands): the same screen on the owner's phone, with a title that can be read from side to side.

## Status
Accepted 261224 by owner
