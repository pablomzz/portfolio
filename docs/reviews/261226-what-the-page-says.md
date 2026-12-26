# Review: what the page says about itself, the job files and the gate

Read on 26 December 2026, before the pull request.

**Who read it:** one session of Claude with a fresh context, which did not write the change. It worked in a copy, compared each sentence about a mistake with its record, ran the real job files through the cleaner and a merge, and tried other ways past the gate. No person has read it. The repairs were made and tested by the session that wrote the change.

## Important findings
| Finding | What became of it |
|---|---|
| "Your text goes to Claude only when you ask it something" left out the import of a CV | Fixed: the text names a CV, and the buttons that send one |
| "It is also saved in a private part" is not so for every account | Fixed: the text says that it can be saved, that it does not work for every account, and to keep a copy |
| Three sentences about mistakes said more than their records | Fixed: the request for a review names no number of changes, the signs are "three times", and the part about how they were found names each one |
| Each refresh moved the day when the news of the companies was checked | Fixed: `refresh/jobs/merge.py` leaves the day as it is, with a test |
| Some names of tools passed the gate in silence | Fixed: a short list says what passes, and all other names ask. Eight new cases |
| The intent said more than it needs | Fixed: it is shorter |

## Small findings
- Fixed: links to a post, and short links of LinkedIn, leave the texts too. A role with no source and a link to LinkedIn stays out. The board says why a company of the owner has no news, also when it was never looked up. The help of the board says that some roles were also seen on LinkedIn.
- Not changed: a person who opens a link in the foot from the fifth slide comes back to the first one.

## Not read and not tried
A browser: the tests on GitHub do that. The page on claude.ai itself, and an account outside the owner's.

Findings: important=6 nit=6
