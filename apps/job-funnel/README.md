# Job Funnel

A board for a job search. It ranks open roles against a CV, tracks each application, and has a CV editor, an interview coach and a growth plan. The real list is inside the portfolio on claude.ai: https://claude.ai/artifact/4sqpUW1q4ae99u3Fv3ytgz#job-funnel. To try the board with made-up jobs and no account: https://pablomzz.github.io/portfolio/job-funnel/

## What is here

| Path | What it holds |
|---|---|
| `site/` | The code of the page: the board (`index.html`) and its four other views. |
| `site/lib/`, `site/fonts/` | Third-party libraries and fonts. |
| `sample/` | Ten made-up jobs and two made-up companies, for the site and for running the page from this repository. |
| `live.json` | The version and the file hashes of the last page at the older address. That address leads to the portfolio. |
| `build.js`, `check.js`, `smoke.js` | The build with the made-up jobs, the source check and the browser test. |

## What is not here, on purpose

- **The job list and the company data.** They are large, they change with each refresh, and they come from job sites. Scores are made for one reader's CV, so each reader gets their own in the browser.
- **CVs, stars, notes and application stages.** The page keeps them in the browser and in private storage of the signed-in account.
- **The part that only the owner of the page sees.** More roles, and ratings of companies, are in the page's database, under a rule that refuses everyone else. `apps/one-page/owner-data.js` makes them, and `refresh/jobs.md` has the steps. "View as a visitor" changes the list of the board. A CV or a practice interview that the owner saved for such a role stays in the other views, as everything that a person saves does.
- **A scoring profile.** It belongs to the person who uses the board. `npm run check:private` stops one that enters this repository.

`node apps/job-funnel/check.js` fails when a data file, an email address or a phone number enters `site/`. So this repository holds no personal data from the funnel.

## Run it

```sh
node apps/job-funnel/build.js /tmp/funnel    # a new folder, with the made-up jobs
python3 -m http.server -d /tmp/funnel 8000   # then open http://localhost:8000
npm run check:funnel                         # the source check
npm run test:funnel                          # opens each view in Chromium
```

Signing in and the Claude buttons work only on claude.ai. On the site, `site/away.js` leads each of those buttons there. What a person saves stays in the browser.

A visitor with no CV at hand can try an example CV of a made-up person. The button is there only while the board and the CV view have no CV.

## Change it and publish it

1. Change the code in `site/`, and run the check and the browser test.
2. After the merge, the owner approves the publish. Build the portfolio, and publish only the changed files of `projects/job-funnel/`, with the current version as the base. Leave the data files in `projects/jobs-data/` as they are.

Before a publish, `node tools/release-ready.js` must say that each check of the commit is green. `node tools/project.js job-funnel` checks this project alone.

A job refresh writes only data files, so it does not touch this folder. Its scripts and steps are in `refresh/jobs/` and `refresh/jobs.md`.

## Move a saved board to another copy of the page

`site/move.js` saves a person's data to one file and loads it on another copy: ⋯, then "Back up my job data". The file holds a CV and notes, so it goes only to the person's own computer. The names that it reads and writes are in its two lists, `KEYS` and `DOCS`. Add each new saved item to its list, or a move leaves it behind.

## Licences of the third-party files

`THIRD-PARTY.md` in the root lists each library and font, and `LICENSES/` has the licence texts.
