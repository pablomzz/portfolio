# Review: under the hood of the portfolio

Read on 29 December 2026, at commit 99dc6ea, against the branch `claude/review-quick-fixes`. The change is critical: it touches a workflow that runs with a token, texts of the survival kit and `ops/projects.json`.

**Who read it:** one session of Claude with a fresh context, which did not write the change. It read the diff, built the site, and ran the real worker, the real script of the front page and the real scripts of the maps in stand-ins for the browser, with its own inputs. No person has read it, and nobody has looked at a screen or a phone.

## Important findings
| Finding | What became of it |
|---|---|
| The survival guide: a person with a connection can get the text from before a correction, and nothing on the page says that it is the saved copy or from which day. The front page takes more than four seconds. Then the guide gets half a second, answers in 600 ms, and the old text shows. When the browser has no space for the new copy, the old one stays, and the page still says "The guide is saved". So the new line in `apps/survival-kit/CLAUDE.md`, "a correction never waits behind that copy", is not true (`apps/site/offline-worker.js:74` and `:38`, `apps/site/offline.js:14`) | Repaired after this record, with cases that failed first. A page that comes from the copy says that it is one, and from which day: on the cover, in each part, in each chapter and at the foot of the emergency panel. The guide itself always gives the network four seconds. "Saved" shows only when the copy has the text of the screen. The rule in `apps/survival-kit/CLAUDE.md` now says that an old text can show, and when |
| Nobody can take the worker away with what is here. The recipe is a sentence in `apps/site/README.md`. There is no file for it, no test, and no entry in `ops/runbooks.md`. A revert of this change, as step 4 of "The public site is wrong or down" says, removes `sw.js`, and then the old worker stays. In the stand-in, after such a revert, a slow or lost connection still shows the old guide, and no later correction gets into that copy. The recipe also does not say that `offline.js` has to go, because it registers the worker again at each visit | Repaired after this record, with cases that failed first. `"offline": false` in `apps/site/site.json` publishes `apps/site/offline-remove.js` as `sw.js`, and leaves `offline.js` out. `ops/runbooks.md` has the recipe "The saved copy of the survival guide does harm", and it says that a revert must use it |
| Noche de los Museos and Córdoba Cultural: when `streets.js` does not arrive and Leaflet does, the script of the page stops with "B is not defined". The agenda, the walks and the lists do not come, and no message shows. Before this change the streets were in the page. Without Leaflet both pages still work on purpose (`apps/site/build.js:120`) | Repaired after this record, with cases that failed first. Without the streets both pages do what they do without Leaflet, in both languages |
| `site.yml`: `intent-on-failure` runs on `failure()`. A build at its 15 minutes or a deploy at its 10 minutes is cancelled and not failed, as the comment on the job `live` says. Then no issue opens, and the site stays the one from before. That is the case that the job is for. `full-tests.yml` has a result job for it (`.github/workflows/site.yml:78`) | Repaired after this record, with cases that failed first. The job runs when one of the three has a result other than success, and the run is not cancelled. The issue names the step that was stopped. The condition and the script were run with made-up results, and not on GitHub |

## Smaller findings
- Repaired after this record: the Spanish guide stays, and says that the English one is not saved. The page still remembers English, so it asks for it again when there is a connection. The finding was: without a connection, a press on "English" takes the guide away from a person who has only the Spanish copy. The page says "Could not open", and it also remembers English for the next time.
- Repaired after this record for 429, and open for 403: an answer of 429 or 403 from the server shows in place of a whole copy. Only 500 and above count as a failure (`apps/site/offline-worker.js:77`).
- Open: an answer that starts and stops half way shows half a guide, also when the browser has a whole copy. It was like this before the worker, and a reload can have the same end.
- Open: `live.js` does not open the guide, `sw.js` or `streets.js`. An old guide at the public address stays green. `sw.js` already has the mark of each file to compare. Closed on 31 December: the job compares each published file (`docs/plan/261231-compare-every-live-file.md`).
- Open: an address such as `#noche-de-los-museos--m-5` has the place of the museum in the list. A new museum in the middle of the list makes an old link open another one.
- Two more, in one line: `live.js` waits as long as a page can stay in a cache, so a slow cache can still give a false alarm, and an address of another part of the project that is open leaves one press of Back with nothing to see, as before.

## What was tried and held
- **The worker, on a correction.** With an answer in time the new text shows at once. The new copy replaces the old one, and only the changed file travels. A publish that arrives in part does not start. A copy that stops half way never says "saved", and a visit repairs it.
- **The worker, on the rest of the site.** It answers only for the files of the guide, the front page and three short addresses. The other projects, the pictures, a POST and the database go past it. A page that was removed (404) does not come back from the copy. A mistake in the storage falls back to the network.
- **The emergency panel.** Its code did not change. Its script is inside the page of the guide, so the copy has it, and the page needs no other file for it.
- **An `sw.js` that removes itself.** One written for this review left no copy and called for its own removal, in the stand-in.
- **The other language and the card.** With the guide open in the other language, also with a chapter open, the card opens the family plan. The finding of `docs/reviews/261229-quick-fixes.md` is repaired.
- **Addresses.** Fifteen addresses were opened as a reload, some of them broken. A slide, a chapter and a tool open again. The page adds no step to the history. Back finds a project that waited, with no new start, and a project behind another one does not change the address.
- **What a person types.** A name with a space, a phone link and a long text do not get into the address. One short word or a number would pass, so the rule depends on each project. A search in all of them found only names of screens.
- **The look at the live site.** It ran with no packages against a build on this computer, and named the right commit. One issue is open at a time, and each failed run adds one comment, so a fault that stays does not write by itself.

## The five questions
1. *What else does the same thing?* The slow network and the full storage above are two other ways to an old text.
2. *What happens when it breaks?* The maps, the half answer and the other language above.
3. *Who does the next step?* Nobody, for a job at its time limit and for the removal of the worker. Both are above.
4. *Who could this text hurt?* No step, amount or number of the guide changed. A person can read the step from before a correction and not know it.
5. *Is the known limit still a hole?* The four seconds are written down. That the person does not see it is not.

## Checks
- `npm run check`: 44 of 45 pass. `check:hooks` has two cases that need the lint, and this machine lacks a package of it. With a clock 400 days ahead the result is the same.
- `node tools/project.js` passes for the survival kit, Noche de los Museos, AugenLoop and Córdoba Cultural.
- `node build.js` prints `(5 packs checked)`.

## Not read and not tried
- `npm run lint`: it did not start, for the same package.
- Any browser: `npm run test:site`, `npm run test:portfolio` and `npm run test:quality`. So a real worker, Safari, flight mode, a real Back and a real reload were not seen.
- The workflow on GitHub, its cache, and "Re-run all jobs" of an older run.
- The pictures: their sizes and weights were checked by the script, and nobody looked at them.
- The new cases on the source of before.
- Any repair that comes after this record.

Findings: important=4 nit=7 (nits shown: 5)
