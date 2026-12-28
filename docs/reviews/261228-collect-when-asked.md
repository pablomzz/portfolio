# Review: the refresh collects late postings itself

Read on 28 December 2026, before the pull request.

**Who read it:** one session of Claude with a fresh context, which did not write the change. It ran the self-test, sent a made-up harvest of 2 MB through a log, tried a made-up GitHub that fails, and read what every script prints. No person has read it. The repairs were made and tested by the session that wrote the change, and nobody read those again.

## Important findings
| Finding | What became of it |
|---|---|
| One failed look at GitHub ended the program, and the only key with it. A finished collection was then lost | Fixed: it looks again until the time is over, and never starts a second run. A test has a GitHub that fails once |
| `refresh/jobs.md` did not say to run it in the background, so a shell with a time limit could end it | Fixed: the step says so, and why |

## Small findings
- Fixed: the run was guessed by its time. Now its name holds the public key of the start. A bad key fails before the collection and not after it. Only a check value of full length counts. An error of a job site shows only its kind in the log. The text about the key in `refresh/README.md` is right.
- Not changed: "saved as run-" and a number names the collection and not the file. The refresh compares that name with its last one.

## What it found in order
No posting and no private key reaches the repository, the log, a saved file or a summary. A new key and salt each time make the closing safe. Only a person with the right to write here can start the job, and with their own key they get public postings that the script gives to anyone.

## Not read and not tried
A real start: that is possible only once the workflow is on main. The job sites themselves.

Findings: important=2 nit=6
