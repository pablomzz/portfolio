# AI Coach Kit

A coaching plan for agile coaches who are moving into AI-related work. It is one self-contained HTML page, inside the portfolio. It opens [on the site](https://pablomzz.github.io/portfolio/ai-coach-kit/), with no account, and [on claude.ai](https://claude.ai/artifact/4sqpUW1q4ae99u3Fv3ytgz#ai-coach-kit), where the advisors answer.

The kit is for coaches who work alone (since v216). It has five cards: AI enablement, Atlassian and Rovo, Forward Deployed Consultant, AI Safety, and non-technical AI enablement.

## Two builds of one source

The source is in `apps/kit/src/`.

- **The public page:** `node apps/kit/build.js <new folder>` makes it, with a shorter menu, the first 90 days and its own look. `npm run test:kit` opens it in a browser.
- **The full page:** `node build.js <file>`, from the root. A few checks in `tests/` use this one. The others use the public page, and `node tests/pages.js` builds both for them.

`docs/building.md` has the tools, the checks and the hooks. `CLAUDE.md` in this folder has what must hold.

## News, Library additions and check dates

They are files in `content/`, one document in each line, with the Spanish beside the English. Both addresses show them: `build.js` writes them in `content.js`, beside the page. `content.js` in this folder checks each document, and `npm run check:kit-content` runs it. The weekly refresh changes them in a pull request (`refresh/kit.md`).

The example postings, the event sources and the ideas board stay in the database of the page on claude.ai. Job data never enters this repository.

## On the site, without Claude

- `AWAY` in `page.js` is the way to the kit on claude.ai. There, a button for the advisors copies its question and shows that way beside it.
- A plan goes from one address to the other in one file. "Save a copy of my plan" makes it, with all five plans, and "Bring a plan" opens the view of the portfolio that takes it. What is there already is never lost.
- The page never says that a plan goes along by itself.

## Rules for the app code

- `apps/kit/src/app` files share one scope. A file may use only names from files before it in name order. To reach a later file, use `SHELL` (`setTab`, `renderAll`, `renderTab`) or a hook list. `npm run check:scope` enforces this.
- The page source is compact on purpose and is not reformatted. Its bytes go into the published page, so a format pass would change every release diff. `.editorconfig` keeps editors from trimming it.
- `npm run lint:src` lints `apps/kit/src/` as the build joins it (`tools/lint-src.js`, sharing `tools/assemble.js` with `build.js`), and maps each finding back to its own file and line. Errors and warnings both fail (`--max-warnings 0` since v221). `npm run lint:tools` lints the build, tools and tests.
- Interface text is plain English: short sentences, no contractions, no idioms. New text is written as `$t("…")`; numbers go through `$f` and `$p`.
- Build new views with the `html` tagged template (it escapes every value).

## Release steps

0. Dry run: `./release.sh --dry-run <n> <yymmdd> "<line>"` builds HEAD in a throwaway worktree, prints the generator tag, and changes nothing here. The `release` skill and agent follow these steps.
1. Edit `apps/kit/src/`.
2. `./release.sh <n> <yymmdd> "<Version history line>"`, then `./release.sh --wait <n>` until `DONE`.
3. Read every failure. The guard may fail on views you changed on purpose.
4. Commit the version, push its branch, and wait for the checks. `node tools/release-ready.js` must print `ready`: nothing changed after the commit, and each of its checks is green. Then back up the two live pages of the kit, `projects/ai-coach-kit/index.html` and `projects/ai-coach-kit/es/index.html` in the Live portfolio (for example as `live-v<n-1>.html` and `live-v<n-1>.es.html` in the scratchpad). Then publish the same two files of `node apps/portfolio/build.js <new folder>` to the portfolio (`out<n>.html` is only for the suites and the guard), then `./release.sh --after <n>`.
5. Run `npm run measures -- --since <last release date>` and paste the summary into the loop entry.
6. `tools/pack-source.sh <file>`, restore it into an empty folder, rebuild there, and compare the page with `out<n>.html` before you upload the bundle. Only the list of document names may differ, because the bundle has no `docs/`.

### Rollback

If a published page is wrong:

1. Publish the two backups to the same two paths, as in step 4.
2. Read both files and check that the generator tag is the previous version's (for example `AI Coach Kit <yymmdd>.<n-1>`; up to 261222.242 it says `Reinvention Kit`).
3. Record the rollback in `docs/project/version-log.md` and the loop entry. The guard baseline recorded for `<n>` no longer matches the live page, so re-record it after the next publish.

The rollback is rehearsed by rebuilding the previous version from its commit and checking that its page body matches the saved live page. The file headers differ, because the host adds a wrapper when a page is read.

The longer builder guide is in the owner's private Claude project.

## Versioning

Each publish is `<yymmdd>.<n>`: the date in Córdoba and a number that goes up by one. `package.json` carries `0.<n>.0` for tools that expect semver. The Version history (`apps/kit/src/data/87-releases.js`) is the changelog.
