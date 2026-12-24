# Intent files

Each change that alters what a coach does starts with a short intent file here. The file says why the change is needed and what done looks like. The pull request links to it, and the plan in the pull request follows from it.

- Start from `TEMPLATE.md`. Name the file `<yymmdd>-<short-name>.md`.
- Under the title, write `Author:` (who raised the idea) and `Date:` (the day it was written, as `yymmdd`).
- One intent file per change. Several small pull requests may link to the same intent.
- Keep it short. A reviewer should read it in two minutes.
- The owner can file an intent without git: open a GitHub issue with the Intent form. The builder copies it into a file here, and the file is the record.

## Intent, spec, plan

A change moves through three files, in this order. The intent, here in `docs/intent/`, says what is wanted and why. The spec, in `docs/spec/`, links the accepted intent and says what will be built and which skills apply. The plan, in `docs/plan/`, links both and lists the files, the order and the tests. `tools/check-intent.js` checks the intent and its link from the plan; `tools/check-spec.js` checks the spec and its link from the plan.

## Status

The first line under `## Status` has one of three forms:

- `Proposed`: written, not yet decided.
- `Accepted <yymmdd> by owner`, optionally followed by `, PR #<n>`: the owner approved it on that day.
- `Rejected <yymmdd> by owner: <reason>`: the owner closed it, and the reason says why.

Only the owner accepts or rejects an intent. A note may follow on the next lines.

## Checks

`node tools/check-intent.js` checks two things. Each intent file here has the author, the date, the headings and a Status line in one of the forms above. A branch that changes a coach-facing file in `apps/kit/src/` adds a plan whose `## Intent` section names an intent file here, and that intent is Accepted. An old plan changed on the branch does not count. A release-only change needs no intent: only the lines that `release.sh` and `bump.js` write, that is an added ` {v:` line in `apps/kit/src/data/87-releases.js`, the `KIT_VERSION`/`KIT_DATE` assignment in `apps/kit/src/data/00-meta.js` and the version label in `apps/kit/src/shell.html`. Any other edit in those files, such as a track label in `00-meta.js`, needs an intent.
