# Review: the kit's folder and the front page

Read on 23 December 2026 (Córdoba), before the pull requests, by a Claude session that saw none of the work. A person has not read them yet.

**What it did:** it built every page on both sides and compared them. It planted changes in `apps/kit/src/` and watched each guard. It read the old README against the three new files, line by line.

**The verdict:** no blocker. No guard lost sight of the kit, and the pages differ only in the list of document names, but for one comment in the older joint page.

| | Finding | What became of it |
|---|---|---|
| 1 | The description in `package.json` still said that the kit is at the root | Repaired |
| 2 | A measure counted only fixes in the new folder | Repaired. It reads both |
| 3 | The front page said "in English and Spanish", and each public page has one language | Repaired in the second pull request |
| 4 | The release steps publish the page of the root `build.js`, and the public page comes from `apps/kit/build.js` since v243 | Repaired in the second pull request, in the three places that say it |
| 5 | "Each safety text names its source" said more than the guide does | Repaired in the second pull request |
| 6 | Smaller ones: wrong counts, a night that is over, words that no longer fit the split manual | Repaired in the second pull request |

**Not checked:** the browser suites, which run on the pull request, and the pages on the web.
