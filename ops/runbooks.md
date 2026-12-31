# Runbooks

What to do when a thing breaks that broke before. Each one comes from a real problem of this repository, and says so. A step with "owner" waits for the owner's yes. Every other step is for a builder session.

After each one: a record in `docs/incidents/` when a published page or a guardrail was wrong, a test that would catch it, and an entry in `docs/project/loop-learnings.md`.

## A safety text of the survival guide is wrong
It happened on 23 December 2026: `docs/incidents/261223-late-emergency-call.md`.
1. Read the step in all four places: the card, the scene, the questions and "Lo que no hay que hacer". Then read `source/app.js` and the English text.
2. Open an official source, and copy its address into the chapter. With no source, take the step out.
3. Write the case in `apps/survival-kit/cases.json` first. See it red.
4. Correct each place and see the case green.
5. Owner: publish the public page at once. A pull request can follow, because a person can read the wrong step now.
6. Read the public address again, and write the time in the record.

## A published page is wrong
This is for the pages on claude.ai. The next recipe is for the public site.
1. Find the last good commit. For the kit, `bash tools/rehearse-rollback.sh <commit> <tag>` builds the page of that release. For another project, check that commit out in a new folder, and run the build step of its README there.
2. `node tools/release-ready.js <commit>` says if its checks are green.
3. Owner: publish that page over the wrong one.
4. Read the public address, and compare it with the page that you built.
5. Then look for the cause on a branch, and not on the page.

## The public site is wrong or down
It has not happened. The site is on GitHub Pages, and `site.yml` builds it from `main`. The job `live` of that workflow opens the address after each deploy, and a red run opens an issue labelled `intent`.
1. Read which job is red. `build` or `deploy`: the public site is still the one from before. The step `live / Open the published site`: the public page is wrong or old, and the log says which address and why. Another step of `live`: nobody looked, so do step 2. A run keeps the published folder for one day. After that, use "Re-run all jobs" and not only the failed one.
2. Ask again from your computer: `node apps/site/live.js https://pablomzz.github.io/portfolio/ <whole id of the last commit of main>`. Green here means that the page only needed more time. With the folder of a build of that commit as a third word, it compares each file too (`docs/building.md`).
3. When the files are right and GitHub failed: Actions, "Site", "Run workflow", on `main`. It builds and publishes the last commit of `main` again. It does not bring an older site back.
4. Owner: when the change is wrong, revert it. In its merged pull request press "Revert", and merge the new pull request when its checks are green. That merge publishes the site as it was before. For the change that brought the guide without a connection, use "The saved copy of the survival guide does harm" and not a revert.
5. When a revert takes too long: Actions, "Site", the last run that was right, "Re-run all jobs". It builds the commit of that run. GitHub allows this for 30 days, and nobody has tried it here. The next merge to `main` publishes `main` again, so revert the change all the same.
6. This does not change the pages on claude.ai. The recipe above is for them.

## Turn the ratings off
It has not happened. Use it when a review does harm, or when the database gives trouble. A visitor sees no error while the database is down: the page works, and the box is not there.
1. For one comment, this is not needed. In the table `reviews` of Supabase, set `shown` to FALSE.
2. For all of them, empty both values in `apps/site/site.json`: `"reviews": { "url": "", "key": "" }`. Keep the entry. With no `reviews` entry, or with only one empty value, the build stops, and the old site stays.
3. `npm run check:live` builds the site in this way too, and says that no page has the database in it.
4. Owner: merge it. `site.yml` then publishes a site with no ratings box in any project, and with no count of visits, because both use the same database. The sentences on what leaves the browser go back to the shorter ones by themselves.
5. The workflow `reviews-live.yml` is red on that pull request, because it has no database to ask. `reviews-awake.yml` stays green and asks nothing, so Supabase can pause the database after a week with little use.
6. The ratings stay in the database, and the key of each visitor stays in the browser. To turn them on again, revert the change.

## The saved copy of the survival guide does harm
It has not happened. Use it when people get an old text of the guide while the site is up, or when the worker gives another trouble. The worker lives in the browser of each person, so a site without its file does not take it away.
1. Do not revert the pull request that brought it, and do not delete `sw.js`. Then the old worker stays in each browser that has it, and shows its old copy when the connection is slow or lost.
2. Set `"offline": false` in `apps/site/site.json`. Keep the entry: without it the build stops, and the old site stays.
3. `npm run check:offline` starts the worker that removes itself in a stand-in for a browser with a copy. It says that the copies are gone, and that no page asks for a worker.
4. Owner: merge it. `site.yml` publishes it.
5. Read `https://pablomzz.github.io/portfolio/sw.js`. It must have the word `unregister`. An old copy can stay in a cache for some minutes.
6. Each browser takes it at its next visit with a connection, and not before. A person who stays without one keeps the old copy, which says its day. So leave the entry at `false` for as long as the site exists, also when nobody uses the old worker any more.
7. If somebody has to revert the change all the same, for example with "Re-run all jobs" of an older run, that site has no `sw.js`. Publish the site of step 2 right after it.
8. To bring the copy back, set the entry to `true`. The next visit takes a new one.

## A scheduled run is red
It happened from 23 November to 21 December 2026, and nobody saw it: `docs/incidents/261123-weekly-tests-red.md`.
1. `npm run signals` says since when.
2. Read the log of the first red run, and not the last one. Later runs can hide the cause.
3. Repeat the failed suite alone: `ONLY=<name> bash tests/run.sh`. Red here too means a real defect or an old test. Green here means a test that depends on time or speed.
4. Never skip the test, and never run it again until it is green. Repair the page or the test, and say which one was wrong.
5. After the merge, start the workflow by hand. The signal ends with that green run.

## A case of a project is red
1. `node tools/project.js <project>` repeats it in a second, and prints the value that it got.
2. The case is right until a person or a source says otherwise. Read its `source` and its `from`.
3. Change the page. Change the case only when the rule itself changed, and write why in the pull request.
4. A run that says FIXED found a known defect that is gone. Move it from "known" to "cases", so that it stays gone.

## A guardrail let a write through
It happened four times with `tests/`: `docs/incidents/261223-same-write-other-words.md`.
1. `tools/hook-after.js` names the file. Read its diff, and put it back if nobody asked for the change.
2. Add the command to `tools/check-hook-gate.js`, and see it red.
3. Repair the rule for the whole kind of command, and never for this one text.
4. Ask a reader with a fresh context to find another way around it.

## A refresh put a wrong thing on a page
It has not happened.
1. Owner: publish the files from before the refresh. Each run keeps them.
2. Turn the weekly task off until the cause is known. The log in its folder says which part wrote the page.
3. Add a check to the script in `refresh/` that made the file, and never edit the file by hand.
