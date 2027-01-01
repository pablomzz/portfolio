# Review: the Job Funnel opens on the site, with made-up jobs only

Read on 1 January 2027, at commit 6c2d45a, against the branch of the AI Coach Kit. The change is critical: the project keeps a CV and the state of each application, and the change touches `ops/projects.json`.

**Who read it:** one agent of Claude with a fresh context, which did not write the change. It read the finished files, put wrong things in them, moved boards between built pages, and used each view in both languages at phone width. No person has read it.

**What it did not read:** the fixes below, which came after this reading. No real phone, no screen reader and no real job file was a part of it.

## Important findings
| Finding | What became of it |
|---|---|
| The board did not read a CV in a PDF on the site, because its reader came from another address | Fixed in `site/index.html`: on the site it uses the copy that the CV view already has. `funnel-smoke.js` reads a PDF in both languages |
| A choice of the Compass, "Experimenting with AI", led to claude.ai, because it has the name of a button of the CV view | Fixed in `site/away.js`. `funnel-smoke.js` presses the choice |
| A CV version for a made-up job went along in the file, with its company | Fixed in `site/move.js`, with a case in `cases.json`. `funnel-smoke.js` looks for a made-up job in the whole file |

## Smaller findings
- Fixed: when the list of jobs did not load, a made-up job could go along in the file.
- Fixed: after 21:00 in Córdoba, a made-up job looked one day younger.
- Fixed: a made-up job asked the person to read its full posting, and it has none.
- Fixed: `apps/site/public-jobs.js` compares the libraries and the list of courses with the repository, and a page may name only known web addresses. Its first lines say what it cannot know.
- Fixed: one long sentence in `docs/building.md`.

## What was tried and held
- The finished files have ten made-up jobs of made-up companies, and nothing of a real person.
- The page for claude.ai has the same job data as before this change, with its links, and never says that a job is made up.
- A real role that comes to the site keeps its title, and is not called made up.
- A file asks first when the board has work, and odd files change nothing.
- No view is wider than a phone, in both languages.

## Not read and not tried
A publish on GitHub and on claude.ai, a real phone, and the real job files of a Monday.

Findings: important=3 nit=5 (nits shown: 5)
