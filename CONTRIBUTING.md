# Contributing

**From outside?** This is one person's portfolio, open to read and to reuse under its licences. An issue about a mistake is welcome. A pull request may wait or be closed without a merge, because each project here has one owner who decides. The checks of a pull request from outside run only after the owner allows them. Please send no personal data, in an issue or in a file.

## Workflow

1. For a change to what a coach sees: an accepted intent in `docs/intent/`, a spec in `docs/spec/`, then a plan in `docs/plan/`, each in its own commit. `docs/playbook/walkthrough.md` shows one change done this way.
2. Branch from `main`: `git switch -c <short-topic>`.
3. Edit `apps/kit/src/` (and the suites in `tests/` when the text they check changes).
4. Run `npm run lint`, `npm run check` and `node build.js out.html` (it must print `(5 packs checked)`).
5. Run the suites that cover your change: `ONLY="name1 name2" NOGUARD=1 npm test`. Before a release, run all of them with `npm test`.
6. Open a pull request. CI runs lint, the checks, the build and a smoke set of browser suites.
7. Every pull request gets a review: comment `@claude review` on the pull request when it is opened. Claude reviews the diff against `REVIEW.md` and answers on the pull request. The author acts on the findings. The workflow `.github/workflows/claude-review.yml` answers the comment, and it needs the `CLAUDE_CODE_OAUTH_TOKEN` secret.
8. Release from `main` with `./release.sh` (see `apps/kit/README.md`).

## Bug fixes start from a failing test

1. Write a test that shows the bug, and run it. It must fail for the reason the bug gives.
2. Commit the test on its own, before the fix.
3. Fix the code, not the test. The gate in `tools/hook-gate.js` asks the owner before any edit in `tests/`.

## Parallel sessions

- Give each task its own git worktree and branch: `git worktree add ../rk-<topic> -b <topic> main`.
- Run tasks that touch the same files one after another, not side by side.
- Start with two or three sessions. Add more only while the reviews keep up.
- Repeated jobs have subagent definitions in `.claude/agents/`: `verifier`, `reviewer`, `researcher` and `simplifier`.

## Auto mode

- Auto mode is off by default. Each edit is approved as it comes.
- It is allowed for routine work only: an approved plan, no change to `apps/kit/src/` or `tests/`, and `npm run check` passing before and after.
- It never covers a release, a push to `main`, a merge or a publish. Those still ask the owner (`tools/hook-gate.js`).
- `.claude/settings.json` never sets `bypassPermissions`. `check:config` fails if it does.

## Commit messages

Use the Conventional Commits style: `feat:`, `fix:`, `docs:`, `test:`, `chore:`, `refactor:`. Name the card or area when it helps, for example `fix(card3): name the reviewer in Part 1 Week 8`. A release commit is `release: v<n> (<yymmdd>.<n>)`.

## Content rules

These rules are for the kit. The Job Funnel in `apps/job-funnel/` is about a job search, so the rule on job-search wording does not apply there. It also does not apply to the texts that `apps/one-page/` adds, or to the portfolio. None of these rules apply to the other projects in `apps/`: keep the words and the inclusive language that the owner chose. A new or changed text of a project also needs its translation in `apps/languages/texts/` (`npm run check:languages`). In the kit, the name "Job Funnel" in the project selector and in the Careers link is the only exception.

- Plain English: sentences of 25 words or fewer, no contractions, no idioms.
- No job-search wording in the kit's own copy.
- Facts from a source are stated only as that source states them.
- The kit is for coaches who work alone. Do not add steps that need a team.

## Code rules

See "Rules for the app code" in `apps/kit/README.md`. In short: `apps/kit/src/app` files share one scope in name order, the page source is not reformatted, and new views use the `html` tagged template.
