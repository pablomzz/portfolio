# Plan: AI-native SDLC round 3: the repo as a worked example of the playbook

## Intent
`docs/intent/261025-playbook-example.md` (Accepted 261025 by owner).

## Spec
`docs/spec/261025-playbook-example.md` (Proposed; the owner signs it off at merge). Requirements R1 to R9 are named below.

Skills: plain-english@5001395, security@2e182ef, release@2e182ef
Prompt: see the spec's "Policies applied".

## Files to change, in order
1. `docs/intent/261025-playbook-example.md`, `docs/spec/TEMPLATE.md`, `docs/spec/README.md`, `docs/spec/261025-playbook-example.md` and this file: committed first, one stage per commit.
2. Guide, stages 1 to 3 (R1 to R3): `docs/playbook/README.md`, `docs/playbook/01-plan.md`, `docs/playbook/02-design.md`, `docs/playbook/03-build.md`, `tools/check-playbook.js` (new).
3. Guide, stages 4 to 6 (R1, R2): `docs/playbook/04-test.md`, `docs/playbook/05-deploy.md`, `docs/playbook/06-maintain.md`.
4. Agent configuration (R5): `CLAUDE.md`, `REVIEW.md`, `tools/check-config.js`, `evals/cases/*.json`, `tools/test-tools.js`.
5. Spec stage (R4): `tools/check-spec.js` (new), `tools/measures.js`, `docs/plan/TEMPLATE.md`, `docs/intent/README.md`.
6. Closing the loop (R6): `ops/bands.yaml` (new), `tools/check-bands.js` (new), `tools/test-bands.js` (new), `.github/workflows/bands.yml` (new), `.gitignore` (`ops/out/`).
7. Gates and CI/CD (R7, R8): `tools/hook-gate.js`, `tools/check-hook-gate.js`, `.claude/settings.json`, `tools/check-settings.js` (new), `docs/playbook/examples/managed-settings.json` (new), `docs/playbook/examples/README.md` (new), `evals/run-model-evals.sh` (new), `tools/check-evals.js` (setup export, after review), `.github/workflows/ci.yml`, `.github/workflows/config-evals.yml`, `.github/workflows/scheduled-scan.yml`.
8. Integration (R9): `package.json`, `README.md`, `CONTRIBUTING.md`, `evals/README.md`, `docs/playbook/walkthrough.md` (new), `docs/specs/ai-native-sdlc.md`, `docs/project/README.md`, `docs/project/measures.md`, `docs/project/loop-learnings.md`, `docs/project/handoff-2026-10-25-round-3.md` (new).

Steps 2 to 7 touch separate files, so each runs in its own worktree session and is merged in order. Then the `reviewer` agent reads the whole branch, and its findings are fixed from failing tests.

## Risk and the test that covers it
- Risk: the guide names a file that does not exist, or skips a play. Test: `check:playbook` fails on a missing path, a missing play or a missing part; it is checked against a copy with one path broken.
- Risk: reshaping `CLAUDE.md` breaks a gate that reads it. Test: `check:config` and `check:evals` (100%) on the new file, and a broken copy still fails.
- Risk: the publish gate misses a live publish, or asks on a read. Test: new `check:hooks` cases fail before the change and pass after it: a publish to the live url asks; a read, a list, or a publish to another url stays silent.
- Risk: the bands monitor proposes on noise. Test: `test:bands` with fixed series: a flat series logs nothing; one 3σ point proposes; two of three beyond 2σ diagnose; a short series is skipped.
- Risk: a key-gated job fails a merge when the key is missing. Test: each job checks for the key in its first step and exits 0 with a note; the YAML parses.
- Risk: the page drifts. Test: `node build.js x.html && cmp x.html dummy.html`.
- Final checks: `npm run lint`, `npm run check`, `node build.js dummy.html` prints `(5 packs checked)`.

## Review fixes
The `reviewer` agent found five Important issues: the publish gate passed action and url variants, the API key could reach pull-request code, the model evals could not fail on the model's behaviour, `check:playbook` read the disk instead of git, and the loop entry and handoff were missing. It also found an overstated deny-list claim, unskipped indented fences, two silent bands config mistakes, a two-sided band and the intent acceptance question. Each code finding is fixed from a failing test, in its own worktree.

## Not in this change
Version bump, Version history entry, artifact publish, visual baseline: none. Owner steps: the API key secret, branch protection, the `intent` label.

## How we will know
- Leading measure (read during the change): `check:playbook` reports 17 plays with every part (the guide gives auto mode its own play); the walkthrough names a commit for each stage of this round.
- Lagging measure (read after the change lands): over the next five changes, each coach-facing change commits an intent, a spec and a plan in that order, and `npm run measures` shows the intent-to-spec time for each.

## Status
Accepted 261025 by owner, PR #29
