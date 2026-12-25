# Plan: the test of the second role reloads its page over http

## Intent
none: a repair of one test. No page and no text of a project changes. The owner was asked if this unreliable test should be fixed, and answered "Yes fix".

## Spec
Written here, because the change is small:
1. `tests/second-role-glossary-verify.js` opens the same built page from `http://127.0.0.1`, and not from `file://`. Its steps, its checks and its waits stay the same.
2. A small helper, `tests/serve.js`, serves that one page on a free port of this computer only. Any other address gets a 404.

The cause: a reload of a `file://` page in Chromium sometimes loses the newest write to `localStorage`. The other keys stay. The kit saved the second role before each reload: in 761 reloads under load, 13 lost it, and each time it was stored just before. Why Chromium does this is not known here.

Skills: none
Prompt: "Yes fix"

## Files to change, in order
1. `docs/plan/261225-reload-test-over-http.md`: this plan.
2. `tests/serve.js`: the helper.
3. `tests/second-role-glossary-verify.js`: the address of the page.
4. `docs/reviews/261225-reload-test-over-http.md`: the record of the review.

## Risk and the test that covers it
- Risk: the test passes for the wrong reason, and no longer sees a value that is not saved. Test: with the save of the second role taken out of a copy of the page, the suite must fail.
- Risk: the fault stays. Test: many reloads under load, over both addresses. The reader of the review lost 12 of 1164 over `file://`, and 0 of 1162 over http. The whole suite failed 1 time in 400 before, which is too rare to prove the repair by itself.
- Removed callers: none

## Not in this change
Version bump, Version history entry, artifact publish and visual baseline: none is needed. The other suites that reload a `file://` page are not changed here, because the owner agreed to one test.

## How we will know
- Leading measure (read during the change): 0 failures in 400 runs.
- Lagging measure (read after the change lands): this suite does not need a second run on a pull request.

## Status
Proposed
