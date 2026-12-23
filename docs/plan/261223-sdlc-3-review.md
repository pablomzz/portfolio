# Plan: round 3, a review that catches our own past mistakes

## Intent
`docs/intent/261222-ai-native-sdlc-example.md`

## Spec
Written here, because the change adds checks and rules, and no page changes:
1. Seven merged pull requests hold 17 mistakes that we found later. A reader with no memory of them reads each one again. The record says what the reader caught.
2. The misses change `REVIEW.md` as general rules, and never as the answer to one case. The missed cases run again after the change.
3. The readers also found gaps that are still open. A failing case comes first, and then the fix.
4. Each change gets a risk level from its paths: exploration, routine or critical. The level says what the change needs before a merge.
5. A release starts only when each check of its commit has finished and is green.
6. The documents say that branch protection guards `main`. It does not, on this plan of GitHub, so they say what does.

- Content: none.
- Security: the gate and the secret scan get stricter. No permission gets wider.
- UX: none.

Skills: none
Prompt: the owner's message of 22 December, quoted in the intent

## Files to change, in order
1. `tools/check-hook-gate.js`, `evals/cases/`: the cases that fail today.
2. `tools/hook-writes.js`, `tools/hook-gate.js`, `tools/check-secrets.js`: the fixes.
3. `evals/reviews/`, `REVIEW.md`: the record of the readers, and the rules that it changed.
4. `ops/risk.json`, `tools/risk.js`, `.github/workflows/ci.yml`, `.github/pull_request_template.md`: the risk levels.
5. `tools/release-ready.js`, `release.sh`, `README.md`: the check before a release.
6. `docs/project/README.md`, `docs/playbook/`, `CODEOWNERS`: the claims about branch protection.
7. `docs/reviews/`, `docs/sdlc/`, `docs/project/loop-learnings.md`: the reviews, the score and the lesson.

## Risk and the test that covers it
- Risk: the gate asks too often, and the owner stops reading it. Test: the commands in our own documents and workflows stay silent.
- Risk: a stricter secret scan blocks normal text. Test: the scan of the whole repository stays clean, and new cases must pass.
- Risk: a rule in `REVIEW.md` only fits our seven cases. Test: healthy pull requests are read too, and the record counts their comments.
- Risk: the risk level is wrong. Test: a replay on the merged pull requests, against the ones that needed a repair.
- Removed callers: none.

## Not in this change
No suite in `tests/` changes. The screens and texts of the ten projects do not change.

## How we will know
- Leading measure (read during the change): the known mistakes that a reader catches, of 17, before and after.
- Lagging measure (read after the change lands): pull requests that needed a later repair, 11% today, on 22 January 2027.

## Status
Proposed
