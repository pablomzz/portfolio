# Stage measures

Each stage has one leading and one lagging indicator (S-00.5 in `docs/specs/ai-native-sdlc.md`). A leading indicator is read while the work is under way. A lagging indicator is read after the work lands. Each one is read from data the project already keeps.

| Stage | Leading indicator | Lagging indicator | Data source | How it is read |
|---|---|---|---|---|
| Foundations (S-00.5) | Every gate decision has an entry in the hook decision log. | Each stage below has numbers for its last release. | `.claude/logs/hook-decisions.jsonl`; this table | By hand |
| Plan (S-01.4) | Intent files committed, with author and date. | Share of intent files whose Status is Accepted, and edits to an intent after it was accepted and before the first plan that links it. | git: `docs/intent/` and the one-line Status | `npm run measures` |
| Design (S-02.5) | Hours from the intent commit to the spec commit, and to the plan commit. | Spec commits after the first plan commit, and plan rework. | git: `docs/intent/`, `docs/plan/` | `npm run measures` |
| Build (S-03.10, S-03.3) | Minutes from the plan commit to the first commit on a file it lists. | Minutes from the plan commit to its merged pull request. CLAUDE.md commits and line count. | git: `docs/plan/`, merge commits, `CLAUDE.md` | `npm run measures`; review rounds by hand from the pull request |
| Test (S-04.7) | Fix commits that change `tests/` in the same commit, or earlier in the same pull request. | Share of pull requests whose CI passes on the first run. | git for the leading one; CI on GitHub for the lagging one | `npm run measures` for the leading one; CI by hand |
| Deploy (S-05.7) | Merged pull requests per week, and gate waits in the hook decision log. | Releases, median days between releases, and version-log lines that mention a rollback. | git: merge and release commits; `docs/project/version-log.md`; the hook decision log | `npm run measures`; the hook log by hand |
| Maintain (S-06.6) | Loop entries written, one per release or process change. | Open items that end as `becomes an intent:` or `closed:`. | `docs/project/loop-learnings.md` | `npm run measures` |

## The waits, from GitHub

`node tools/flow.js` reads what git alone cannot say: the checks, the merges, the releases and the incidents. Its map is `docs/sdlc/stage-map.md`. Run `node tools/flow.js --collect` before a new reading.

## What the command does not measure

`npm run measures` runs `node tools/measures.js`. It reads git and the files in git. It does not call GitHub, so it cannot read review rounds or CI results. It names each of those as "not measured" in its report, with the reason.

The fix-commit count in Test is a rough signal. It reads the order of commits. It does not show that a test failed before the fix.

A merged pull request is a "Merge pull request #N" commit, or an ordinary commit on `main` that ends in "(#N)", which is what GitHub leaves after a squash. After a squash, the minutes from the plan to the merge are lost.

Files that came in with the first commit of this repository are older than its history. The report says so, and leaves their times and merges out.

On a shallow clone, the history is cut off. The command then skips the measures that need history and says so. Run `git fetch --unshallow` to read them all.

## How to read it

1. Before each release, run `npm run measures`. Add `--since <yyyy-mm-dd>` to cover only the time since the last release.
2. Paste the summary lines into the loop entry for the release in `docs/project/loop-learnings.md`.
3. Read the hook decision log and the CI runs on GitHub by hand. Add their numbers to the same loop entry.
4. Compare the numbers with the previous loop entry. A number that gets worse becomes an open item in the entry.

Add `--json` to get the same report as JSON, for a script to read.
