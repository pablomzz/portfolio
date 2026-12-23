# Plan: every pull request gets a review, requested with @claude review

## Intent
none: builder process only. No coach-facing change.

## Files to change, in order
1. `docs/plan/261025-review-every-pr.md`: this file, committed before the first edit.
2. `CONTRIBUTING.md`: step 6 says every pull request gets the request when it is opened, not only on request.
3. `REVIEW.md`: "How a review is requested" says the same.
4. `.github/pull_request_template.md`: the checkbox asks for the request on every pull request, and asks for a reason only when it is not made.
5. `docs/project/loop-learnings.md`: the open item of the previous review entry is closed.

## Risk and the test that covers it
- Risk: a pull request is opened and the request is skipped. Covered by the checkbox in the template, which must be ticked or explained before merge.
- Risk: the request is made by hand, so it is forgotten. Not automated in this change; the open item says so. A workflow that posts the request on open is a separate change for the owner to approve.
- Test: `npm run check` (`check:config` keeps REVIEW.md's Blocking section, `check:loop` checks the loop entry's paths), `npm run lint`, and `node build.js dummy.html` (5 packs checked). The built page is unchanged.

## Not in this change
Version bump, Version history entry, artifact publish, or visual baseline: none needed. The built page does not change.

## How we will know
- Leading measure (read during the change): the next pull request opened after this change has the request in its conversation before it is merged.
- Lagging measure (read after the change lands): over the next five pull requests, the share that had the request made and its findings answered on the pull request, which should be all of them.

## Status
Proposed. Change to Accepted when the change is merged.
