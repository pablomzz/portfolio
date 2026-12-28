# Plan: seven more tools in Vaivén

## Intent
none: one project of the portfolio changes, and the owner asked for it in one message. The first part is `docs/plan/261227-vaiven-kit.md`.

## Spec
Written here, because the change is one project:
1. The first screen keeps its five tools. One button, "Más herramientas", shows seven more: Una mano, Buen día, Repreguntar, Mesa larga, Silencio y sobremesa, Juntar mesas and Los martes. A tool that somebody left halfway comes to the first screen.
2. A tool starts in one or two taps, and asks for no name.
3. "Elegí por mí" has an answer for five or more people.
4. A tool stays out when it needs shared saving between people, an account, or advice that a trained person should check. The README names each one, with the reason.
5. Tanteo is a link, because it is a project of this portfolio already.
6. A reviewer with a fresh context reads the new screens against the same standards as before. What it finds is fixed here, or the README says why not.

- Content: plain English. Spanish has "vos" and names no gender. Studies and methods are told in our own words, with their authors.
- Privacy: nothing leaves the browser, until a person sends it.
- UX: WCAG 2.2, levels A and AA, and `apps/portfolio/STUDIO.md`.

Skills: none
Prompt: "if you have more tools please add them" and "Please run it thru a ux ui lens with standards" (the owner, 27 December)

## Files to change, in order
1. `apps/mas-cerca/cases.json`, `apps/quality-smoke.js`: the cases and the browser story of the new tools.
2. `apps/mas-cerca/site/index.html`: the list and the tools.
3. `apps/languages/texts/mas-cerca.en.json`, `apps/portfolio/studio/projects/mas-cerca.js`: the English and the drawings.
4. `apps/projects.json`, `apps/portfolio/pictures/`: the card and the picture.
5. `apps/mas-cerca/README.md`, `apps/mas-cerca/CLAUDE.md`, `docs/sdlc/breaks.md`: the records.

## Risk and the test that covers it
- Risk: a group waits for a bell that does not sound. Cases: the clock of each step, and one clock at a time. A phone can still stay silent, and the page says so.
- Risk: twelve tools are too many. The first screen still has five, and a case counts them.
- Risk: a person tells something that another one repeats. Juntar mesas says so before they start to talk.
- Removed callers: none

## Not in this change
Version bump, Version history entry and visual baseline: none. The publish of the portfolio follows the merge.

## How we will know
- Leading measure (read during the change): each new tool starts in one or two taps in both languages, in the cases and in Chromium.
- Lagging measure (read after the change lands): one group of five or more people tries a tool, and says what they skipped.

## Status
Proposed
