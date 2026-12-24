# Review: one weekly refresh for every project

Read on 24 December 2026, before the pull request.

**Who read it:** one session of Claude with a fresh context, which did not write the change. No person has read it. It got the branch, `REVIEW.md` and a list of risks, and ran the scripts with broken inputs. The repairs below were tested by the session that made them, and nobody else has read them.

## Important findings
| Finding | What became of it |
|---|---|
| A pull request from a copy of this repository, with a branch that has the name `main`, could give the links of the week | Fixed in `refresh/links.js`: only a scheduled run, or one by hand, of this repository counts. A case covers it |
| A known finding hid every later one of the same project | Fixed in `refresh/weekly.js`: a finding carries a mark of its files, and it is new again when they change. A case covers it |
| Links that gave no answer were not reported, and an old gone link counted as solved | Fixed: such a link stays known, and a project whose links mostly gave no answer is "not checked". Two cases cover it |
| A failed run on Sunday was replaced by the result of the week before, and one silent site could use up the time of the run | Fixed: a failed run is an error, a result older than three days does not count, and a site gets no more calls after three with no answer. Two cases cover it |
| A gone link that opens in another way was forgotten for good | Fixed: `open.txt` names it, and the report asks for a new look after four weeks. A case covers it |

## Small findings
- Fixed: five projects with no outside link said "not checked" each week. A broken file stopped the whole report. A site that asked for fewer requests got more. Two addresses were not found. The good news steps took an item out without a second look. The documents said that the check covers the links that are only in the kit's database. The self-test needed Node 21.

## What the reader could not check
A real run of the workflow on `main`, the setting for pull requests from other people, the live pages, and the private repository.

Findings: important=5 nit=7 (nits shown: 7)
