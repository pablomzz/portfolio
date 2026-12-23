# Version log

## v243, text correction (2026-12-23 Córdoba)
- Sync: six texts were changed in the live page of v243, and nothing else. Published at the canonical URL as `index.html` (SHA-256 `7fa9bffe…`), and read back with the same hash.
- Change: one library note, two coaches of the board, one line of the stakeholders and the introduction of Change fit any reader now. The ids, links and minutes are the same.
- Not published: the newer look of `apps/kit/`, from the UX pass of 23 December. The source has it, and the live page does not, until the owner approves it.
- The owner approved this publish in the project chat on 23 December: "Update both pages".
- Rollback copy: the page before it was saved. The database did not change.

## v243 (2026-12-22 Córdoba)
- Sync: `apps/kit/` build of this branch; published at the canonical URL (https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto) as one file, `index.html` (SHA-256 `d6705f35…`). The 34 files in `jobs/` are gone from the page.
- Change: the kit is about learning and planning again. The job search is only in the Job Funnel. A person with a saved board, stars or a CV gets a note on the Overview, with a file to save and a link to the Job Funnel. The page has no new look and no Spanish.
- Intent and plan: `docs/intent/261222-two-languages-one-studio.md` and its plan. The owner chose this publish on 22 December, on the question about pull request #67.
- Tests: `apps/kit/smoke.js` on the build, and again with the live files of the Job Funnel. No visual baseline.
- Rollback copy: the 35 files of v242 were saved before the publish. The database did not change.

## v242 (2026-12-22 Córdoba, live generator 261222.242)
- Sync: src/ and `apps/one-page/` build 261222.242; published at the canonical URL (https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto). Three of the 35 files changed: `index.html` (SHA-256 `623b6543…`), `jobs/cv.js` and `jobs/jobs-look.css`. Each has the hash of the build. The Job Funnel page got the same `cv.js`.
- Change: the fixes from 100 simulated users. Learn opens on the library, small buttons are 24 px, one file field has a label, and three phone layouts fit.
- Intent, spec and plan: as for v241. Pull request: #62, open at the publish; the owner approved the publish first.
- Tests: check, config-evals, the browser smoke tests, the 100 users and the full suites pass on `4ae884e`. After it, only the version number and the history line changed.
- Rollback copy: the three files of v241 were saved before the publish.

## v241 (2026-12-21 Córdoba, live generator 261221.241)
- Sync: src/ and `apps/one-page/` build 261221.241; published at the canonical URL (https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto) as 35 files. Each served file has the hash of the build (`index.html` SHA-256 `866aacab…`).
- Change: the kit and the Job Funnel are one page, with AI transformation and enablement first. The job files hold nothing made for one person. The Job Funnel page has the same clean job files, and a file to move a saved board.
- Contract: 0.2.52 to 0.2.111, with `dictation` and `tts` added for the interviews. The database rules did not change.
- Intent: `docs/intent/261221-one-page.md`. Spec and plan: `docs/spec/261221-one-page.md`, `docs/plan/261221-one-page-build.md`. Pull request: #62, open at the publish; the owner approved the publish first.
- Tests: check, config-evals and the five browser smoke tests pass on `ac47435`. The full suites had not finished at the publish; `src/` had only the changes of #60 and #61, and their full suites pass.
- Rollback copy: the live pages of v240 and of the Job Funnel were saved before the publish. To go back, publish `index.html` of v240 and remove `jobs/`.

## v240 (2026-12-21 Córdoba, live generator 261221.240)
- Sync: src/ builds 261221.240; artifact version 240 published at the canonical URL (https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto), read back: the served file is byte for byte the build (SHA-256 `0b5641e9…`), generator `Reinvention Kit 261221.240`.
- Change: a project selector at the top links the Reinvention Kit and the Job Funnel. The Job Funnel page got its row on the same day.
- Intent: `docs/intent/261221-project-selector.md` (Accepted 261221). Plan: `docs/plan/261221-project-selector.md`.
- Pull request: #59 (merged), then this release PR (#60).
- Tests: all browser suites pass in the Full tests of #60 (`DONE bad=0`). The guard reported 15 views with small pixel differences against main, as each version change does. This session has no browser, so no guard baseline was recorded after the publish.
- Checks: lint, `npm run check`, the build (5 packs checked) and the rollback rehearsal (from `1e08f8d`, generator `261027.239`) pass.
- Rollback copy: v239 is rebuilt from commit `1e08f8d`; the live page of v239 was saved before the publish.

## v237 (2026-10-26 Córdoba, live generator 261026.237)
- Sync: src/ builds 261026.237; artifact version 237 published at the canonical URL (https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto), read back: generator `Reinvention Kit 261026.237`.
- Change: the Ideas board (Settings, owner only) follows the six stages of the AI-native SDLC article: Idea, Plan, Design, Build, Test, Deploy and Maintain. Parked and Dropped sit below. A card names its intent by ref; its intent, spec, plan, incident and PR show the stages it has reached. The board uses the Atlassian design tokens.
- Intent: `docs/intent/261026-ideas-board-pipeline.md` (Accepted 261027 by owner). Spec and plan: `docs/spec/261026-ideas-board-pipeline.md`, `docs/plan/261026-ideas-board-pipeline.md` (Accepted). The files were renamed to 261026 after this release (see the date fix below).
- Pull request: none yet. Branch `builder-7b764fb0`.
- Tests: 52 of 53 suites pass. The one failure, `part-start-words-verify`, depends on today's date (it expects the Part 2 warning). Accepted by the owner for this release only. The guard had no baseline before the publish; its baseline (160 views, 0 page errors) was recorded after it.
- Checks: lint, `npm run check`, the build (5 packs checked) and the rollback rehearsal (from `822b96a`, generator `261026.236`) pass.
- Rollback copy: v236 is rebuilt from commit `822b96a` (generator `261026.236`); the live page of v236 was saved before the publish.
- Date: the first build of this release was tagged 261027 by mistake (session clock, ahead of Córdoba). It was reverted and rebuilt as 261026.

## v236 (2026-10-26, live generator 261026.236)
- Sync: src/ builds 261026.236; artifact version 236 published at the canonical URL (https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto), read back: generator `Reinvention Kit 261026.236`.
- Change: checkboxes line up on Today and Path. Reading-row checkboxes start at the same left edge as the checklist boxes. On phones and touch screens the checklist boxes are 24px, as the reading-row boxes are.
- Intent: `docs/intent/261026-checkbox-row-alignment.md` (Accepted). Spec: `docs/spec/261026-checkbox-row-alignment.md`. Plan: `docs/plan/261026-checkbox-row-alignment.md`.
- Pull request: #40 (merged).
- Tests: 52 of 53 suites pass on the release page. The one failure is the guard: this session had no baseline before the publish, so it reported `no baseline yet`. The baseline (160 views, 0 page errors) was recorded after the publish.
- Checks: lint, `npm run check`, the build (5 packs checked) and the rollback rehearsal (from `66c9d2c`, generator `261026.235`) pass.
- Rollback copy: v235 is rebuilt from commit `66c9d2c` (generator `261026.235`); the live page of v235 was saved before the publish as `live-v235.html` in the scratchpad.

## v232 (2026-10-26, live generator 261026.232)
- Sync: src/ builds 261026.232; artifact version 232 published at the canonical URL (https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto), read back: generator `Reinvention Kit 261026.232`.
- Change: one hour each weekday. Each card plans one hour a week (30, 3, 18, 6, 3 minutes). Week 0, the prep weeks and the closing week are one session of about one hour. Checkpoints take 40 minutes. Today shows today's card first. The views that show all five cards read each card's own store.
- Intent: `docs/intent/261025-one-hour-weekday.md` (Accepted). Spec: `docs/spec/261025-one-hour-weekday.md`. Plan: `docs/plan/261025-one-hour-weekday.md`.
- Pull request: #31 (merged), then this release PR.
- Tests: all 53 browser suites pass on the release page (`tests/run232.out`); the guard had no baseline before the publish, and its baseline (160 views, 0 page errors) was recorded after it.
- Checks: lint, `npm run check` (evals 27/27), the build (5 packs checked) and the rollback rehearsal pass.
- Rollback copy: v231 is rebuilt from commit `d247ea7` (generator `261025.231`); the live page of v231 was saved before the publish.

## v231 (2026-10-25, live generator 261025.231)
- Sync: src/ builds 261025.231; artifact not yet published (the page is out231.html, to be published after the release PR is approved).
- Change: pack taglines, tour lines, role goal lines and card descriptions use the code names. Wording only; no steps change.
- Intent: none: wording only, no change to what a coach does.
- Pull request: none yet. Branch `claude/release-231`.
- Tests: all 46 suites pass on the release page. The nav-more-verify fix (test flag in localStorage) is in the branch.
- Checks: lint, data check, scope map and the build (5 packs checked) pass.

## v230 (2026-10-24, live generator 261024.230)
- Sync: src/ builds 261024.230; artifact version 230 at the canonical URL (https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto).
- Change: each card's first screen shows a two-word code name and a job line. Library, sources and pack titles use the code names. Code names: Engineering Enabler (ai), Team Champion (aen), Atlassian Specialist (atl), Field Consultant (fdpm), Safety Assessor (safety). Pack prose (taglines, tours, role text) still uses the official names; that is open.
- Intent: `docs/intent/261024-card-jobs.md` (Accepted).
- Pull request: #16 (merged) carried the source; #17 (`claude/release-230` to `main`) carries the release commit `b846006` and the test fix `496e552`. #17 was open when this entry was written.
- Tests: `tests/nav-more-verify.js` waits for the sidebar to settle before it reads More (`496e552`). The release run gave 50 passing and one failure in nav-more-verify. After the fix the check passed 15 of 15 runs on v230. A full suite rerun on v230 has not been done.
- Checks: guard baseline recorded for v230 (160 views, 0 page errors). The baseline is kept outside the project.
- Rollback copy: v229 is rebuilt from commit `5c7c62b`. The scratchpad copy from the session was lost.

## v229 (2026-10-24, live generator 261024.229)
- Sync: src/ builds 261024.229; artifact to be published at the canonical URL.
- Change: long sentences on all five pack files split or shortened by JSON path (wording approved in chat). Advisor lists use semicolons. No steps change.
- Intent: none: wording only, no change to what a coach does.
- Pull request: none; committed to `claude/loop-process` as a8ed269 and pushed.
- Tests: tools/check-copy.js (now splits after a closing bracket; baseline empty), and the eight suites that read the changed text: change-flow, demo-mode, expfix, path-trail, safety, shared-more, tbr, weekly-walk. All pass.
- Checks: data check and scope map pass; build prints "(5 packs checked)"; lint passes.

## v228 (2026-10-23, live generator 261023.228)
- Sync: src/ builds 261023.228; artifact version 228 at the canonical URL.
- Change: card 3 (Forward Deployed Consultant) pack, text only. Part 2 Week 8 target now names "the security section of the MCP course" (fdpm pack, week with core target CTX-16).
- Checks: data check passes; build prints "(5 packs checked)"; guard showed pixel-only differences with zero text or DOM diffs (accepted as render noise).
- Git: commit d7d425c on main; pushed.
- Bundle: repacked and restore-checked; sha256 starts 24b5e075 (full hash in claude/kit-source-bundle.txt).

## v227 (2026-10-23, live generator 261023.227)
- Change: card 3 pack, text only. Part 3 Week 3 take-home build line allows a practice feature with a stated scenario when the coach has no AI feature (fdpm pack, week with core target EVL-07).
- Checks: as v228; suites passed with one known flake in nav-more-verify, passed alone.
- Git: commit 9c2cc10 on main; pushed after the commit and publish were approved in chat.

## v226 (2026-10-23)
- Published before the v227 and v228 changes. Record in claude/reinvention-kit-recent.md.

## v224 (2026-10-23, version id 1792768861-ebef)
- Sync: src/ builds 261023.224; live page published at the canonical URL;
  artifact version 224.
- Change: solo wording for four "Before you start" prompts. New key
  `connectSolo` on ai weeks 17 and 19, safety week 4, aen week 1. Helper
  `connText(w)` in `src/app/03-progress.js` picks it in solo mode; used in
  `05-today.js` and `20f-files.js`.
- Checks: lint and scope map pass; data check passes; build prints
  "(5 packs checked)"; 52 suites pass, bad=0; guard identical pixels in 160 views.
- Git: branch `solo-connect-prompts` merged to `main` (merge `553ad37`).
- Bundle: 150 files, 925679 bytes, sha256 d61b02316d9669c1f39d9427eaa070c439bcf523c6f197b05342b47a57eb9d6d;
  uploaded to `claude/kit-source-bundle.txt`; read back and cmp matched.
- Option 3 (solo route for the team gates): no build needed. Part 3 solo
  since v216; Part 2 invite step removed in v219; Part 2 "honest" lines
  already describe a self-review marked as yours.

## v223 (2026-10-23)
- Sync: src/ builds 261023.223; artifact version 223.
- Change: card 1 checkpoints get a solo text (`checkpointSolo`) on weeks
  4, 12, 20, 24, 28, 32, 36; read by `cpText` while the solo journey is on.
- Git: branch `solo-checkpoint-block`, merged to `main` (`8f2fe17`).
- Suites: 51 passed; nav-more-verify flaky in the full run.

## 261023.225 (2026-10-23): solo wording on all five cards
- Sync: src/ builds 261023.225; artifact version 225 (url HxSSYTY4iVv8kg5gsUqmto).
- Change: 101 team, reviewer and panel steps on the five packs get a solo
  version, marked as not reviewed. 33 false matches (client data as a rule,
  conversations, career wording) are left as they were.
- Fix: two new sentences over 25 words shortened (expfix caught them).
- Git: branch `solo-wording-all-cards`, merged to `main` (`d2fcd0a`).
- Suites: all 49 passed on a rebuilt page (run in chunks; the detached runner
  died twice, so the suites ran as background tasks). Guard: 16 differences,
  all read as intended; baseline re-recorded from v225 (160 views).
