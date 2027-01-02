# Review rules

Read this before reviewing a pull request. The rules in `CONTRIBUTING.md`, `docs/building.md` and `apps/kit/README.md` still apply. This file lists what a reviewer checks first, and what blocks a merge.

## How a review is requested

Every change that `npm run risk` calls routine or critical is read before its pull request opens. The session that wrote it starts one reader with a fresh context: the `reviewer` agent, or another agent that gets this file, the plan and the diff, and not what the writer thinks of them.

1. The reader takes the rules from `main` (`git show origin/main:REVIEW.md`), so a change cannot relax its own review.
2. It reads the diff against the lists below: the blocking list first, then the check-first list, then the passes and the five questions.
3. Each Important finding names a file and a line, and how to see it happen. The writer tries it before the repair. A finding that does not hold is listed with the reason.
4. One round is enough. When the repairs of a critical change are large, the reader reads those repairs once more.
5. The pull request has the result under "Review", with the tally line (see "Cap the nits"). A critical change also keeps the full record in `docs/reviews/`.

The owner can also ask on GitHub, with the comment `@claude review`. The workflow `.github/workflows/claude-review.yml` answers it, once the owner has added the repository secret `CLAUDE_CODE_OAUTH_TOKEN`. No step waits for that answer. A review does not approve or block a merge. The owner does that.

## Blocking

A change is blocked if any of these is true.

- **Built page drifts without a reason.** If the change is not meant to alter the page, the build must match the previous build byte for byte. Check with `node build.js x.html && cmp x.html dummy.html` against a build of the base commit.
- **Build does not print `(5 packs checked)`.** A pack that fails its check stops the build.
- **Lint, checks or scope map fail.** `npm run lint` and `npm run check` must pass.
- **Content rules broken in visible text.** Sentences must be 25 words or fewer. Use no contractions and no idioms. The kit's copy must not use job-search wording, except the name "Job Funnel" in the project selector and in the Careers link; `apps/job-funnel/`, `apps/one-page/` and `apps/portfolio/` may. The other projects in `apps/` keep their own words and language.
- **A text in one language.** `npm run check:languages` must pass. In a safety card of the survival kit, compare each amount, dose and time with the Spanish one.
- **Team steps added.** The kit is for coaches who work alone. A new step must not need a team, a reviewer or a manager.
- **New interface text not in `$t("…")`.** Numbers go through `$f` and `$p`. Views use the `html` tagged template, which escapes values.
- **Tests weakened to pass.** A check, suite or wait was removed, skipped or loosened. A fix must make the failing check pass, not change the check.
- **Generated or published files edited by hand.** `out*.html`, `reinvention-kit.html` and `tests/reinvention-kit.html` are build outputs. Version history entries are added only through the release steps.
- **Secrets or personal data in the diff.** Tokens, passwords, or a user's email address. In `apps/job-funnel/`, also a job list, company data, a CV or an application note. In `apps/roleplay-academy/`, also saved play or the name of a real player.

## Check first

These are not blocking, but a reviewer looks for them.

- **Intent is recorded.** A change that alters what a coach does should link to an accepted file in `docs/intent/`. `check:intent` fails when it does not. The PR description should say what the change is for.
- **Plan matches the diff.** The plan file linked from the PR description lists the files and the order of work. Anything in the diff that is not in the plan should be explained.
- **A bug fix has a test that failed first.** The test should fail on the base commit and pass on the fix.
- **Docs follow the code.** A change to a rule, a script or a release step updates `docs/building.md`, `CONTRIBUTING.md`, `CLAUDE.md` or the project's own `README.md` in the same PR.
- **`CLAUDE.md` stays current.** A change that makes `CLAUDE.md` out of date updates it. A mistake a review flags for the second time goes into `CLAUDE.md` under "Mistakes Claude made twice", in that PR.
- **Version history.** A release PR adds one line to `apps/kit/src/data/87-releases.js`. Other PRs do not.
- **Hooks keep their contract.** A change to a `tools/hook-*.js` decision changes its case in `tools/check-hook-gate.js`. A change to `.claude/settings.json` does not widen permissions without the owner.
- **Agent definitions stay checked.** A new file in `.claude/agents/` has a name, a description and a tools list (`check:config`), and its tools are no wider than its job.
- **Visual changes are read.** A change to layout or colour says which views it touches. The visual guard's report is read, not ignored.

## Passes

Run three passes on every change and tag each finding with its pass:

- **Bugs:** logic errors, broken edge cases, subtle regressions.
- **Security:** injection risks, authentication gaps, personal data in logs.
- **Compliance:** the change matches the intent, the spec in `docs/spec/`, the plan file linked from the PR description, and the rules for the app code in `apps/kit/README.md`.

## Five questions for each change

The passes find what is wrong in the diff. These questions find what is missing from it. Answer each one by trying it, and give the failing case.

1. **What else does the same thing?** For a guard, a check or a scan, list five other ways to do the act that it must stop: another program, flag, quote, folder or worktree. Run each one. When a list of bad cases misses one, say that the rule should be the reverse: a short list of what passes.
2. **What happens when it breaks?** Give it empty, broken and very long input. Run it from another folder. Take away a file that it needs. A guard that fails must stop the act, and must not let it through.
3. **Who does the next step?** For each step that waits for an answer, a person or a job, name what answers it today. When nothing does, that is Important.
4. **Who could this text hurt?** Read a safety text as a tired person who follows it word for word. The emergency number comes before every other step. Each amount, time, temperature and age has an official source. Nothing in the steps makes gas, fire, pressure or an infection worse, and the text says what not to do.
5. **Is the known limit still a hole?** When the change names a gap and leaves it open, judge the gap as if nobody had named it.

## What Important means here

A finding is **Important** when it would break behaviour, leak data or breach a policy. Style and naming are nits.

## Cap the nits

Report at most five nits per review, and summarize the rest as a count. End each review with one line that a script can read:

`Findings: important=<n> nit=<n> (nits shown: <n>)`

Here `nit` counts every nit found, and `nits shown` counts the nits listed, at most five.

## Do not report

- Build outputs: `out*.html`, `reinvention-kit.html` and `tests/reinvention-kit.html`.
- Generated paths, such as `dummy.html`, `.claude/logs/` and `.claude/worktrees/`.
- Anything CI already enforces. A failing CI check is reported once, under Blocking, not finding by finding.

## Not the reviewer's job

- Approving the merge. The repository owner merges.
- Running the browser suites on every PR. CI runs the smoke set, and the full run is on the weekly schedule or by hand.
- Re-recording the visual baseline. That happens after a release, with `./release.sh --after <n>`.

## Tuning

Once a month, rank the findings from the last month's reviews: the records in `docs/reviews/` and the "Review" part of each pull request. Move a finding that was raised twice into `CLAUDE.md` or a check, drop a rule that found nothing, and keep the nit cap at five. Then update the date below, and set `CONFIG_TODAY` in `tools/check-evals.js` and `tools/test-tools.js` to the same date. `npm run signals` tells the owner when a reading is due. No check turns red because of it.

Tuning 261221: 22 of the 35 pull requests since 261025 asked for a review with `@claude review`. None got an answer, so no review posted a tally line. With no findings to rank, no rule moved to `CLAUDE.md` or a check, and no rule was dropped. The nit cap stays at five.

Last tuned: 261221
