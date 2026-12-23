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
1. Find the last good commit. For the kit, `bash tools/rehearse-rollback.sh <commit> <tag>` builds the page of that release. For another project, check that commit out in a new folder, and run the build step of its README there.
2. `node tools/release-ready.js <commit>` says if its checks are green.
3. Owner: publish that page over the wrong one.
4. Read the public address, and compare it with the page that you built.
5. Then look for the cause on a branch, and not on the page.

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
It has not happened. The first scheduled refresh is due on 28 December 2026.
1. Owner: publish the files from before the refresh. Each run keeps them.
2. Turn the scheduled task off until the cause is known.
3. Add a check to the script in `refresh/` that made the file, and never edit the file by hand.
