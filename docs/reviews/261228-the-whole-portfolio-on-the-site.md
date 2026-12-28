# Review: the whole portfolio on its own site

Read on 28 December 2026, before the pull request and before anything was public.

**Who read it:** one session of Claude with a fresh context, which did not write the change. It built the site, used it in Chromium, compared the build of the claude.ai page before and after, and broke the code on purpose to try the tests. No person has read it. The repairs were made and tested by the session that wrote the change, and nobody read those again.

## Important findings
| Finding | What became of it |
|---|---|
| Clarita can show the box in two places, and a tap in one deleted the comment written in the other | Fixed: a tap reads the review as it is now, and the other place shows the change |
| One AugenLoop tool still said in Spanish that nothing is sent to a server | Fixed. The build now stops on more ways to say it |
| The front page still said "nothing sent" about Clarita | Fixed in the story, and the build reads the front page too |
| The test of the site never used the box in the five new projects: three planted mistakes passed | Fixed: it rates each one in both languages, and checks the name that goes out, the contrast, and that the survival guide takes stars only |

## Small findings
- Fixed: "only a review leaves your browser" left out that each page asks for the numbers; the survival guide said that it collects no data; the short address of a language named another address as the main one; the Spanish card had an English picture; a link shared from a project showed the front page.
- Not changed: what a person saved on the site of the first hour does not move to the new place. The table of reviews was empty then.
- Not changed: the page of the 36 questions has no short address of its own any more.
- For the release: the new names go into the real database before the merge, because a rating of a new project needs them.

## Not read and not tried
The real database, GitHub Pages, the real card of LinkedIn, Safari, a screen reader and a real phone.

Findings: important=4 nit=9
