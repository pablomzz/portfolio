# New stories for AI Adoption Signals

`apps/ai-signals/` is a page of news on how teams take up AI. This refresh proposes new stories. It ends in a pull request for the owner, and nothing goes live by itself.

1. Collect candidates from the last two weeks on each hashtag of the page, for engineering teams. The owner's daily digest is a good start.
   Then search each region on its own: Latin America, the US and Canada, EMEA and APAC. The digest does not cover them all.
   Aim for a new story in each. When a region has none that passes the checks, say so in the pull request.
   Search research sites on their own too: arXiv, statistics offices and research institutes.
   Aim for no more stories of sellers than of studies. Say in the pull request how many of each are new.
2. Open each link. Keep a story only when the page says what the summary says, with its day. Drop a source that does not say who measured.
3. Add each story at the top of `source/news.json`, in English and in Spanish, and set `checked` to the day of reading.
4. Give it `jobs`, one to three jobs of an AI champion that the story helps with. The page shows them as hashtags:
   `spread` (#SpreadUse), `support` (#WinSupport), `redesign` (#RedesignWork), `skills` (#BuildSkills), `value` (#ProveValue), `check` (#CheckTheOutput), `rules` (#SetRules) or `people` (#LookAfterPeople).
   Give it a `kind`, for the evidence: `study`, `survey`, `usage` (figures of a product), `opinion` or `policy`. Add `"sells": true` when a company behind the story sells what it reports on.
   Give it a `region` when its source says where its people or rules are: `latam`, `us-canada`, `emea` or `apac`.
   Leave it out for a story about many countries, or one that does not say.
   Give it a `sample`: how many were measured and who they are. A view or a rule says that nothing is measured.
   Give it `behind`: who published it, in one line. Name what a seller sells. Add who paid only when the source names it. Do not guess a stake.
   Take both only from the source, opened again. When the source does not say, write "Not said." and then who ran it, if it says that.
   Add no score of strength.
5. Write `says` in our own words, with the number and who it describes. Write `care`: what the number does not show.
   When the page that we read is not the original, add `original` with the address of the study, if you opened it.
   A source in Spanish has a name that ends in "(in Spanish)". The Spanish page leaves those words out.
6. Write `why` for an AI champion, with no number of the source in it: the page calls it its own view, and the data test stops a number there. Add `try` only when one small step follows from the story.
7. Keep a headline honest when it travels alone: it says whose finding it is.
   It claims no more than the source: exposure to AI is not use of it, and one leader's plan is not the plan of all.
8. Read the headlines and notes as an editor would. No AI that "thinks" or "wants", no hype, and no doom.
9. Write for any reader. Put no private note of the owner and no company data in the repository.
10. Never remove a story and never change its id: a shared link must keep working.
11. Run `node tools/project.js ai-signals`, build the page and open it. Then open the pull request.

The ratings database needs no change for a new story.
