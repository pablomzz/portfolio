---
name: release
description: Use when making a version of the kit, publishing it to the artifact, or rolling it back. Lists the release and publish steps in order, each with the check that shows it worked.
---

# Release and publish

These steps come from `apps/kit/README.md` ("Release steps" and "Rollback") and `CLAUDE.md` (the publish, dummy build and baseline rules). Where they differ, the newest commit in `docs/project/` is the record. Do each step in order. Do not start the next step until its check passes.

The kit is live inside the Live portfolio, `https://claude.ai/artifact/4sqpUW1q4ae99u3Fv3ytgz#ai-coach-kit`. Its two pages there are `projects/ai-coach-kit/index.html` and `projects/ai-coach-kit/es/index.html`. The kit's older address leads there: never publish the kit to it. Below, `<n>` is the new version number and `<n-1>` the live one.

## Steps

1. **Dry run.** Run `./release.sh --dry-run <n> <yymmdd> "<Version history line>"`.
   Check: it prints `(5 packs checked)`, the generator tag `AI Coach Kit <yymmdd>.<n>`, and `dry run ok`. `git status --porcelain` is the same before and after.
2. **Start the release.** Run `./release.sh <n> <yymmdd> "<Version history line>"`. The owner approves this call (`tools/hook-gate.js`).
   Check: it prints `suites started`. If a fast check fails, it stops before the page is copied.
3. **Wait for the suites.** Run `./release.sh --wait <n>`. Call it again while it says `STILL RUNNING`.
   Check: it ends with `DONE bad=0`, or with a list of failures.
4. **Read every failure.** Open `tests/logs-<name>.txt` for each failed suite. The guard may fail on views you changed on purpose.
   Check: each failure is fixed, or it is explained as an intended change.
5. **Read the checks on GitHub.** Commit the version, push its branch, and wait for the checks of the pull request. Run `node tools/release-ready.js`, and then back up the two live pages. Read both files of the portfolio by their paths. Keep them as `live-v<n-1>.html` and `live-v<n-1>.es.html` in the scratchpad.
   Check: it prints `ready`, and both saved files hold the generator tag of `<n-1>`.
6. **Rehearse the rollback.** Run `tools/rehearse-rollback.sh <commit of n-1> <tag of n-1>`.
   Check: it prints `rehearsal ok`.
7. **Publish.** Build with `node apps/portfolio/build.js <new folder>`, and compare the folder with the live files. Publish the two pages of the kit to their paths in the portfolio, and `inside.js` with them when it differs: it says where the saved work of a person is. Publish no other file. A front page that differs too is a publish of its own. `out<n>.html` is for the suites and the guard. Never pass `capabilities`, unless the full declaration is restated.
   Check: the publish result names the portfolio.
8. **Read it back.** Read the two files again, and find the generator tag in each.
   Check: the tag is `AI Coach Kit <yymmdd>.<n>`. If it is not, roll back (below).
9. **Record the guard baseline.** Run `./release.sh --after <n>`.
   Check: it prints `Baseline recorded here`.
10. **Version log.** Add the release to `docs/project/version-log.md`.
    Check: the line names `<n>`, the date and the tag that was read back.
11. **Loop entry.** Run `npm run measures -- --since <last release date>`. Paste the summary into a new entry in `docs/project/loop-learnings.md`.
    Check: `npm run check:loop` passes.

## Rollback

1. Publish the two backups to the same two paths, as in step 7.
2. Read both files and check that the generator tag is the one of `<n-1>`.
3. Record the rollback in `docs/project/version-log.md` and in the loop entry. Write an incident file from `docs/incidents/TEMPLATE.md`.
4. The guard baseline for `<n>` no longer matches the live page. Record it again after the next publish.

## Do not

- Do not edit `out*.html`, `reinvention-kit.html` or `tests/reinvention-kit.html` by hand. They are build outputs.
- Do not add a Version history line except through `./release.sh`.
- Do not push to `main` without the owner. Where the hooks run, one asks first.
