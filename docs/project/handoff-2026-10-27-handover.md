# Handover: Reinvention Kit, 261027

## State (as of this session's last check)
- Live artifact: https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto, version 239, generator `Reinvention Kit 261027.239`.
- Guard baseline for 239 recorded in the session (160 views, 0 page errors). The baseline is not kept in the repo; it must be re-recorded after each publish with `./release.sh --after <n>`.
- `main` includes: PR #44 (swim lanes), #45 (release 238), #46 (ideas history board), #47 (loop 239), #48 (loop 238), #49 (release 239), #50 (CLAUDE.md browser-path fix, merged by its owner).
- Open PRs from this session: none known. Not re-verified after the last merge.
- Local checkout `/home/user/reinvention-kit` is on branch `release-238` at `cfe6533`. Switch to `main` (`git fetch origin main && git switch -C <branch> origin/main`) before new work.
- Worktrees from earlier releases were removed. Remote branches are kept.

## Open items
1. Owner check: Ideas board on phone (each lane row scrolls, label held at left) and on the real database (four latest ideas, narratives, moves).
2. `part-start-words-verify` depends on today's date. Owner accepted the failure for 237 only. Needs a fix (fixed date or Córdoba-relative expectations).
3. `tools/setup-browser.sh` should also run when `PLAYWRIGHT_BROWSERS_PATH` is preset to `/opt/pw-browsers`. CLAUDE.md now has the manual export, not the script fix.
4. Rule from owner: each release gets a fresh branch from `main` with the release commit on top, not a reused branch.

## Working rules the owner set (keep)
- Dates: Córdoba time, `TZ=America/Argentina/Cordoba date +%y%m%d`.
- Plan before code: accepted intent, then spec, then plan, each committed before the first source edit. Owner accepts intents.
- Do not push to `main`, release, publish, open a PR, or merge without the owner's yes for each.
- Suite edits in `tests/` need owner approval, one approval per edit. Do not make an extra edit to a suite file without asking.
- Run `npm run check` and `node tools/check-intent.js` before each push.
- Release: dry run first (`./release.sh --dry-run <n> <yymmdd> "<line>"`), then `./release.sh <n> <yymmdd> "<line>"`, then `./release.sh --wait <n>` in the background until it prints `DONE`. Read every failure. Publish `out<n>.html` with `url` and `file_path` only, after the PR is merged and suites pass. Back up the live page first. Then `./release.sh --after <n>` with `PLAYWRIGHT_BROWSERS_PATH="$(bash tools/setup-browser.sh)"` exported.
- Loop entry for every release: `docs/project/loop-learnings.md`, on its own branch from `main`, as a PR.

## Known gotchas
- A board hook returns `Markup`, not a string: wrap with `String()` in suite hooks.
- `release.sh --wait` can print `STILL RUNNING` and exit 0. Call it again until `DONE`.
- Guard fails with "no baseline yet" until `--after <n>` is run after publish.
- Stale `node_modules` symlinks in new worktrees: link `/home/user/reinvention-kit/node_modules` before lint.
