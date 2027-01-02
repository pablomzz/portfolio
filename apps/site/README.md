# The site

`node apps/site/build.js <new folder>` builds the pages for GitHub Pages: the front page of `apps/portfolio/` with all its projects. `site.json` names the projects that open here, their short addresses and the reviews database.

- **Three kinds of project.** One that needs nothing from claude.ai opens here, with the ratings box. One in `claude` of `site.json` opens here too, without its Claude parts and without that box. Each button for Claude leads to the same project on claude.ai, and the page says that it needs an account there. The build stops when such a page does not use `PORTFOLIO_CLAUDE`, the link that `inside.js` gives it. Any other one that needs Claude or its database keeps its slide here, says what needs an account (`account` in `apps/projects.json`), and opens on claude.ai. Its files and the job files are never part of the site.
- **The Job Funnel** opens here with the ten made-up jobs of `apps/job-funnel/sample/`, and says so on the board and in each job. `public-jobs.js` reads the finished files at each build, and stops it when a job, a company or a file is not one of those. `funnel-smoke.js` tests the board here.
- **The AI Coach Kit** opens here with its plans, news and Library. Its advisors and example postings are on claude.ai. `kit-smoke.js` tests it here.
- **Saved work stays here.** What a person saves is in the browser, and each of those two pages says so in one line. No button moves it to claude.ai or back: the owner took that out on 1 January 2027. The view `#progress` is only on claude.ai, for the older pages.
- **The way back.** A link to claude.ai carries a mark (`#site--coreuta`), so the page there leads back here. A new kind of link needs a claude.ai page that knows it, so publish that page before the merge.
- **One list.** Both pages are built from `apps/projects.json`. The build stops when a new project could open here and has no place in `site.json`.
- **Short addresses.** `vaiven/` leads to the project in the page. `vaiven/es/` and `vaiven/en/` also choose the language, and `es/` and `en/` do it for the front page. They exist for shared links: LinkedIn and others run no script, and read the title, the line and the picture there.
- **A wrong address** shows `404.html`, which `build.js` makes: the projects in the language of the person. A short name works after the # too, as in `#museos`.
- **The picture of a shared link** is `share.en.jpg` or `share.es.jpg` (1200 by 627) for the front page, made by `node apps/site/share.js` from the first slide, and the picture of its slide for a project, or the one in `pictures/` when it has one. The build stops when the title or the three projects of the first slide changed and the picture did not. No picture says how many projects there are, so it stays true.
- **Data.** The texts that say "nothing leaves your browser" change here, because a rating does leave it: `SAYS` in `build.js`. The build stops when a page still says the old line.

## The survival guide without a connection

After one visit to the guide, it opens on this site with no connection. `offline-worker.js` becomes `sw.js` in the build, with the list of the files and a version. `offline.js` runs in the guide and says "saved" in "About this guide", only after the worker found each file, with the same text as the page on the screen.

- **The network first, always.** A corrected text shows at once. The copy shows when there is no answer, when the server fails or says that there are too many requests, or when no answer starts in four seconds. After a first long wait the files around the guide wait less, and the guide itself never does.
- **A copy says so.** The page then has a line with the day of the copy, on the cover, in each part, in each chapter and at the foot of the emergency panel. The day is the one when the browser took that copy.
- **The other language.** Without a connection, a language that the browser does not have leads to the one that it has.
- **One whole publish.** Each file counts only when its bytes are the ones of the publish. A new publish takes a whole new copy and removes the old one. When a part has not arrived yet, the old copy stays until the next visit.
- **What is kept:** the language of the guide that a person opened, the front page around it and the short addresses. No other project and no picture. The guide weighs about 1 MB on the way.
- **A new file that the guide needs** goes into the list of `offline()` in `build.js`. `npm run check:offline` fails when the page names a file that is not kept.
- **To take it away,** set `"offline": false` in `site.json`. The build then publishes `offline-remove.js` as `sw.js`. It deletes the copies and removes itself, and no page asks for a worker. Do not revert the change and do not delete the file: without `sw.js` the old worker stays in the browsers that have it. `ops/runbooks.md` has the steps.

The guide on claude.ai has none of this.

`--stand-in` makes a preview whose reviews stay in the browser. `npm run test:site` opens the site in Chromium, in both languages.

The workflow `site.yml` publishes it after each merge to main. The key in `site.json` is the publishable one, and it is public on purpose. The build refuses any other kind.

After each publish, `live.js` opens the public address and says if it is the site of that commit. It finds the commit in `<meta name="site-commit">` of the front page, which only a build in GitHub Actions has. The job also gives it the folder that the run published, and `live.js` compares each file of it with the public one, byte for byte. `ops/runbooks.md` says how to put the last good site back, and how to turn the ratings off.

## Visits

`visits.js` counts a visit to the site and to each project. A project that opens on claude.ai counts when a person presses its button. There is no cookie, and an automated browser does not count.

- One browser on one connection counts once a day for each project. The database keeps a coded mark of the two until the first call of the next day, and then only the number.
- One connection adds ten a day at most, for an office behind one address. So the number is an estimate: a person counts again on another day or another network, and people who share an address and the same kind of phone can count as one. A day ends at midnight UTC.
- The owner reads `visits_total` and `visits_by_day` in the Table Editor of Supabase. From 100 visits on, the foot of the front page shows the total.
