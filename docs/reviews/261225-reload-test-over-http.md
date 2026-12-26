# Review: the test of the second role reloads its page over http

Read on 25 December 2026, before the pull request.

**Who read it:** one session of Claude with a fresh context, which did not write the change. It got the branch, the plan and `REVIEW.md`, and ran the code. No person has read it. The session that wrote the change made the corrections below, and nobody else has read them.

## Important findings
| Finding | What became of it |
|---|---|
| The plan, the helper and a commit message said that the whole `localStorage` is empty after the reload. Only the newest write is lost | Fixed in the plan and in `tests/serve.js`, after the writer measured the same: 13 of 761, only the key `rs2.change`. The message of commit db800b8 keeps the wrong cause |
| The record of the review was missing | Fixed: this file |

## Small findings
- Fixed: 0 failures in 400 runs is weak proof for a fault this rare. The plan now names the comparison of the reader: 12 lost of 1164 over `file://`, and 0 of 1162 over http.

## What held
The suite asks the same five questions, with the same steps and waits. It still fails when the kit does not store the second role, and when the kit does not read it back. The helper answers for one page only, on this computer only, and does not keep the test open. The tools that read `tests/` do not take the helper for a suite.

## Not read and not tried
The other browser suites, and why Chromium loses the write.

Findings: important=2 nit=1
