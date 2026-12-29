# Plan: smaller pictures, and a survival guide that opens without a connection

## Intent
none: two repairs from the portfolio review of 29 December 2026, asked by the owner ("smaller pictures, and a guide that works offline"). No coach-facing file of the kit changes.

## Spec
1. **Pictures.** The first slide and its neighbour load 571 KB of pictures of 1440 by 900 pixels, and show most of them small. Each picture gets two WebP files, 720 and 1440 pixels wide, and the browser takes the one that fits. The picture of the slide beside comes after the first screen. The JPEG stays for a shared link and as the source of the two.
2. **Where the small files are made.** `apps/portfolio/pictures.js` makes them in the browser that takes the pictures, and they are committed. The build runs on GitHub with Node and the packages of this repository, and none of them writes WebP. A new package would only make at each build what changes a few times a year.
3. **Weight.** The build stops when a small picture is missing, is older than its JPEG, or is heavier than its limit, and when the cards of the first slide are too heavy together.
4. **The guide without a connection,** on the site of `apps/site/` only. After one visit to the guide, a service worker keeps that language of the guide, the front page around it and the short addresses. The network goes first, always. The kept copy shows only when there is no answer, or none in four seconds. A new publish has a new version, takes a whole new copy, and removes the old one. A file counts only when its bytes are the ones of the publish.
5. **What the page says.** "About this guide" says that the guide is saved, in both languages, only after the worker found each file of it. The page on claude.ai does not change.
6. **One map.** The two map projects hold the same streets (1 MB) in four pages. On the site they read one file.

Skills: none
Prompt: "smaller pictures, and a guide that works offline"

## Files to change, in order
1. `apps/portfolio/small.js` (new), `apps/portfolio/pictures.js`, `apps/portfolio/pictures/`
2. `apps/portfolio/build.js`, `apps/portfolio/start.js`, `apps/portfolio/page.html`
3. `apps/portfolio/smoke.js`, `apps/quality-smoke.js`
4. `apps/site/offline-test.js`, `apps/site/offline-worker.js`, `apps/site/offline.js`, `apps/site/build.js`, `apps/site/smoke.js`
5. `package.json`, `ops/projects.json`, `tools/check-all.js`, `docs/building.md`
6. `apps/portfolio/README.md`, `apps/site/README.md`, `apps/survival-kit/CLAUDE.md`, `docs/project/loop-learnings.md`

## Risk and the test that covers it
- Risk: a corrected safety text stays behind an old copy. Test: `apps/site/offline-test.js` publishes a new text and asks for it with a connection, without one, and with a slow one.
- Risk: the page says "saved" and a file is missing. Test: the same file takes one away, changes one, and fills the storage.
- Risk: the worker changes another project or a request to the database. Test: it answers only for the files of the guide.
- Risk: a picture is not sharp. Test: none, a person looks at the slides on a phone and on a computer.
- Test: `npm run check:pictures` and `npm run check:offline` fail before the change. `npm run test:site`, `npm run test:portfolio` and `npm run test:quality` run in a browser.
- Removed callers: none

## Not in this change
Loading the chapters of the guide one by one: a chapter could be missing when a person needs it. New pictures. A publish on claude.ai.

## How we will know
- Leading measure (read during the change): the pictures of the first screen, in KB, before and after.
- Lagging measure (read after the change lands): a person opens the guide on a phone in flight mode.

## Status
Proposed
