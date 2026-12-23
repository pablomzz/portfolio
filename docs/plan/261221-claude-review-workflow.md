# Plan: a workflow that answers `@claude review`

## Intent
none: builder process only. It does not change what a coach does.

## Spec
none for a coach. The change must meet these rules:
- It answers an `@claude review` comment on a pull request with a review against `REVIEW.md`, posted on the pull request.
- Only the owner and collaborators can start it, and only on their own pull requests. A stranger cannot spend runner minutes or plan usage if the repository becomes public.
- It reads the code but cannot push, edit files or merge. It uses the workflow's own token with read access to contents.
- The token lives in a repository secret, `CLAUDE_CODE_OAUTH_TOKEN`. It never goes into a file.
- It runs on `ubuntu-24.04`, like the browser jobs.

Skills: none
Prompt: add a workflow so that `@claude review` gets an answer on this repository.

## Files to change, in order
1. `.github/workflows/claude-review.yml`: the new workflow.
2. `CONTRIBUTING.md` and `REVIEW.md`: one sentence each on the workflow and its secret.
3. `docs/project/loop-learnings.md`: a loop entry for this process change.

## Risk and the test that covers it
- Risk: a comment workflow runs from `main` only, so this pull request cannot test it. Test: after the merge and the secret, the owner comments `@claude review` on a pull request. A review with the tally line must appear on it.
- Risk: a stranger triggers it on a public repository. Test: the job condition reads the comment author's association, and the action also checks write access.
- Removed callers: none.

## Not in this change
No version bump, Version history entry, artifact publish or visual baseline. The two actions are pinned to commits, as pull request #56 pinned the others.

## How we will know
- Leading measure (read during the change): the workflow file parses, and `npm run check` passes.
- Lagging measure (read after the change lands): the next `@claude review` comment gets a review on the pull request.

## Status
Proposed
