# Intent: request the review automatically when a pull request opens

Author: Claude, in a builder session (the author of commit `1f0bd6f`)
Date: 261025

Note: this change is builder process only. The template is for coach-facing changes, so this file is written to keep the same record. It is a proposal. The workflow beside it, `261025-review-on-open.workflow.yml`, is not live until the owner accepts this intent.

## Problem
Every pull request should get `@claude review`. Today the author must remember to type it. A missed request means a pull request is merged with no review, and nothing in the repo would show that.

## Outcome
When a pull request is opened, the request is posted on it automatically. The author does not need to remember, and the pull request template checkbox becomes a confirmation rather than a reminder.

## Who and what it touches
- Users: the owner and the builder, who open and review pull requests. No coach sees a change.
- Cards and screens: none.
- Data or packs: none.
- Build, scripts or release steps: a new workflow file `.github/workflows/review-on-open.yml`, and one line in `CONTRIBUTING.md` step 6 and `REVIEW.md` saying the request is posted automatically.

## Constraints
- A comment made with `GITHUB_TOKEN` does not start other workflows, so the request may need another token.
- Only the owner creates a new token or secret. It is never written into a file.

## Open questions
- Does a comment posted by a workflow with `GITHUB_TOKEN` start the Claude review? A comment made with `GITHUB_TOKEN` does not trigger other workflows, and whether it triggers the Claude app is not verified. The first test must check this on a real pull request.
- If it does not trigger, the fallback is a token from a GitHub App or a personal token stored as a secret. That needs the owner to create it, and it is a decision for the owner.
- Should the request also run when a pull request is reopened? Proposed: no, only on open.

## Done when
- [ ] A new pull request gets the `@claude review` comment without anyone typing it, and Claude answers on it.
- [ ] If the workflow comment does not start the review, the fallback in the open questions is decided.
- [ ] The docs say the request is automatic, and the checkbox is kept as a check.

## Status
Proposed

The owner has not approved it yet.
