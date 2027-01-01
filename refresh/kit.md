# The kit refresh

It keeps the AI Coach Kit's news, Library, example postings and event sources current. It writes in two places:

- **A pull request**, for the news, the Library items and the check dates. They are files in `apps/kit/content/`, and both addresses of the kit show them after the owner says "Publish".
- **The database of the Live portfolio** (slug `1f64b0a1-5412-42db-879a-6aacbc079cbb`), for the example postings and the event sources. Job data never enters this repository. There each collection has `reinvention-kit-` in front of its name, the id that the kit had before: `roles` is `reinvention-kit-roles`.

A run never changes the code of the kit. The older address of the kit leads to the portfolio, and a run leaves its database alone.

| List | Where | What a run may do | At most |
|---|---|---|---|
| `news` | file | add an item | 5 |
| `resources` | file | add a Library item | 3 |
| `checks` | file | write the result of a check of a Library item | 30 |
| `roles` | database | change the status of a posting, add a posting | all, and 3 new |
| `sources` | database | set the day an event source was checked | 6 |

One run has at most 50 writes. When a batch has more, check fewer Library items: `check-batch.js` says so.

It deletes nothing, and it does not touch `cohort` or `backlog`. The collections `news`, `resources` and `checks` of the database are from before, and a run does not write to them.

## Steps

1. Look for an open pull request of the week before, from a branch that starts with `claude/kit-news-`. When there is one, work on its branch, so the owner has one pull request to read. Then save `reinvention-kit-roles` and `reinvention-kit-sources` with db_list and `as_file`, in a folder `db/`, as `roles.txt` and `sources.txt`. `node refresh/kit/files.js --out db` puts the three lists of the files beside them.
2. Get the collected files. `node refresh/links.js --latest links.json` gives the links. `harvest.json` is the harvest of the jobs part. The refresh also works without them.
3. Print the work list: `node refresh/kit/worklist.js db links.json harvest.json`.
4. **Postings.** `onBoard: true` means open today. `onBoard: false` means closed. Without a value, open the page. A copy that is older than seven days proves nothing: write `unconfirmed`.
5. **Library items.** Open each one, and compare it with its `why`. Read slowly: open the items of one site with others in between, and stop that site at its first "too many requests". An item that you could not read gets no check, and it comes back at the top of the next list. Write `ok: true`, or `ok: false` with a note on what changed. A fetch can give a copy that is weeks old, or leave out a second tab: before you write `ok: false`, look at the page in a browser. An item with `broken: true` is gone: say so, and name where to look.
6. **Event sources.** Open each one, and look for events that are still ahead. Check that the page is in the place that the source names: two cities can share a name. Set `checked` only for a page that you could read today.
7. **News.** Search with the web search in its "extended" mode. The standard mode gives old pages. Look for the last 14 days on: teams that adopt AI agents, Atlassian and Rovo, forward deployed roles, AI safety and evaluations, and AI enablement. Open each page before you use it.
8. **Library.** Look for at most three items for the cards, first for the tracks with few items. Skip a page that mainly sells a product.
9. **New postings.** Only when a card has fewer than two open ones. Take them first from `openPostings` in the work list: those were on the company's own board when the harvest ran. Open the page for `asks`. A posting found anywhere else is `unconfirmed`.
10. Write `batch.json`, and check it: `node refresh/kit/check-batch.js db batch.json checked.json`. The head of that script shows the form. Correct what it names. Never change the script to make an item pass.
11. Add the Spanish, because the portfolio shows the kit in two languages.
    - Run `node refresh/kit/portfolio.js db checked.json writes.json`. It writes the list for the portfolio, and `writes.json.missing.json` with each English text that has no Spanish.
    - Write the Spanish in a copy of that file: Spanish of Argentina with "vos", and names, titles and codes as they are. Then run the script again with that file at the end. The list of missing texts must be empty.
12. Put the writes in their two places: `node refresh/kit/files.js --in writes.json rest.json`. It changes the files, and `rest.json` has the writes for the database. It stops at news about jobs, at a link to a posting and at an email address: take that item out of the batch.
13. Send `rest.json` with db_write, in one call, with `shared_live` "public". When it is refused because a version changed, read again and make the batch again, once. Then read the changed documents back.
14. When a file changed: `npm run check`, a commit `chore(kit): news and checks of <day>` on the branch `claude/kit-news-<day>`, and a pull request, which runs the tests in a browser. Its text lists each new item with its link, and each item whose page changed. Never merge it: the owner says "Publish", and that covers the merge, the site and the claude.ai copy.
15. Report: the titles that wait for "Publish", what closed, which links are gone, and what could not be read.

## How the texts read

- Plain English: short sentences of at most 25 words, no contractions, no idioms.
- `why` says what the reader gets from it and what to be careful with. A number from a vendor is a claim, so say whose it is.
- `a` is one small act for this week. `w` finishes the sentence "Come back to it when…".
- The kit is for a coach who works alone. It does not speak of offers, sponsors, pilot teams or a job search.
- Every fact comes from the page that is linked. When the page shows no date, leave `date` out.

- In Spanish, the same short sentences, with "vos". Words that the kit already uses in Spanish are in `apps/languages/texts/ai-coach-kit.es.json`: use the same ones.
