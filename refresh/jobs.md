# The job refresh

It keeps the job board current: it adds new roles, closes the ones that left their company's board, and drops the ones older than 120 days. One harvest feeds the Job Funnel and the Live portfolio. The Reinvention Kit page has no job files since 23 December 2026, so a run leaves it alone.

| Page | Slug | Its job files | Who can open it |
|---|---|---|---|
| Job Funnel | `ce69eabe-1988-4d44-a035-d23dcabc766e` | `jobs-core.json`, `jobs-detail.json`, `companies.json` | everyone |
| Live portfolio | not written here | the same three names in `projects/jobs-data/` | the owner, until the owner shares it |

## What it reads, and what it cannot

- `jobs/boards.json` lists 1,149 company boards in nine job systems. `jobs/feeds.py` reads 12 public job sites. `jobs/rules.py` says which titles belong to a role family, and what "open to Argentina" means.
- It does not read LinkedIn, Glassdoor, Indeed or any site that needs a sign-in.
- A role that came from LinkedIn cannot be checked by script. It stays until it is 120 days old.

## Steps

1. Get the harvest, in the private repository: `git fetch origin refresh-data && git show origin/refresh-data:harvest.json > harvest.json`. Stop when its `day` is more than 8 days ago, or when `few` is not 0.
2. Save the three job files of the Job Funnel page with read_file, one `paths` call for each file, in a folder `page/`.
3. Merge: `python3 refresh/jobs/merge.py page harvest.json merged`. It stops by itself when more than a third of the roles would leave. Then stop too, and report.
4. Make the files to publish: `node refresh/jobs/publish-set.js merged set`. It fails when something personal is left in the public files. Then stop, and report.
5. Publish `set/public/` with publish_files to the two pages in the table, data files only, with the live version as `base_version`. Then read list_files, and compare the hashes with `sha256sum set/public/*`.
6. Report: how many roles are new, closed and dropped, how many are open to Argentina, and which sites refused or changed.

To go back, publish the files from `page/` again.
