# Plan: a way to write from the end of each story

## Intent
none: the stories of the portfolio. No coach-facing file of the kit changes.

## Spec
The owner asked on 30 December 2026 for a contact link on the "How it was built" pages. A story ended with Open, Next and About me, so a reader had no way to write from there.

- The foot of each story gets "Write to me on LinkedIn", in both languages. It is the address that the front page already links.
- It stands last, as a quiet button, and opens in a new tab.

Skills: none
Prompt: none

## Files to change, in order
1. `apps/portfolio/smoke.js`: the case, which fails first.
2. `apps/portfolio/stories.js`: the link.
3. `apps/portfolio/page.html`: the four buttons stand in one row on a computer.

## Risk and the test that covers it
- Risk: the new button breaks the foot on a small screen, or takes the place of Next.
- Test: `npm run test:portfolio` and `npm run test:site`.
- Removed callers: none.

## Not in this change
No publish of the claude.ai page. The owner asks for it on its own.

## How we will know
- Leading measure (read during the change): the foot of a story at 360 and 1366 pixels, in both languages.
- Lagging measure (read after the change lands): a message that comes from a story.

## Status
Accepted 261230 by owner, PR #86
The owner saw the foot of a story on a computer and on a phone, and said to publish.
