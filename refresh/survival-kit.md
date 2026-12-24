# The good news of the survival kit

The guide has a list of good news from Córdoba, Argentina, Latin America and the world (`apps/survival-kit/source/news.json`). This refresh proposes new items once a month. It opens a pull request and publishes nothing: the owner reads the texts first.

Each item is a list: `[scope, topic, place, day, title, text, [[source, link], …]]`. The scope is `cba`, `arg`, `lat` or `mun`. `news.js` knows the topics and checks the lengths.

## Steps

1. Get `links.json` as in `weekly.md`. In `bad`, its rows with the list `survival-kit` are links that are gone. Open each one in another way first, as in step 4 of `weekly.md`. An item stays while one of its sources opens. Take the others out: `node refresh/survival-kit/news.js --drop "<title>"`.
2. Look at the newest day in `news.json`. Search from that day on, in Spanish, with the web search in its "extended" mode. Look first in Córdoba, then in Argentina, Latin America and the world.
3. Choose at most eight items. At least two are from Córdoba, when there are two good ones. Open each page before you use it.
4. Write them in `new.json`, then `node refresh/survival-kit/news.js --add new.json`. It checks each item, sorts the list, and updates the count and the month on the page.
5. Write the English of the new items, for the Live portfolio:
   - `node apps/languages/build.js --missing survival-kit en english.json` lists the new texts.
   - Fill the file: short sentences, British spelling, the same numbers. The name of a medium stays, so its value is `null`.
   - `node apps/languages/build.js --add survival-kit en english.json`, then `npm run check:languages`.
6. Run `node apps/check-pages.js`. It says that the page is not the same as the live one, and that is right.
7. Open a pull request with the new items in its text, each with its link. Say in it which other changes wait for the live page, because a publish of the whole page takes them along. To find them, build the page from `main` and compare it with the live one.
8. After the owner merges it and says yes to the publish: build the page with `node apps/survival-kit/build.js <new folder>`, publish `index.html` to the live page, and update `apps/survival-kit/live.json` with a pull request. Then build the Live portfolio with `node apps/portfolio/build.js <new folder>`, and publish only its `projects/survival-kit/index.html` and `projects/survival-kit/en/index.html` to that page.

## What fits

- A fact that already happened: something opened, came back, was won or was built. A promise or a plan is not enough.
- Sources: community, cooperative, public, scientific and independent media.
- No party politics, and no company advertising its own work.
- Spanish of Argentina with inclusive words: "las personas", "la vecindad", "quienes…". No "@", "x" or "e" endings.
- The text says what happened, where and with what number, in at most two sentences. It comes from the linked page only.
- Not a story that the list already has from another site. Search the list for the place and the number first.
