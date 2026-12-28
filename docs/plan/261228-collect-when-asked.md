# Plan: the refresh can collect the job postings itself when they are late

## Intent
none: no page changes. The owner asked on 28 December 2026 to find out why the job board got no new roles, to fix it, and to write down what it taught.

## Spec
Written here, because the change is small:
1. `node refresh/jobs/collect-now.js harvest.json` starts one collection on GitHub's machines, waits for it, and writes the harvest file. It is for a refresh whose postings did not arrive. Nothing starts it on a schedule.
2. The postings never stand in this repository or in its log in a form that anyone can read. Each start makes a new pair of keys in memory. GitHub gets only the public one and closes the harvest with it. The log then holds closed text, and the private key ends with the program that started it.
3. The job has the right to read this repository and nothing else. It needs no secret, writes no file here and installs nothing.
4. A collection that is a dry run, not whole, or closed with another key is an error, and no file is written.
5. `refresh/jobs.md` says: a late or missing harvest is first collected again, and only then reported.

- Security: X25519 for the shared secret, HKDF and AES-256-GCM, all from Node. The key that comes in is checked before use and reaches the script as an environment value, so it is never part of a command.
- Content: plain English.

Skills: none
Prompt: none

## Files to change, in order
1. `refresh/jobs/collect-now.js`: the start, the closing and the opening, with their own test.
2. `.github/workflows/collect-now.yml`: the job.
3. `package.json`, `refresh/README.md`, `refresh/jobs.md`: the test, the table and the step.
4. `docs/project/loop-learnings.md`: what we learned.

## Risk and the test that covers it
- Risk: the postings can be read by others. Test: the closed lines hold no word of the harvest, another key does not open them, and one changed letter is an error.
- Risk: the result of an older run counts as this one. Test: the name of a run holds its key, the run of another start is not taken, and only this start's key opens it.
- Risk: one failed look at GitHub loses a finished collection, because the key ends with the program. Test: a made-up GitHub that fails once, and the harvest still comes.
- Risk: the job starts by itself. Test: the workflow has no schedule and no pull request event; `check:signals` compares every schedule with its list.
- Removed callers: none.

## Not in this change
Version bump, Version history entry, publish and visual baseline: none.

## How we will know
- Leading measure (read during the change): the self-test passes, and one real start gives about as many postings as the last collection.
- Lagging measure (read after the change lands): no refresh reports "nothing new" because a collection was late.

## Status
Proposed
