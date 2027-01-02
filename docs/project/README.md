# Project docs in git

This folder holds the AI Coach Kit project records that a builder must
read, kept in git so they can be checked and diffed. The claude.ai Project
keeps copies of the same docs; where they differ, the newest commit here
is the record. Each file is an addition, so no existing doc is retyped.

- `version-log.md`: one entry per published version (what changed, sync
  line, checks, and the builder that published it).
- `loop-learnings.md`: the loop entries that the project's learnings doc
  takes, one per version.
- `ideas.md`: possible improvements for later, which the owner has read and
  did not ask for yet.

## Where each record lives

Each row names the record a builder reads or writes. The claude.ai Project keeps copies of some of them. Where a copy differs from the git record, the git record wins.

| Record | Git record | Copy in the claude.ai Project | Link or check |
|---|---|---|---|
| Intent for a coach-facing change | `docs/intent/` (`TEMPLATE.md`) | none | linked from the pull request |
| Spec for a change with an intent | `docs/spec/` (`TEMPLATE.md`) | none | `npm run check` (`check:spec`) |
| Control bands and their log | `ops/bands.yaml`; the log in `ops/out/` is not kept in git | none | `npm run check` (`test:bands`) |
| Playbook guide | `docs/playbook/` | none | `npm run check` (`check:playbook`) |
| Plan for a change | `docs/plan/` (`TEMPLATE.md`) | none | linked from the pull request |
| Loop entries | `docs/project/loop-learnings.md` | `claude/learnings.md` | `npm run check` (`check:loop`) |
| Version log | `docs/project/version-log.md` | none | one entry per publish |
| Review rules | `REVIEW.md` | none | read before a review |
| Open items of the kit | the decision for each theme in `docs/project/coach-panel-261025-findings.md`, the end of `docs/project/coach-panel-261025-rerun.md`, and the `Open` lines of the loop entries | none | read before a change to the kit |
| Publishing rules and builder guide | `apps/kit/README.md` (release steps and rollback) | `claude/BUILDING.md`, `claude/reinvention-kit-current.md` | the release steps in `apps/kit/README.md` |
| Live page | the kit's two pages in the portfolio, `https://claude.ai/artifact/4sqpUW1q4ae99u3Fv3ytgz#ai-coach-kit` | none | generator tag, read by url |
| Guard baseline | not kept in git; recorded by `./release.sh --after <n>` in the session that publishes | none | the guard report |
| Incident record | `docs/incidents/` (`TEMPLATE.md`) | none | `check:config` (loop entry and eval named) |
| What waits now | made each time by `tools/signals.js`; limits in `ops/signals.json` | none | `npm run check:signals` |
| Review of a critical change | `docs/reviews/<yymmdd>-<name>.md` | `docs/reviews/README.md` | `npm run check:risk` (warns) |
| Stage map and scores | `docs/sdlc/flow.json`, `docs/sdlc/rounds.json` | none | `npm run check:flow`, `npm run check:scores` |
| Guardrail evals | `evals/cases/` | none | `npm run check:evals` |
| Coach panel (simulated coaches, one hour each weekday) | `docs/project/coach-panel.md`, with each run's findings in `docs/project/coach-panel-<yymmdd>-*.md` | none | `npm run check:hours` keeps the hour |
| Rollback backup | not kept in git; `live-v<n-1>.html` in the session's scratchpad | none | `tools/rehearse-rollback.sh` |

Until 261226, `docs/project/handoff-*.md` told the next session where the last one stopped. Older plans still name these files. The Git history has them.

## Gates and who approves them

Each gate names its approver, what enforces it and where the decision is recorded. The agent that writes a change never approves or releases it. `tools/hook-gate.js` and the other hooks do not run in a cloud task of a project. There those gates are a written rule (`docs/building.md`, "Where they run").

| Gate | Approver | Enforced by | Recorded in |
|---|---|---|---|
| Intent accepted | owner | review of the intent file; `check:intent` checks its format | the intent's one-line Status (`Accepted <yymmdd> by owner`) |
| Coach-facing change links an accepted intent | owner | `check:intent` (fails) | the plan's `## Intent` section |
| Plan before source | owner | `check:plan` (fails) and `check:plan-diff` (warns) | the plan file and its pull request |
| Edit of a suite in `tests/` | owner | `tools/hook-gate.js` (asks) | `.claude/logs/hook-decisions.jsonl` |
| Edit of a guardrail: the settings, a hook, its checks or an eval case | owner | `tools/hook-gate.js` (asks) | `.claude/logs/hook-decisions.jsonl` |
| Force push and `git reset --hard` | owner | `tools/hook-gate.js` (asks) | `.claude/logs/hook-decisions.jsonl` |
| Build outputs not edited by hand | none, always blocked | `tools/hook-protect-outputs.js` | `.claude/logs/hook-decisions.jsonl` |
| No secrets in an edit or the repo | none, always blocked | `.githooks/pre-push` before each push, `tools/hook-secrets.js`, `check:secrets` in CI | the hook log and the CI run |
| Merge to `main` | owner (code owner) | `tools/hook-gate.js` asks before `gh pr merge`; `tools/risk.js` says what the change needs. GitHub blocks it until `check`, `crowd` and `browser-tests` are green, and asks for no approval | the pull request |
| Release start (any form) and push to `main` | owner | `tools/hook-gate.js` (asks); `--dry-run` passes | the hook log and `version-log.md` |
| Configuration change merged | owner | `config-evals.yml` (`check:evals`, `test:tools`), read by the owner: GitHub does not require it | the CI run |
| Publish and rollback | owner | `tools/release-ready.js` stops when a check of the commit is red or still runs; `tools/hook-gate.js` asks before an `Artifact` publish to the live url; the release steps and the `release` skill | `version-log.md`, the loop entry, and `docs/incidents/` for a rollback |

The hook log is local to each session and is not kept in git. A decision that matters later goes into the loop entry.

## Rollback rehearsal

Before each publish, run `tools/rehearse-rollback.sh <previous release commit> <previous tag>`. It rebuilds the previous release in a throwaway worktree and checks its generator tag. It publishes nothing. Its result goes in the loop entry for the release. The last one: `b846006` builds `261024.230` (run in 261025).

## Loop entries

`loop-learnings.md` gets one entry for each release and for each process change. Each entry has three parts:

- **Learned:** what went wrong or right, in a sentence or two.
- **Rule or check changed:** the rule, check, hook, skill or template the learning changed, with its pull request. If the learning only stays a note, say so and say why.
- **Open:** what is still unresolved, or `none`. Each open item ends in one of two states: `becomes an intent: docs/intent/<file>` (the next change starts there) or `closed: <reason>`.

New entries go at the top of the file.

## How a change moves

Each change goes from an idea to production through the same steps. An open item in a loop entry can start the next idea, so the loop closes. The plan file is the record between the intent and the build.

```mermaid
flowchart TD
    A([Idea]) --> B{Changes what<br/>a coach sees or does?}
    B -- Yes --> C[Intent file<br/>docs/intent/ · you approve in chat]
    B -- No, small fix --> PL
    C --> PL[Plan file<br/>docs/plan/ · linked from the PR]
    PL --> D[Feature branch from main]
    D --> E[Build locally<br/>lint · check · dummy build]
    E --> F[Pull request to main]
    F --> G{CI on the PR}
    G -- check, browser-tests, suites --> H{Green?}
    H -- No --> E
    H -- Yes --> I[[You merge the PR]]
    I --> J[Release branch from main<br/>release-N, one commit]
    J --> K[release.sh N<br/>build outN.html · suites]
    K --> L{All suites pass?}
    L -- No --> J
    L -- Yes --> M[Release PR to main]
    M --> N[[You approve the release]]
    N --> O[Back up live page<br/>live-vN-1.html]
    O --> P[Publish outN.html<br/>to the artifact url]
    P --> Q[release.sh --after N<br/>guard baseline]
    Q --> R[Version log · loop entry]
    R -- open item becomes an intent --> A
    R --> S([Production])
    P -. problem found .-> T[Rollback:<br/>republish live-vN-1.html]
    T --> R
```

## Linking a version to its intent and tests

From v229 on, each `version-log.md` entry has these three bullets, after `Change:`:

- `Intent:` the file in `docs/intent/` that gave the reason for the change, or `none: <reason>` for a small fix.
- `Pull request:` the link to the pull request that carried the change.
- `Tests:` the suite or check that covers the change, added or changed in it, or `none: <reason>`.

Older entries are not changed. Each entry is still an addition, so the log stays as it was published.
