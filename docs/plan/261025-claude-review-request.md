# Plan: write down how a review is requested with @claude review

## Intent
none: builder process only. No coach-facing change.

## Files to change, in order
1. `docs/plan/261025-claude-review-request.md`: this file, committed before the first edit.
2. `CONTRIBUTING.md`: workflow step 5 says how to ask for a review: comment `@claude review` on the pull request, and Claude reviews the diff against `REVIEW.md`.
3. `REVIEW.md`: a section "How a review is requested" at the top. It says what the review covers (the blocking list, the check-first list and the nit cap), who acts on findings (the author), and that a review does not approve or block a merge: a person does, through branch protection.
4. `.github/pull_request_template.md`: one checkbox under Checks, "Review requested with `@claude review`, or none needed", with the reason when none is needed.
5. `docs/project/loop-learnings.md`: one loop entry for this change.

## Risk and the test that covers it
- Risk: the docs promise a review that the reviewer does not post. Covered: the text says Claude answers on the pull request, and the first request after this change is checked on the pull request. If it is not posted there, the text is corrected before this is accepted.
- Risk: a reader takes a review as approval. Covered by the sentence in REVIEW.md that a review does not approve or block a merge.
- Test: `npm run check` (its `check:loop` checks the new loop entry's paths and `check:config` checks REVIEW.md keeps its Blocking section); `npm run lint`; `node build.js dummy.html` prints `(5 packs checked)`; the built page is unchanged.

## Not in this change
Version bump, Version history entry, artifact publish, or visual baseline: none needed. The built page does not change.

## How we will know
- Leading measure (read during the change): the request is made on this pull request, and Claude's answer appears on it.
- Lagging measure (read after the change lands): over the next five pull requests, the share that were reviewed on request and had their findings answered on the pull request, which should be all of them.

## Status
Proposed. Change to Accepted when the change is merged.
