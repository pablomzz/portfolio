# Plan: the handovers between sessions leave the repository

## Intent
none: records only. No page of a project changes.

## Spec
Written here, because the change is small. Eleven notes, `docs/project/handoff-*.md`, told the next session of October 2026 where the last one stopped: branches, folders of one computer and steps for one person. The owner asked on 26 December 2026 to take them out. The records that show how the work is done stay: intents, specs, plans, reviews, incidents and learnings.

- Each item that was open in them has another home here, or it is closed. The open work on the kit is in the findings of the coach panel, with a decision for each theme, and in the `Open` lines of the loop entries.
- Old records keep their words. A plan of October still names the file that it changed. One sentence in `docs/project/README.md` says where such a name leads.
- The Git history keeps the notes. It is not rewritten.

Skills: none
Prompt: none

## Files to change, in order
1. `docs/project/README.md`: the row of the latest handoff becomes the row of the kit's open items.
2. `.claude/rules/kit.md`: the line that sends a session to the newest handoff.
3. `docs/playbook/03-build.md`: the list of the artifacts in the chain.
4. `docs/incidents/261024-reviews-without-an-answer.md`, `docs/project/loop-learnings.md`: two paths that no longer exist, and a new entry.
5. `docs/project/handoff-*.md`: removed.

## Risk and the test that covers it
- Risk: a check or a build reads one of the files. Test: `npm run check`, with `check:loop` red while the old entry names the path.
- Risk: a session no longer finds the open items. Test: `none: no check reads this`. The rule for the kit names the two places.
- Removed callers: none.

## Not in this change
Version bump, Version history entry, publish and visual baseline: none. The Ideas board of the kit lists the names in `docs/plan/`, so its next build shows the name of this plan to the owner.

## How we will know
- Leading measure (read during the change): the build of the page of all ten projects differs in that list only.
- Lagging measure (read after the change lands): the next session on the kit starts from the open items without asking where they are.

## Status
Accepted 261226 by owner
