# Review: the guardrails also hold in a cloud task

Read on 2 January 2027, at commit 64636f1, against `main`. The change is critical: it touches what stops a push, and the files that say how a change is made.

**Who read it:** one agent of Claude with a fresh context, which did not write the change. It made real pushes from throwaway copies to a repository on the same computer, emptied the new files, and compared the texts with each other. No person has read it.

**The second reading:** the repairs were large, so another fresh agent read them at commit 6e3ae63, and made about 40 pushes. Nobody read the repairs of its own two findings. They have cases.

## Important findings
| Finding | What became of it |
|---|---|
| The check read what was new in the copy, and not what the push sends. A commit that no branch holds, a commit that a second remote has, a key in a commit message, a tag, and a file above 1 MB went out | Fixed in `tools/check-push.js`: it takes from git the list of what the push sends. Each push that the reader made is a case in its self-test |
| The hook can be off in silence: on a branch from before this change, or when the file cannot run. The warning looked only at the setting | The warning looks at the file too, with two cases. Git itself stays silent on an older branch. `docs/building.md` says so |
| The program behind the hook was not on the list of guardrails | Fixed in `tools/hook-guarded.js`, with a case. The list also sees when a file can no longer run |
| Five texts still said the opposite: the page on mistakes, both tours, the guide of the stages and a workflow | Fixed |

## Important findings of the second reading
| Finding | What became of it |
|---|---|
| The check believed the copy about what the remote has. After a change of its address, a key that the private repository had went to the public one | Fixed: the check asks the address itself, and a push stops when the address does not answer. With a case |
| A tag on a tag, and a tag on a file or a folder, went out unread | Fixed: each tag on the way is read, and a tag with no commit behind it stops. With two cases |

## Smaller findings
- Fixed: the check stopped a push that deletes a branch, when another branch had a key.
- Fixed: two texts said that every change is read. A change of the level exploration is not.
- Fixed: a wrong count of incidents, and a count of notes that nobody can check here.
- Fixed: two release texts that said "the hook asks first", and the paths that start the evals of the configuration.
- Not changed: the address of a Claude session in the message of a commit passes. Some older messages on `main` have one. Only the owner of a session can open it.
- Not changed: a binary file, a text in UTF-16 and `package-lock.json` are not read for secrets. The comment in the file says so for the first and the last.
- Not changed: `git push --no-verify` goes around the check. `CLAUDE.md` says never to use it, and GitHub scans each pull request again.

## What was tried and held
- The check stops a key that one commit adds and the next one removes, from a subfolder, from a worktree and in a shallow copy. With no Node.js, the push stops.
- Both eval cases fail when the hook is empty, cannot run, or has nothing behind it.
- In a fresh copy with no packages, 46 of 47 checks passed, and the last one waited for this record. With `CI` set, a missing lint package is still a failure.

Findings: important=6 nit=12 (nits shown: 8)
