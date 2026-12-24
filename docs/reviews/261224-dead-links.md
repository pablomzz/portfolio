# Review: repair the links that no longer open

Read on 24 December 2026, before the pull request.

**Who read it:** one session of Claude with a fresh context, which did not write the change. No person has read it. It opened the new pages, compared them with the texts, and ran the checks. The repairs below were made and tested by the session that wrote the change, and nobody else has read them.

## Important findings
| Finding | What became of it |
|---|---|
| The Library item PLR-09 still described the old page. The new page says little about how Systemic Modelling began, and nothing about blame | Fixed in `apps/kit/src/data/10-library.js` and its Spanish pair: the text says what the new page shows |
| The new source for the World Café asks for three or four hours, and the card of the survival guide says one or two | Fixed: the source is now the page of The World Café itself. It has tables of four or five people and three or more rounds of 20 minutes, as the card has. It gives no total time |

## Small findings
- Fixed: the list of places and the file for Google Maps did not say that Talleres stayed closed. The author of BLD-22 read like a job title. The plan counted the links of the map wrong.
- Left: the page for the Escuela Práctica de Medicina is on the official site and has the same activities, but it does not name the school.
- Left: the survival guide says that a CiDi 2 is validated at a service centre or online. No source of the chapter says so. This was so before this change, or was in the page that is gone, which nobody can read now.

## The survival guide
No advice changed. The two new sources of chapter 27 support the online procedure, the meter, the CiDi 2 for benefits, the credit line and the community scheme.

The source for smoked fish changed after this review. The reader had read a stored copy of a page of the Food Standards Agency, and the link check on GitHub then found that page gone. The new source is the page on Listeria of the same agency, on gov.uk. A second session with a fresh context read it. The page says that pregnant people and people with a weak immune system must avoid cold smoked fish, and that cooked smoked fish is safer. It asks older people to be aware of the risk. It gives no advice on fish for babies, so that part of the guide has no source there. Nothing contradicts the guide. Two details stay as they were, for the owner: the page says "steaming hot all the way through", and the guide says "bien cocido". The page also says to use an opened food within two days when its label says nothing.

## What the reader could not check
The two pages of the Faculty of Medicine, which refused its fetch. The session that made the change had read them in a browser. Nobody could read the old pages again.

Findings: important=2 nit=7 (nits shown: 7)
