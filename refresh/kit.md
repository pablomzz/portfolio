# The kit refresh

It keeps the Reinvention Kit's news, Library, example postings and event sources current. It writes to the database of the page (slug `894fcdd9-cbf6-491c-9361-45196acad61c`), and never to its code. Then it copies the result to the Live portfolio where each collection has `reinvention-kit-` in front of its name.

| Collection | What a run may do | At most |
|---|---|---|
| `news` | add an item | 5 |
| `resources` | add a Library item | 3 |
| `roles` | change the status of a posting, add a posting | all, and 3 new |
| `checks` | write the result of a check of a Library item | 30 |
| `sources` | set the day an event source was checked | 6 |

All the writes of one run go to the kit's page in one call, and one call takes 50. When a batch has more, check fewer Library items: `check-batch.js` says so.

It deletes nothing, and it does not touch `cohort` or `backlog`.

## Steps

1. Save the five collections with db_list and `as_file`, in a folder `db/`, as `news.txt`, `resources.txt`, `roles.txt`, `checks.txt` and `sources.txt`.
2. Get the collected files. `node refresh/links.js --latest links.json` gives the links. `harvest.json` is the harvest of the jobs part. The refresh also works without them.
3. Print the work list: `node refresh/kit/worklist.js db links.json harvest.json`.
4. **Postings.** `onBoard: true` means open today. `onBoard: false` means closed. Without a value, open the page. A copy that is older than seven days proves nothing: write `unconfirmed`.
5. **Library items.** Open each one, and compare it with its `why`. Read slowly: open the items of one site with others in between, and stop that site at its first "too many requests". An item that you could not read gets no check, and it comes back at the top of the next list. Write `ok: true`, or `ok: false` with a note on what changed. A fetch can give a copy that is weeks old, or leave out a second tab: before you write `ok: false`, look at the page in a browser. An item with `broken: true` is gone: say so, and name where to look.
6. **Event sources.** Open each one, and look for events that are still ahead. Check that the page is in the place that the source names: two cities can share a name. Set `checked` only for a page that you could read today.
7. **News.** Search with the web search in its "extended" mode. The standard mode gives old pages. Look for the last 14 days on: teams that adopt AI agents, Atlassian and Rovo, forward deployed roles, AI safety and evaluations, and AI enablement. Open each page before you use it.
8. **Library.** Look for at most three items for the cards, first for the tracks with few items. Skip a page that mainly sells a product.
9. **New postings.** Only when a card has fewer than two open ones. Take them first from `openPostings` in the work list: those were on the company's own board when the harvest ran. Open the page for `asks`. A posting found anywhere else is `unconfirmed`.
10. Write `batch.json`, and check it: `node refresh/kit/check-batch.js db batch.json writes.json`. The head of that script shows the form. Correct what it names. Never change the script to make an item pass.
11. Send `writes.json` with db_write, in one call, with `shared_live` "public". When it is refused because a version changed, read again and make the batch again, once.
12. Bring the Live portfolio up to date, in English and in Spanish. Copy nothing else, and delete nothing.
    - Save the five collections of both pages again, in two folders, with the file names of step 1.
    - Run `node refresh/kit/portfolio.js <kit folder> <portfolio folder> writes.json`. It writes what to `set`, and `writes.json.missing.json` with each English text that has no Spanish.
    - Write the Spanish in a copy of that file: Spanish of Argentina with "vos", and names, titles and codes as they are. Then run the script again with that file at the end. The list of missing texts must be empty.
    - Send `writes.json` with db_write, at most 50 in one call.
13. Report: what was added, what closed, which links are gone, and what could not be read.

## How the texts read

- Plain English: short sentences of at most 25 words, no contractions, no idioms.
- `why` says what the reader gets from it and what to be careful with. A number from a vendor is a claim, so say whose it is.
- `a` is one small act for this week. `w` finishes the sentence "Come back to it when…".
- The kit is for a coach who works alone. It does not speak of offers, sponsors, pilot teams or a job search.
- Every fact comes from the page that is linked. When the page shows no date, leave `date` out.

- In Spanish, the same short sentences, with "vos". Words that the kit already uses in Spanish are in `apps/languages/texts/reinvention-kit.es.json`: use the same ones.
