# Plan: the picture of a shared link, and the README, say what the page says

## Intent
none: a small repair. The owner asked on 2026-12-28 to check that nothing was missed from publishing. The check found two places that kept the old front page.

## Spec
- The picture of a shared link (`apps/site/share.en.jpg`, `share.es.jpg`) says the title of the first slide and shows its three projects. The old one showed other projects and named music and games first.
- A script makes the picture from `apps/portfolio/start.json` and the pictures of the projects, so nobody draws it by hand. `share.json` keeps what it was made from. The build of the site stops when the title or the three projects changed and the picture did not.
- The README leads to the site. A project that needs claude.ai opens there with the mark `#site--`, so a person finds the way back. The four prototypes of 2026-12-28 say so, as the two others do.

Skills: none
Prompt: the request of the owner above

## Files to change, in order
1. `apps/site/build.js`: the check, and the words that describe the picture
2. `apps/site/share.js`, `apps/site/share.json`, `apps/site/share.en.jpg`, `apps/site/share.es.jpg`
3. `apps/site/README.md`, `README.md`

## Risk and the test that covers it
- Risk: a wrong address in the README; a picture that a shared link cannot load.
- Test: the build of the site stops with the old picture and passes with the new one. Each address of the README is asked for once. `npm run test:site` runs in the pull request.
- Removed callers: none

## Not in this change
The description and the website link of the repository on GitHub: they are settings, and the owner changes them or says yes. No publish on claude.ai: nothing of that page changes.

## How we will know
- Leading measure (read during the change): the build of the site stops without the new picture.
- Lagging measure (read after the change lands): a link shared on LinkedIn shows the new picture.

## Status
Proposed
