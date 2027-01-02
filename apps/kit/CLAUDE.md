# AI Coach Kit, its own page

This folder builds the public page of the kit from `apps/kit/src/`, with a shorter menu and the first 90 days. People keep months of progress in it, and a mistake can lose that.

## Must hold
- Each of the five plans has weeks 1 to 36, because ticks are saved by number. Check: `node tests/unit/data-check.js`
- Two readings, cards, skills or steps never share a name, because a tick is saved under it. Check: `each thing that a person ticks has a name of its own`
- A start date that the person picked becomes the Monday on it or after it, and never moves by itself. Check: `a start date that the person picked becomes its Monday, and with one tick or a pick it never moves`
- A tick and logged time are saved, and the person can take them back. The time that a tick added goes with the tick. Check: `taking a tick back also takes its time back after a new visit, and never the person's own time`, `a tick, logged time, a reading and a level are saved, and a tick can be taken back`
- A change that waits to be sent wins over the older copy in the account. Check: `a change that did not reach the account wins over the older copy there`
- A save in one tab reaches the other tabs of the browser before they save. Check: `a tick in one tab stays when the person goes on in another tab, and a reset in one tab stays a reset`
- A list that changed in another tab is drawn again before the person types on, because a box saves by the number of its row. Check: `a row that another tab removed never leaves the words of the person in the row of someone else`
- What the browser refused to keep stays on the screen, and is tried again with each save. Check: `what this browser refused to keep stays on the screen when another tab saves, and the line goes away only when all of it is kept`
- A date that a person types moves the plan only when they leave the box or press Enter. Check: `a date that a person types counts when they leave the box or press Enter, and a pick in the calendar counts at once`
- A person who comes back after months loses nothing, and gets a new start date first. Check: `a person who comes back a year later reads that the twelve weeks are over, with the year, and gets a new start date first`
- A new start date for a part counts in all five plans, and the part that the person reads stays on the screen. Check: `a new start date for Part 1 on Path moves the plan, in the plans whose box names the part too, and Part 1 is never without a date`, `a new date for Part 2 keeps Part 2 on the screen`
- A part with fewer than six weeks of ticks is over and not done, and the person can start it again at once. Check: `a person who did one or two of the twelve weeks is not told that the part is done, and can start again at once`
- Each plan speaks of its own goal and its own skills. Check: `the short name of a skill in the chart comes from the name of that skill, in each of the five plans`, `How it works speaks of the plan that the person chose`
- The Overview asks for no choice, and a first visit has no plan saved for it. Check: `a first visit reads what the kit is, sees an example week, and has no plan saved`
- The page never says that it keeps what the browser refuses to keep. Check: `the page says so when this browser keeps nothing, and does not say that the progress is kept`
- The backup button saves each store. Check: `the backup button saves a file with each store and what the person wrote`
- A plan stays in the browser or the account where the person saved it. On the site the Overview, Today and the advisors say so, and no button moves it (the owner took that out on 1 January 2027). Check: `npm run test:site`
- On the site, each button for the advisors copies its question and leads to claude.ai. Check: `npm run test:site`
- `content/` has only the news, the Library additions and the check dates, and nothing about a job. Check: `node apps/kit/content.js`
- The file for the Job Funnel takes each part of a saved job search. Check: `the file for the Job Funnel takes each part of a saved job search`, `npm run test:kit`

## Commands
- `node tools/project.js ai-coach-kit`: the checks of this project, in seconds.
- `node tools/cases.js apps/kit "<part of a name>"`: one case.
- `node apps/kit/build.js <new folder>`: the public page. Then open its `index.html`.
- `npm run test:kit`: this page in a browser, in a minute. `node tests/pages.js && npm test`: the long suites, on this page too.

## Before you change it
- The page is in `apps/kit/src/`. Here are only its menu (`build.js`), texts (`texts.js`), look (`page.css`) and extra parts (`page.js`).
- `build.js` replaces exact texts of `apps/kit/src/`. An edit in `apps/kit/src/` can stop this build while the root build is fine.
- `build.js` takes the print colors of the dark look from the light block in `src/style1.css`. The build stops when that block is not there.
- `page.js` runs inside the scope of the kit, before the boot part. It adds the store `first90`, which `apps/kit/src/` does not know.
- The page can save a backup and cannot load one. #38 took the loading out, and the message after a backup says so. Loading one is a choice of the owner. `window.PORTFOLIO_CLAUDE` comes from `apps/portfolio/inside.js`, and only on the site.
- `planDate` in `21-events.js` lists the date boxes whose change draws the page again. A new one goes there.
- `apps/one-page/` uses `texts.js` too, without `page.js`. So a name of `page.js`, such as `AWAY`, cannot be in `texts.js`. After a change there, also run `npm run test:one-page`.
- `texts.js` takes out the label for a late check and the way to an empty News. The page of the root `build.js` keeps both.
- A text box needs a `maxlength` that is the number in its `slice` or `norm`. Without it the save cuts words that the person still sees.
- All functions are in one closure. A case runs inside it, with the stand-ins from `before` in `cases.json`.
- `normMain` keeps only the names that it lists. A new part of the main store is lost at the next visit without a line there. `normTrack` does the same for the part of each plan, where `tickTime` lives.
