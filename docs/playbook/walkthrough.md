# Walkthrough: one change through every stage

This page follows one real change through the playbook's six stages: round 3 of the process refactor, which made this repo a worked example of the article. Each step names the artifact it committed and the commit, so a reader can open each one with `git show <commit>`. The stage guides explain each play in general; this page shows them in order, on one change.

## Stage 1: Plan — the intent

- **What happened:** the owner asked in chat for the repo to serve as a practical example of the article. The builder session wrote that request down as an intent, in the owner's terms.
- **Artifact:** `docs/intent/261025-playbook-example.md`, commit `dfb086a`. It names the problem, the outcome, the users, the constraints and two open questions.
- **Gate:** the owner's request is the acceptance, so the Status line reads `Accepted 261025 by owner`, with a note that quotes the request. `npm run check:intent` checks the format.

## Stage 2: Design — the spec

- **What happened:** the session read the accepted intent and the whole article, and wrote requirements and a design with three skills applied: `plain-english`, `security` and `release`.
- **Artifact:** `docs/spec/261025-playbook-example.md`, commit `b69a43d`, with the new `docs/spec/TEMPLATE.md`. The spec records each skill with the commit of its skill file, the prompt, and four flagged concerns with their resolutions.
- **Gate:** the spec stays `Proposed`. The owner has not read its text, and an agent does not accept its own artifact. The owner signs it off by merging the pull request. `npm run check:spec` checks that it links an accepted intent and that each skill version is real.

## Stage 3: Build — the plan, then parallel sessions

- **Plan:** `docs/plan/261025-sdlc-round-3.md`, commit `172c468`. It links the intent and the spec, lists the files in order (steps 2 to 8), and gives each risk its test. `npm run check:plan` confirms it came before any source change.
- **Parallel sessions:** steps 2 to 7 touch separate files, so six sessions ran at once, each in its own git worktree. They were merged one by one: `4d8aba3` (spec stage), `53a81e0` (`CLAUDE.md` and `REVIEW.md`), `707e943` (bands monitor), `252b8a2` (guide stages 4 to 6), `feb0e19` (publish gate and CI steps) and `00d250d` (guide index, stages 1 to 3 and its check).
- **Guardrails while building:** each session ran under the same hooks (`tools/hook-gate.js`, `tools/hook-secrets.js`, `tools/hook-protect-outputs.js`), and each decision went to the hook log.
- **Plan kept in step:** when a session added a file the plan did not list, `npm run check:plan-diff` warned, and the plan was updated in `fa89da3`.

## Stage 4: Test — the feedback loop and the evals

- **Failing test first:** the publish gate was a new gate, so its cases came first. Commit `761a3b8` added them and they failed (2 of 116 hook cases differ). Commit `8e0eb07` added the gate, and all 118 passed.
- **Configuration under test:** reshaping `CLAUDE.md` could have broken the checks that read it. Commit `d0396a0` changed `tools/check-config.js` and the config evals first, and they failed on the old files (evals 18/21). The reshape then brought them back to 100%.
- **Every session checked its own work** before it reported: `npm run lint`, `npm run check`, and `node build.js` with a `cmp` against the dummy build, which stayed identical.

## Stage 5: Deploy — review and the gates

- **Agent review:** the `reviewer` agent reads the whole branch against `REVIEW.md` and the plan before the pull request. Its findings are fixed from failing tests, and the review section below records them.
- **Human gate:** the owner reviews the pull request for intent and risk, and merges it. GitHub did not enforce this step, because `main` was not protected then.
- **No release:** this change does not alter the page, so nothing is published. The new publish gate would ask the owner before any publish to the live artifact.

## Stage 6: Maintain — the loop entry

- **Loop entry:** `docs/project/loop-learnings.md` records what this round learned, the checks it changed and what stays open. Each open item ends as an intent or as closed with a reason.
- **The loop keeps running:** the weekly bands run (`.github/workflows/bands.yml`) reads PR cycle time from git. A breach writes an intent draft, and that draft starts Stage 1 again.

## Review findings

The `reviewer` agent read the whole branch against `REVIEW.md`, the spec and the plan. It ended with `Findings: important=5 nit=10 (nits shown: 5)`. Nothing was on the Blocking list, and the page stayed byte for byte the same. Each code finding was fixed by a new session, with the failing test committed first:

| Finding | Failing test | Fix |
|---|---|---|
| The publish gate passed action and url variants, such as `Publish`, `update`, `http://` or the bare id | `02a3066` (15 of 141 hook cases differ) | `13229bc`: any action but read or list is a publish, and any url with the live id is live |
| A shell read of a .env file was not gated, and the deny rules covered the repo root only | `46efeb9` (13 of 175 cases differ) | `bdde49c`: deny .env files in any folder, and ask before a shell read |
| The playbook check read the disk, so an ignored file passed locally and would fail in CI | `821343b` (4 of 21 self-tests fail) | `38fd2eb`: paths come from `git ls-files`, and indented code is skipped |
| A repeated tier or a propose tier with no intent route passed silently, and the band fired on both sides | `f9989dd` (26 of 39 bands tests) | `c93f824`: both mistakes stop the run, and `side: high` is required |
| The API key could reach code a pull request controls, and the model evals could not fail on the model | the model-eval run with a stand-in model passed every case before | `726b4c3` and `6b8dc3b`: key-gated steps never run on a pull request, the version is pinned, and unjudged cases print SMOKE |

The fifth Important finding was this round's missing loop entry and handoff. The last point concerned the intent: an agent wrote "Accepted", so its Status note now says the owner's own request is the acceptance, and the owner confirms it at merge.

## What to copy from this example

1. Commit one artifact per stage, in order, before the next stage starts.
2. Give each gate a named approver, and let an agent stop at the gate.
3. Write the failing check before the change, for code and for configuration alike.
4. Split the build by files, run the parts in parallel, and merge them one by one.
5. End with a loop entry, so the next change starts from what this one learned.
