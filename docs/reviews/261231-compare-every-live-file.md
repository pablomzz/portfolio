# Review: the job after a publish reads every file

Read on 31 December 2026, at commit 3462b72, against `main`. The change is critical: it touches `.github/workflows/site.yml`.

**Who read it:** one agent of Claude with a fresh context, which did not write the change. It ran the script against servers on its own computer and broke the code to see which cases notice. It built the site with other time zones, dates and versions of node. No person has read it.

**What it did not read:** the fixes below, which came after this reading. Nobody has run this job on GitHub or asked the public address with it.

## Important findings
| Finding | What became of it |
|---|---|
| An old page at a folder address stayed green, because the script asked for the start page of the folder by its file name | Fixed in `apps/site/live.js`: it asks the folder address, with a case in the self-test |
| The self-test did not run the command of the job. The script could compare nothing, or always pass, and each case passed | Fixed: cases run the command with a right and a wrong site, change one byte, and read the job in `site.yml` |
| A site that does not answer could take the job past its time limit, and the log named no address | Fixed: no request starts after the waiting time and one minute, with a case. The job limit is 16 minutes |
| The runbook said that a red `live` job means a wrong public page | Fixed in `ops/runbooks.md` |

It also proposed to compare with the folder that the run published, and not to build a second time. Done: the job takes that folder, so it has no install and no build.

## Smaller findings
- Fixed: the script waited as long as a page can stay in a cache. It now waits twelve minutes.
- Fixed in part: many requests to a site that stays wrong. It now waits longer between rounds when many addresses are wrong. It does not read `Retry-After`.
- Not changed: the type of a file is not compared. GitHub Pages takes it from the file name.
- Fixed: one wrong front page was counted twice.
- Fixed: `docs/reviews/261229-under-the-hood.md` says that its open point on the guide is closed.

## What was tried and held
- A second build had the same bytes. No file name needs care, and no file is hidden or a link.
- A right site takes one round of requests.
- The job `live` can only read the repository. The rights to publish and to write issues stay in other jobs.
- The issue job still opens an issue for each bad end of the three jobs.

## Not read and not tried
The public address and its cache, a run on GitHub, lint, the browser tests and the code of the actions.

Findings: important=4 nit=5 (nits shown: 5)
