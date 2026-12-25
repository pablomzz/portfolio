# Plan: improvements from a test with one hundred new perspectives

## Intent
`docs/intent/261225-hundred-new-perspectives.md`

## Spec
Written here, because each change is small:
1. A shared address opens its project with capital letters, a last slash, or something after it.
2. Clarita la Cuenta reads one number only. The same mark must separate each group of three digits, and the cents need the other mark.
3. A person who joins after an expense gets a line that says so, with one button that adds the person to every expense. The button can be undone.
4. Vaivén says that any question can wait, and that the four minutes of looking come from another experiment of Aron.
5. Tanteo has no scene about guessing the age of a person, and no unclear wedding scene.
6. AugenLoop: no English tab in Spanish, one name for each stage, thousands with a point in Spanish, and the present names of the DORA metrics.
7. Coreuta says when to stop and when to see a doctor.
8. The guide: use a defibrillator when there is one, and what to do for a person who talks about suicide.
9. The Job Funnel shows a title without HTML codes, and a search finds it. A place never says "Remote (remote)". The Compass gives no number to a skill that it does not know.
10. The museums: the two buttons of the map have Spanish names, and no walk names its public in the masculine.

- UX: WCAG 2.2, levels A and AA.

Skills: plain-english@1a7189f
Prompt: the message of the owner on 25 December, named in the intent

## Files to change, in order
1. `apps/portfolio/smoke.js`, `apps/quality-smoke.js` (one test waits for the details of the roles), `apps/lo-justo/cases.json`, `apps/mas-cerca/cases.json`, `apps/ai-native-sdlc/cases.json`, `apps/augenloop-toolkit/cases.json`, `apps/coreuta/cases.json`, `apps/survival-kit/cases.json`, `apps/job-funnel/cases.json`, `apps/noche-de-los-museos/cases.json`: the tests, red first.
2. `apps/portfolio/page.html`, `apps/lo-justo/source/index.html`, `apps/mas-cerca/site/index.html`, `apps/ai-native-sdlc/source/game.html`.
3. `apps/augenloop-toolkit/source/tools/first-90-days.html`, `apps/augenloop-toolkit/source/tools/devex-radar.html`, `apps/augenloop-toolkit/source/tools/kata-board.html`, `apps/augenloop-toolkit/source/tools/kata-copilot.html`, `apps/coreuta/site/index.html`, `apps/noche-de-los-museos/site/index.html`.
4. `apps/survival-kit/source/emergency.js`, `apps/survival-kit/source/library/15-defensa-y-cuidado-mutuo.html`.
5. `apps/job-funnel/site/index.html`, `apps/job-funnel/site/compass.js`.
6. `apps/languages/texts/`: the other language of each one.
7. `apps/lo-justo/CLAUDE.md`, `apps/survival-kit/CLAUDE.md`, `apps/job-funnel/CLAUDE.md`, `docs/`: the records.
8. `apps/survival-kit/source/page.html`: the source of the new step. `apps/survival-kit/source/library/12-clima-y-orientacion.html`, `apps/survival-kit/source/library/20-lo-humano.html`: the same help in two more chapters.

## Risk and the test that covers it
- Risk: a new safety step is wrong. It says what the Ministry of Health says and no more, 107 stays first, and a case holds the order. No person with medical training has read it.
- Risk: a price that was right is refused. The cases read the usual forms: "12.500", "12,500", "1.234.567,50", "12 500" and "$ 12.500".
- Risk: the profile of a company is not found, because its name changed on the screen. The lookup keeps the name of the file.
- Removed callers: none

## Not in this change
Version bump, Version history entry and visual baseline: none. The publish of the portfolio waits for the owner.

## How we will know
- Leading measure (read during the change): the new checks are red before the repairs and hold after them.
- Lagging measure (read after the change lands): the live page has the files of this branch, by their sha256.

## Status
Accepted 261225 by owner
