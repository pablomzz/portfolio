# Spec: one page for the whole reinvention

## Intent
Link to `docs/intent/261221-one-page.md`. Its Status is Accepted.

## Requirements
1. One page holds the kit and the five job views. Its menu follows the eight steps.
2. Every position of the live Job Funnel is on the page, with the same ids.
3. A person can save their Job Funnel data to one file, and load that file on the new page. The file holds stages, notes, dates, checklists, stars, profile, CV, stories, Compass, Grow plan and the recruiter view.
4. The load asks first when the page already has a board, stars or a CV. A file that is not a Job Funnel data file changes nothing.
5. The kit's own saved data never changes in a load.
6. The old page says where the board is now, and offers the file. The new page offers the load to a person with an empty board.
7. A job view that reloads itself opens again on the view that the menu shows.
8. The kit and the Job Funnel still build and pass their tests alone.
9. The menu has 12 views, the ones a person uses each week. The other views stay on the page, behind a link where they help.
10. A change on one device does not remove a change from another device. A failed read of the account never counts as an empty account.
11. After a load, the board says what arrived, with counts. A removal in the kit can be undone for six seconds, as on the board.
12. The first plans, the menu and the first role fit the first screen, on a computer and on a phone.
13. The page puts AI transformation and enablement first: two plans, and the board's first filter. Everything else is one click away. A role that the person moved or starred always shows.
14. The page for everyone holds nothing that was made for one person: no fit score, reason, gap or stage from a CV, no private contact, and no order that shows the old ranking.

## Design
- `apps/one-page/build.js` stays the one place that joins the two sources. It adds the menu, the views and the texts when it builds, so `src/` and the suites in `tests/` do not change. It stops when a text that it needs is not there exactly once.
- `apps/job-funnel/site/move.js` is new. It adds "Back up or move my data" to the board's menu, with a save and a load. It reads and writes only the names in its two lists: `KEYS` for the browser and `DOCS` for the account.
- The load closes the open job views first, so none of them writes old data over the new data. It writes the browser copy and the account copy, and then reloads the board.
- A loaded part gets the time of the load, so an older copy on another device cannot replace it. A save picks the newer of the browser copy and the account copy.
- The board keeps the last version that both sides agreed on. It then joins the changes of two devices, item by item.
- `move.js` looks at where it runs. Inside the kit's page (`html.one`) an empty board shows the load offer. On the old page it shows the notice that the board moved. Neither is live until the owner publishes it.
- `apps/one-page/page.js` asks the job frame for its functions each time, because the frame can reload. It lends the frame the kit's `downloads` in a form that works from a frame.

## Policies applied
Skills: none
Prompt: "Yes, build it", then "then do a ux/ui pass", "then run 25 agents testing the kit", "run it thru a team of experts in minimalism (less is more)" and "please check what is missing from the job funnel in the reinvention kit", then "trim what is less important, think paretto" and "do something so it is safe to make the kit public (again)"

The texts follow `CONTRIBUTING.md`: 25 words or fewer in a sentence, no contractions, no idioms. The `security` rules apply to the file: names come from a fixed list, sizes have a limit, and the page escapes each value when it shows it.

## Flagged concerns
- **The file holds a CV and notes.** It goes only to the person's own computer. The text beside the button says to keep it private.
- **Account copies.** The page cannot read another page's saved data, so a move without a file is not possible from the page itself.
- **Job files hold one person's data.** The page for everyone takes it out, and a check reads the built page before each publish.

## Out of scope
- The publish of the new page, the notice on the live Job Funnel, and the move of the owner's data. Each waits for the owner's word.
- The weekly job refresh. It is off, and it needs a new target after the publish.
- Changes to `src/` and to the suites in `tests/`.

## Status
Accepted 261221 by owner

The owner accepted the design in chat with "Yes, build it".
