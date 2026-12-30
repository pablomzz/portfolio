# New stories for AI Adoption Signals

`apps/ai-signals/` is a page of news on how teams take up AI. This refresh proposes new stories. It ends in a pull request for the owner, and nothing goes live by itself.

1. Collect candidates from the last two weeks: adoption, results, measurement, skills, change and rules, for engineering teams. The owner's daily digest is a good start.
2. Open each link. Keep a story only when the page says what the summary says, with its day. Drop a source that does not say who measured.
3. Add each story at the top of `source/news.json`, in English and in Spanish, and set `checked` to the day of reading.
4. Give it a `kind`. A company that sells what it measures is `vendor`, even when it calls its work research.
5. Write `says` in our own words, with the number and who it describes. Write `care`: what the number does not show.
6. Write `why` for an AI champion. Add `try` only when one small step follows from the story.
7. Keep a headline honest when it travels alone: it says whose finding it is.
8. Read the headlines and notes as an editor would. No AI that "thinks" or "wants", no hype, and no doom.
9. Write for any reader. Put no private note of the owner and no company data in the repository.
10. Never remove a story and never change its id: a shared link must keep working.
11. Run `node tools/project.js ai-signals`, build the page and open it. Then open the pull request.

The ratings database needs no change for a new story.
