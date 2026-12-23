# Handoff: builder session, 25 October 2026, after SDLC rounds 1 to 3

Read this first. It follows `handoff-2026-10-25-round-2.md`. Read `CLAUDE.md`, `README.md` and `CONTRIBUTING.md` before any work.

## Where the build stands
- **Live:** version 231 (261025.231) at https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto. No release since v231. The page source did not change in rounds 1 to 3.
- **`main`:** pull requests #27, #28 and #29 are merged. The dummy build prints `(5 packs checked)` and its generator tag is `261025.231`, the same as the live page.
- **Records:** the three round plans and the round-3 spec say Accepted, with their pull requests (`docs/plan/261025-handoff-close.md`).

## What the three rounds built
- **Round 1 (#27):** hooks as scripts with a decision log, a secret scan, four subagents, a weekly scan, `CODEOWNERS`, and `npm run measures`.
- **Round 2 (#28):** hooks fail closed; the release gate covers every form; `release.sh --dry-run`; the intent format and `check:intent`; 19 guardrail evals; release and security skills; an incident template.
- **Round 3 (#29):** the repo as a worked example of "The AI-native SDLC playbook". Start at `docs/playbook/README.md`, then `docs/playbook/walkthrough.md`. It added the spec stage (`docs/spec/`), `CLAUDE.md` and `REVIEW.md` in the article's shapes, the bands monitor (`ops/bands.yaml`), the publish gate, and key-gated model steps that stay off.

## Numbers at the close (`npm run measures -- --since 2026-10-25`)
- 13 pull requests merged today; median 35 minutes from plan to merged pull request.
- 1 of 2 intents accepted; 1 spec; 1 plan that links an intent.
- `CLAUDE.md` is 57 lines; 14 loop entries today.
- `npm run check`: hook check 187 cases, evals 25/25, bands tests 41/41, playbook 17 plays.

## Open items, in order
Owner steps (GitHub settings and decisions; the builder cannot do them):
1. Turn on branch protection for `main`: code owner review, and `Config evals / config-evals` as a required check.
2. Create the `intent` label, so the issue form and the scheduled runs can file intents.
3. Decide on `ANTHROPIC_API_KEY`. It turns on build triage and model evals, which never run on a pull request.
4. Approve or decline two edits under `tests/`: `tests/run.sh` should exit 1 when a suite fails, and `tests/unit/data-check.js` should join packs with `tools/assemble.js`.
5. Tune `REVIEW.md` and update `Last tuned:` by 29 November 2026, or `npm run check` fails.

Builder steps:
6. Write the Builder line in the claude.ai Project (practice 24). It must be pasted from the Project itself.
7. Read the first GitHub runs of `bands.yml`, `config-evals.yml` and `scheduled-scan.yml` (with its rollback rehearsal) after they fire, and record what they found in a loop entry.
8. Before a model eval case declares a `model` expectation, check the real CLI: do PreToolUse hooks run before the permission check in `claude -p`, and is a tool that is not allowed denied rather than held? (`evals/README.md`.)
9. Run the next coach-facing change through the full chain: an accepted intent, a spec, a plan, then the change. It is the lagging measure of round 3.
10. Old plan files from before round 3 still say Proposed after their merges. Leave them, or correct them in one records change.

## How to resume
1. Start from a fresh branch from `main`. Never add to a branch whose pull request is merged.
2. Before any edit: `npm ci`, then `node build.js dummy.html` (it must print `(5 packs checked)`), and compare the generator tag with the live page, read by its url.
3. Plan before code: intent and spec for a coach-facing change, then the plan, each committed before the next.
4. Verify with `npm run lint`, `npm run check` and `node build.js dummy.html`, and paste the output.
