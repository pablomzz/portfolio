# Job Funnel

A board that ranks open roles against a CV and tracks each application. A mistake loses the state of a job search, shows private data, or sends a person to a bad link.

## Must hold
- Both languages hide the same roles that are out of reach. `ELIGS`, `ASKED`, `CATS`, `UMB` and `TAX` hold the words that the board compares, and a new one goes there. Check: `each word that the board gives to a role by itself is in ELIGS, which a translation leaves alone`
- No data file, email address or phone number is in `site/`. The roles and ratings that only the owner of the page sees are in the database, under a rule that refuses everyone else, and the board asks for them only after claude.ai says that the owner is there. Check: `node apps/job-funnel/check.js`, `node apps/one-page/owner-data.js --self-test`, `node apps/job-funnel/owner-check.js`, `the button shows the board as a visitor sees it, and back: no role of the owner's part, no rating, and a saved stage or note comes back`, `npm run test:portfolio`. No check finds the name of a person or a company, so the reviewer looks.
- The site has only the made-up jobs of `sample/`, and the page says that they are made up. They never go along in a backup file. Check: `node apps/site/public-jobs.js --self-test`, `a made-up job does not leave its page, and a real role does`
- A posting opens only a web address, and its words never become code. Check: `a link that is not a web address never opens`, `words of a posting or a note never become code in the page`
- While the page is open, a change here and one from another device both stay. The first load joins the board of this browser with the one of the account, and what a person removed stays removed. Check: `a change on another device and a change here both stay`, `the first load keeps the moves of this browser and the ones of the account`, `the first load takes the newest move of a role with its own dates, keeps the day of the application, and joins two notes`, `what the person removed stays removed at the next visit, on this device and on the other one`, `the first load joins the board of a browser that was never signed in with the one of the account`, `the last star or stage that the person removed with no connection stays removed`, `a save that did not arrive does not count as one, so the next visit still joins the two boards`
- A save in one tab reaches the other tabs of the browser, in each view. Check: `a CV that the person changes in one tab stays when the person goes on in another tab`, and the same for a story, a choice in the Compass and a plan
- The board says when the browser refuses to keep it, and the backup file then holds what is on the screen. Check: `the board says so when this browser keeps nothing, and the line goes away when it keeps again or the account has the board`, `the file with the job data has the moves that this browser refused to keep`
- What a person types in the open panel, and a note that arrives at that moment, both stay. Check: `a note from another device stays when the open panel closes, and does not overwrite what the person types`
- A year of birth or an age is no year of work, and nothing else is taken for one. Check: `a date of birth or an age is no year of work, in each usual form, and the years of work still count`, `years of work after the word tengo, a city of birth or a year on the next line still count`
- Broken data from the account never removes a stage, a star or a note. Check: `broken data from the account removes no stage, star or note`, `a broken board in the account, or one that this browser lost, removes nothing at the first load`
- A role that leaves the job list stays on the board with its title, stage, dates and note, on each device and in the backup file. Check: `a role that left the list stays on the board with its title, its stage and its note, and the person can still move it`, `a stage and a note from before the board kept titles still show, and a line counts them`, `the titles go to the other device and stay there, also after a board that has none`
- A backup file goes in whole, or what was here stays. Check: `a file that does not fit in this browser leaves what was here, and says that it was not loaded`
- An application keeps its day when the role moves on. Check: `the day of an application stays through an interview and a rejection, and the week counts it`
- The advice never says to apply for a weak match, or for a role that cannot hire the person. Check: `the advice goes with the match, and says when a role cannot hire the person, or may not`
- A backup file holds each saved part that the views have today. Check: `a backup file brings back each saved part, takes the newer copy, and refuses a damaged file`
- A title, a company and a place are shown without HTML codes. Check: `a title with an HTML code is shown and found as a person reads it, once and never as code`

## Commands
- `node tools/project.js job-funnel`: the checks of this project, in seconds. `node tools/cases.js apps/job-funnel "<part of a name>"`: one case.
- `node apps/job-funnel/build.js <new folder>`, then `python3 -m http.server -d <that folder> 8000`: the page with made-up jobs.
- `npm run test:funnel`: each view in a browser, and the width of the page between a phone and a computer.

## Before you change it
- The first word of `elig` decides if a role shows (`okElig`). `refresh/jobs/rules.py` writes these words, so change both together.
- `JOBS` is `PUB`, the public roles, and then `myRoles()`, the owner's. `joinRoles` makes it again and clears each cache. `matchOf` keeps its answers in `MT`. Clear it after a change of the CV, the profile or a job.
- `boardTake` joins two boards, at the first load (`syncBoard`) and later. It compares both with `boardBase`, the last board that both sides had. A browser with no saved base cannot know what was removed, so a role, a note or a star of one side stays.
- The panel saves each letter, and closing it saves nothing. After each join `dlgFresh` puts the new note and date in the open panel.
- `jf-role` has the title and company of each role with something saved. `keepRoles` writes it, and `findGone` makes a card for each role that the list lost (`GONE`). They are in `BYID` and not in `JOBS`, so counts, scores and the market see only the list. Use `onBoard()` where a role in play must not be missed.
- Write a part of the board with `put`, not with `localStorage`: it remembers what the browser refused, tries it again, and shows the line `#nokeep`.
- `jf-board-at` gets the time of a copy only after the copy was saved. The same time on both sides means the same board. `jf-board-base` is that base. It is no part of the backup file, because it belongs to one browser.
- The coach, the Compass and Grow still keep only the newer copy of the whole part. The CV sets the other one aside when it had edits.
- A new saved name needs a line in `KEYS` or `DOCS` of `site/move.js`, and in the case for the backup file.
- `apps/one-page/build.js` replaces exact texts of `site/index.html`, for example `const ORIGINAL=true;`. Its build stops when a text is gone.
- A new button that needs Claude goes in the list of `site/away.js`, or it does nothing on the site.
- The cases use stand-ins from `before` in `cases.json`. A function that waits, such as `syncBoard`, runs there without its waiting.
