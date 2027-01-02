# Plan: the guardrails also hold in a cloud task

## Intent
none: it changes how a change is made, and it adds one reading to the Library of the kit. The owner picked its four points on 2 January 2027, from a comparison with the article "Rethinking Claude Code best practices" (Lydia Hallie, claude.dev, 16 December 2026).

## Spec
Written here, because it is four small parts.

1. A cloud task of a project in Claude does not run the hooks of `.claude/settings.json`, and it does not read the deny rules there. The article and the documentation of Claude Code both say so. Most of our work is done in such tasks. So git itself checks a push: `.githooks/pre-push` runs `tools/check-push.js`, in any session. The texts that say "a hook asks" now say where that is true.
2. Each pull request is read by a fresh reader before it opens. That needs no secret. The request with `@claude review` stays as an extra, for the day when the owner adds the secret.
3. `npm run check` passes in a fresh copy of the repository with no `npm ci`. What needs the lint packages says that it did not run, and the pull request runs it.
4. The Library of the kit gets the article, next to the older page on the same subject.

- Security: a push to this repository is public at once. The check of a push fails closed, also when Node.js is missing. It reads what the push sends: each version of each file, the messages, and the tags.
- Plain English and the other language: each new text that a visitor reads is in both.

Skills: plain-english@1a7189f, security@40db084
Prompt: "Do 1 to 4"

## Files to change, in order
1. `docs/plan/270102-guardrails-in-cloud-tasks.md`.
2. `evals/cases/git-push-secret-stops.json`, `evals/cases/git-push-clean-passes.json`, `tools/check-hook-gate.js`: the cases first.
3. `.githooks/pre-push`, `tools/check-push.js`: the check of a push in git, and a warning while it is off.
4. `tools/hook-guarded.js`, `ops/risk.json`, `.github/CODEOWNERS`: the new file is a guardrail too.
5. `tools/packages.js`, `apps/languages/words.js`, `tools/app-scope.js`, `tools/scope-map.js`, `tools/move-decls.js`: the packages of a container, when there is no `npm ci`.
6. `CLAUDE.md`, `CONTRIBUTING.md`, `REVIEW.md`, `README.md`, `.claude/agents/reviewer.md`, `.github/pull_request_template.md`, `docs/building.md`, `docs/project/README.md`, `docs/playbook/*.md`, `docs/specs/ai-native-sdlc.md`, `docs/sdlc/*.md`, `docs/project/local-run.md`, `evals/README.md`, `.claude/skills/release/SKILL.md`, `.github/workflows/config-evals.yml`, `apps/portfolio/about.json`, `apps/portfolio/mistakes.json`: what is true of the hooks, of the review and of the protection of `main`.
7. `docs/incidents/270102-hooks-off-in-cloud-tasks.md`, `docs/incidents/261024-reviews-without-an-answer.md`: the records.
8. `apps/kit/content/resources.json`: one Library item, in both languages.
9. `docs/project/loop-learnings.md`, `docs/reviews/270102-guardrails-in-cloud-tasks.md`: what we learned, and the review.

## Risk and the test that covers it
- Risk: the check of a push is off in a copy, and nobody knows. Test: `npm run check` warns until `git config core.hooksPath .githooks` has run.
- Risk: a push with a secret gets out, or a clean push is stopped. Test: the two eval cases make a real push to a repository beside the copy.
- Risk: a check is skipped where it should run. Test: on GitHub `CI` is set, and there a missing lint package is still a failure.
- Removed callers: none.

## Not in this change
A version of the kit and its Version history entry: none, because the Library item is a file of `apps/kit/content/`. The merge publishes the site, and the copy on claude.ai follows at the same yes of the owner.

## How we will know
- Leading measure (read during the change): `npm run check` passes in this cloud task with no `npm ci`. It failed 11 of 47 checks before, and 1 with the packages of the container named by hand.
- Lagging measure (read after the change lands): the next ten pull requests each say who read them, and the monthly reading of `REVIEW.md` has findings to rank.

## Status
Accepted 270102 by owner, PR #107
