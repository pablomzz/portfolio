# Job Funnel

A board for a job search. It ranks open roles against a CV, tracks each application, and has a CV editor, an interview coach and a growth plan. The live page is a claude.ai artifact: https://claude.ai/artifact/SVMVBfwgqjdJdidkzrJXEm

## What is here

| Path | What it holds |
|---|---|
| `site/` | The code of the page: the board (`index.html`) and its four other views. |
| `site/lib/`, `site/fonts/` | Third-party libraries and fonts. |
| `sample/` | Ten made-up jobs and two made-up companies, for running the page from this repository. |
| `live.json` | The version and the file hashes of the live page when it was last read. |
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

Signing in, saved data and the Claude buttons work only on claude.ai.

## Change it and publish it

On 23 December 2026 the live page got the repairs of rounds 5 and 6, and nothing else. The look and the other changes of this source are only in the portfolio. `live.json` has the hashes of the live files.

1. Compare the live page with `live.json` first. A different hash means that someone changed the live page outside this repository: bring that change in first.
2. Change the code in `site/`, and run the check and the browser test.
3. After the merge, the owner approves the publish. Publish only the changed files from `site/`, with the current version as the base. Leave the data files on the page as they are.
4. Update `live.json` with the new version and hashes.

Before a publish, `node tools/release-ready.js` must say that each check of the commit is green. `node tools/project.js job-funnel` checks this project alone.

A job refresh writes only data files, so it does not touch this folder. Its scripts and steps are in `refresh/jobs/` and `refresh/jobs.md`.

## Move a saved board to another copy of the page

`site/move.js` saves a person's data to one file and loads it on another copy: ⋯, then "Back up my job data". The file holds a CV and notes, so it goes only to the person's own computer. The names that it reads and writes are in its two lists, `KEYS` and `DOCS`. Add each new saved item to its list, or a move leaves it behind.

## Licences of the third-party files

`THIRD-PARTY.md` in the root lists each library and font, and `LICENSES/` has the licence texts.
