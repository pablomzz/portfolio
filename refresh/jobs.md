# The job refresh

It keeps the job board current: it adds new roles, closes the ones that left their company's board, and drops the ones older than 120 days. The board is in the Live portfolio (slug `1f64b0a1-5412-42db-879a-6aacbc079cbb`, open to everyone). Its files are `jobs-core.json`, `jobs-detail.json` and `companies.json`, in `projects/jobs-data/`. A run reads them there and writes only there: the older address of the Job Funnel leads to the portfolio, and the Reinvention Kit has no job files.

## What it reads, and what it cannot

- `jobs/boards.json` lists 1,149 company boards in nine job systems. `jobs/feeds.py` reads 12 public job sites. `jobs/rules.py` says which titles belong to a role family, and what "open to Argentina" means.
- It does not read LinkedIn, Glassdoor, Indeed or any site that needs a sign-in.
- A role that was also seen on LinkedIn stays until it is 120 days old, because no script can check it there. A role that was seen only on LinkedIn is not in the public files.
- The public files have no rating of a company and no guess about its AI. A company where the owner works or worked has no news there.

## Steps

1. Take a harvest: the file that `python3 refresh/jobs/collect.py harvest.json` made. When the postings of this week did not arrive, make them first: `node refresh/jobs/collect-now.js harvest.json` starts one collection on GitHub and waits for it, about ten minutes and at most 65, so run it in the background and wait until it ends. Only the program that started it can open the result. Do that once, before you report that nothing is new. Stop when the `day` of the harvest is more than 8 days ago, or when `few` is not 0.
2. Save the three job files of the Live portfolio with read_file, one `paths` call for each file, in a folder `page/`, without the folders in their names.
3. Merge: `python3 refresh/jobs/merge.py page harvest.json merged`. It stops by itself when more than a third of the roles would leave. Then stop too, and report.
4. Make the files to publish: `node refresh/jobs/publish-set.js merged set`. It fails when the public files still have something that a public page leaves out. Then stop, and report.
5. Publish the three files of `set/public/` to `projects/jobs-data/` with publish_files, data files only, with the live version as `base_version`. Then read list_files, and compare the hashes with `sha256sum set/public/*`.
6. Report: how many roles are new, closed and dropped, how many are open to Argentina, and which sites refused or changed.

To go back, publish the files from `page/` again.

## The part that only the owner sees

The owner of the Live portfolio sees more roles on the job board, and ratings of companies. They are in the page's database, in the collection `job-funnel-owner`, and in no file. A refresh does not read, write or delete that collection. A role there stops showing when it is older than 120 days.

Put a new set in only when the owner asks for it, and in this order:
1. Read the live rule with db_rules_get. The collection `job-funnel-owner` must say read "owner" and write "owner", and no other rule may name it or a document in it. When it says anything else, stop.
2. Try the rule. Write one made-up document, `job-funnel-owner/try`. Read it with db_get, db_list and db_query as each lower role: view, interact and admin. Each answer must be that nothing is there. Read it as the owner too, because an empty collection proves nothing. Then delete it. When a lower role gets an answer, delete it and stop.
3. `node apps/one-page/owner-data.js <folder with the job files from before the cleaning> <new folder outside this repository>`. It prints counts only, and stops when a private person may be in it.
4. Send the list in `writes.json` with db_write_files, at most 900 KiB in one call. The document `head` goes last. When it exists already, read it first and pass its version.
5. Repeat the reads of step 2 on `head` and on one part. When a lower role gets an answer, delete every document of the collection at once, and tell the owner.
6. Delete the parts of the set before, which `head` does not name any more. Then delete the local folder.

To take the part away, delete every document of the collection. The board then looks the same for everyone. Do this first too before a version of the page goes live that does not declare the rule, for example an older one: the documents would stay there without it.
