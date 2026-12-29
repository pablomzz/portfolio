# Plan: quick fixes in six small projects

## Intent
none: each one is a small repair of a fault that a review of the portfolio found on 29 December 2026.

## Spec
- Clarita la Cuenta: a sum that is marked as sent is not asked for again, in the message or on the card of a person. The message has what is left to send first, and then what was sent. Money that was sent never goes away without a word. A payment that no longer fits a debt keeps its warning.
- Dinner, Decided and Vaivén: Next and then Back keep the clock that runs. The other steps show it in one line. One clock runs at a time, so a new one takes its place. Vaivén asks nothing new.
- Vaivén: the bell moves to the next step only when the group is still on the step of the clock. If not, it rings and the group stays where it is. A quiet button in the line stops the clock, for a group that ended before time.
- Tanteo: a number that is not on the scale stops the way to the answer, and the box asks for it again. An empty box is still fine. The votes at the end follow the same rule, because they use the same box.
- AugenLoop on a phone: the storyboard stays inside the screen, each stage has its name under its drawing, and no word breaks inside a table of the Budget Case.
- Córdoba Cultural: the English page says "Next outing: today". The check of missing translations reads a word in small letters that stands as a value beside other words. It does so only in projects written in Spanish. There it finds this word and nothing else. In projects written in English it also finds words of prompts and files, so it stays out.

Skills: none
Prompt: "do quick fixes and under the hood", after the review of the whole portfolio.

## Files to change, in order
1. `apps/lo-justo/cases.json`, `apps/cena-resuelta/cases.json`, `apps/mas-cerca/cases.json`, `apps/ai-native-sdlc/cases.json`, `apps/languages/self-test.js` and `apps/quality-smoke.js`: the cases, which fail first
2. `apps/lo-justo/source/index.html`
3. `apps/cena-resuelta/source/index.html`, `apps/cena-resuelta/README.md`
4. `apps/mas-cerca/site/index.html`
5. `apps/ai-native-sdlc/source/game.html`
6. `apps/augenloop-toolkit/source/shared.css`, `apps/augenloop-toolkit/source/tools/kata-copilot.html`, `apps/augenloop-toolkit/source/tools/budget-case.html`
7. `apps/languages/words.js`, `apps/languages/build.js`, `apps/languages/README.md`
8. `apps/languages/texts/*.json`: the new texts in the other language
9. `apps/lo-justo/CLAUDE.md`, `apps/cena-resuelta/CLAUDE.md`, `apps/mas-cerca/CLAUDE.md`, `apps/ai-native-sdlc/CLAUDE.md`: the case that guards each new rule
10. `docs/project/loop-learnings.md`: what the check of translations could not see

## Risk and the test that covers it
- Risk: a payment that no longer fits a debt goes away, or counts twice. Test: `node tools/project.js lo-justo`, with a debt that went up, went down and turned round.
- Risk: two clocks run, or a bell moves a group that is on another step. Test: `node tools/project.js mas-cerca` and `node tools/project.js cena-resuelta`.
- Risk: the names of the stages do not fit a phone of 320 pixels in Spanish. Test: `npm run test:quality -- augenloop-toolkit`, which needs a browser.
- Risk: the check of translations finds words that nobody reads. Test: `npm run check:languages`, for all the projects.
- Removed callers: none.

## Not in this change
No publish. The four minutes of the 36 questions stay as they are: they wait when a pair leaves the screen, and the button goes on from the same second. The timer of Dinner, Decided still makes no sound.

## How we will know
- Leading measure (read during the change): the new cases fail before the change and pass after it.
- Lagging measure (read after the change lands): the next review of the screens finds none of these six faults.

## Status
Proposed
