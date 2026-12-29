# Review: Movie picks joins the portfolio, decommissioned

Read on 28 December 2026, before the first push.

**Who read it:** one session of Claude with a fresh context, which did not write the change. It ran the fast checks and tried failing cases on the script of the page. No person has read it. The session that wrote the change made the repairs, and nobody read those again.

## Important findings
| Finding | What became of it |
|---|---|
| A pick that the browser could not save was lost after a change of view, and the warning went away | Fixed: only a write of the board can clear the warning. A case failed before the repair and holds after it |

## Smaller findings
- Fixed: the guard for the private page read only the page. It also reads the notes, the rules and the story.
- Fixed: the notes promised that any deletion can be undone. It is the last one only, and they say so.
- Fixed: the comparison with the private page named no source. The notes say where it comes from.
- Fixed: three Spanish labels did not fit the word "Vos".
- Not changed: saved text that is not whole is replaced at the next change. A draft of a new pick is lost when the person opens an edit.

## Found by the browser tests
- With twelve projects, the names in the bar were cut at 1500 pixels. The bar shows all of them from 1800 pixels, and a list below that. `apps/portfolio/smoke.js` tests that width.

## For the release
- `apps/reviews/visits.sql` has one new name. Until the owner runs it on the live database, visits to this project are not counted.

## Not read and not tried
The picks and the names on the private page: nobody compared them with the invented ones. Safari, a screen reader, a real phone and the live pages.

Findings: important=1 nit=7
