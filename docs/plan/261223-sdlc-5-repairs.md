# Plan: round 5, repair what the checks found, and show the path to a visitor

## Intent
`docs/intent/261222-ai-native-sdlc-example.md`

## Spec
Written here. The round before this one left 28 known defects, each one as a case that fails. So this round goes through the path that the others built: a failing case, the repair, the case turns, a fresh reader, and the owner.
1. Each repair is small and stays in its project. It makes its known case hold, and the case moves to "cases" with `from`.
2. A repair that needs a choice of the owner stays open, and the pull request names it.
3. The survival guide changes only where an official source, or another chapter with one, already says the right thing. The source is in the chapter. A trained person has still not read it, and the guide's notes keep saying so.
4. Each new or changed Spanish text gets its English, and the other way around.
5. `docs/sdlc/tour.md` and its Spanish twin show a visitor each stage of the path in one screen: what we do, the proof, and what we do not do.
6. A strict reader who knows the article reads all of it as an outsider. The record and the answers go into `docs/reviews/`.

- Content: plain English and the voice of each project. No new safety advice without a source.
- Security: no new permission, no new request to a server.
- UX: no new screen. A repair can add one short message.

Skills: plain-english
Prompt: the owner's message of 22 December, quoted in the intent

## Files to change, in order
1. `apps/*/cases.json`: they hold the failing cases already.
2. `apps/lo-justo/source/`, `apps/ai-native-sdlc/source/`, `apps/coreuta/site/`, `apps/noche-de-los-museos/`, `apps/augenloop-toolkit/source/`, `apps/roleplay-academy/site/`, `apps/job-funnel/site/`, `src/app/`: the repairs.
3. `apps/survival-kit/source/`: seven safety texts, each with its source.
4. `apps/languages/texts/`, `apps/projects.json`: the other language.
5. `docs/sdlc/tour.md`, `docs/sdlc/recorrido.md`, `README.md`: the way in for a visitor.
6. `docs/reviews/`, `docs/sdlc/`, `docs/project/loop-learnings.md`: the reviews, the score and the lesson.

## Risk and the test that covers it
- Risk: a repair breaks something next to it. Test: all cases of the project, the browser tests on GitHub, and a fresh reader of the diff.
- Risk: a safety text gets worse. Test: the cases ask for the right words, `check-library.js` compares the languages, and a fresh reader compares each text with its source.
- Risk: saved data of a person stops loading. Test: a case for each change to saved data that loads the old form first.
- Removed callers: none expected. Lint says if there is one.

## Not in this change
No publish of any page, no version of the kit and no visual baseline. Those follow the merge, with the owner's yes.

## How we will know
- Leading measure (read during the change): known defects that hold after their repair, of 28.
- Lagging measure (read after the change lands): the three numbers of `docs/sdlc/README.md` on 22 January 2027.

## Status
Proposed
