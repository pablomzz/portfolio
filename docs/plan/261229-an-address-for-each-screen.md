# Plan: an address for each screen

## Intent
none: a repair of a fault that a review of the portfolio found on 29 December 2026. A reload or a shared link lost the screen that was open.

## Spec
- The page reads `#<project>--<part>`, and nothing wrote it. After the change, the address follows the screen of the open project, and the slide of the front page. A reload or a shared link opens that screen.
- The address changes in place (`history.replaceState`), so the button to go back of the browser has the same steps as before.
- `apps/portfolio/inside.js` reads the screen from the address of the project's own page, and tells the portfolio. A project that has no name for a screen there says it with `window.PORTFOLIO_AT`. Alone, or on claude.ai, a project works as before.
- Only a short name of letters, digits, `-` and `_` goes into the address. The names are those of public screens: a walk, a museum, a tool, a chapter. What a person typed, picked or saved never goes in.
- A project that waits behind another one stays as the person left it. An address that the page wrote itself never starts it again.
- A slide has `#projects--<id>`, because `#<id>` opens the project. On the site, a project that opens on claude.ai keeps `#<id>`, which already stops at its slide.
- New names: a museum in Noche de los Museos is `m-` and its number, and a tool of AugenLoop is the name of its page.

Skills: none
Prompt: "do quick fixes and under the hood", after the review of the whole portfolio.

## Files to change, in order
1. `apps/portfolio/address-test.js`, `apps/noche-de-los-museos/cases.json`, `apps/augenloop-toolkit/cases.json`, `apps/survival-kit/cases.json`, `apps/quality-smoke.js`, `package.json`, `tools/check-all.js`: the cases, which fail first
2. `apps/portfolio/address.js`, `apps/portfolio/build.js`, `apps/portfolio/page.html`, `apps/portfolio/inside.js`
3. `apps/noche-de-los-museos/site/index.html`
4. `apps/augenloop-toolkit/source/index.html`
5. `apps/survival-kit/source/app.js`: the two lines that open and close a chapter
6. `apps/portfolio/README.md`: what the addresses are

## Risk and the test that covers it
- Risk: a project that waits behind another one starts again, and loses what a person did not save. Test: `node apps/portfolio/address-test.js` for the rule, and the new stories of `npm run test:quality -- portfolio` in a browser.
- Risk: a text of a person goes into the address. Test: `node apps/portfolio/address-test.js`, with a name, a bill and an address with a query.
- Risk: the button to go back needs one more press. Test: the same stories, which count the steps, and `npm run test:portfolio`.
- Risk: a museum that opens from an address has no way back to the list. Test: `node tools/project.js noche-de-los-museos`.
- Removed callers: none.

## Not in this change
The AI Coach Kit keeps its tab in the browser, so a reload already opens it. A name for each tab changes its source, which needs an accepted intent. The other projects have one screen, or their screen is the work of the person: a bill, a game, a scene, a dinner.

## How we will know
- Leading measure (read during the change): the new cases fail before the change and pass after it.
- Lagging measure (read after the change lands): a link that somebody copies from the address bar opens the same screen for the next person.

## Status
Proposed
