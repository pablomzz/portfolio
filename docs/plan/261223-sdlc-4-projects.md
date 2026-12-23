# Plan: round 4, each project has its own rules, cases and check

## Intent
`docs/intent/261222-ai-native-sdlc-example.md`

## Spec
Written here, because the change adds checks and notes, and no page changes. The ten projects have 6 to 8 of 18 points. Their weakest stages are Design, Build and Test: no project says what must always hold, no command checks one project alone, and no check compares a number with one that a person worked out.
1. `apps/<project>/CLAUDE.md` says what must always hold, in at most 40 lines. Each rule names the check that guards it. A rule with no check says so.
2. `apps/<project>/cases.json` holds cases with an expected result. A person or a source gives the result, and never the page. A mistake that really happened becomes a case, with `from`.
3. `node tools/project.js <project>` runs the checks of one project. CI runs all of them on each change, and the weekly scan runs them again.
4. `ops/projects.json` says how much harm each project can do, and which checks it has.
5. `ops/runbooks.md` says what to do for the failures that we already had.
6. A real defect that a case finds does not turn the run red. It goes into the same file under "known", with its day and who it hurts, and moves to the cases after the fix. The screens belong to another task at the moment, so this change edits none of them.

- Content: no safety advice is new. A case for the survival guide only checks a sentence that the guide or an official source already has.
- Security: `tools/cases.js` runs a page's own scripts in a node context, with a stand-in for the browser. That context is no jail, so it runs only pages of this repository.
- UX: none.

Skills: none
Prompt: the owner's message of 22 December, quoted in the intent

## Files to change, in order
1. `tools/cases.js`, `tools/project.js`, `ops/projects.json`: the runner.
2. `apps/*/cases.json`, `apps/*/CLAUDE.md`: new files only.
3. `package.json`, `.github/workflows/ci.yml`, `.github/workflows/scheduled-scan.yml`: where they run.
4. `ops/runbooks.md`, `docs/incidents/`: the known failures.
5. `docs/reviews/`, `docs/sdlc/`, `docs/project/loop-learnings.md`: the review, the score and the lesson.

## Risk and the test that covers it
- Risk: a case repeats what the page does, so it can never fail. Test: each number is worked out before the page runs, and a break of the rule in a copy of the page must turn the case red.
- Risk: the stand-in for a browser hides an error. Test: the browser tests still run on every pull request.
- Risk: more red runs that nobody reads. Test: the weekly scan already puts a red run on the owner's list.
- Removed callers: none.

## Not in this change
No screen, text or number of a project changes. No version, publish or visual baseline.

## How we will know
- Leading measure (read during the change): rules that a deliberate break turns red, of all rules that name a check.
- Lagging measure (read after the change lands): defects of a project that a person finds before a check does, on 22 January 2027.

## Status
Proposed
