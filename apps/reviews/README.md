# The ratings box

Five stars and an optional comment for any project of the portfolio, with no account. It works on the site of `apps/site/`. The page on claude.ai cannot talk to another address, so it has no box.

| File | What it is |
|---|---|
| `setup.sql` | The table, its rules and the three things that a visitor can do. It runs once in Supabase, and a second run is harmless. |
| `tools.json` | What people can rate, by project. `setup.sql` and `stand-in.js` have the same list. |
| `reviews.js`, `reviews.css` | The box, in both languages. It is only the screen: the database protects itself. |
| `projects/<id>.js` | Where the box goes in one project. The project does not know about it. |
| `stand-in.js` | The same rules in the browser, for a preview and for tests. It never goes to the site. |
| `visits.sql`, `visits-test.sql` | The count of visits of the site, in the same database, and its rules. `apps/site/visits.js` calls it. |
| `test.js`, `test.sql` | The rules on a real Postgres that lives for the run only. The stand-in must give the same answers. |
| `http-test.mjs` | The same questions to the real database, over the internet. The workflow `reviews-live.yml` runs it. |

## Decisions

- AI Adoption Signals asks for a like and a comment on each story, not for stars. Its tools are the stories, by the shape of their id (`n261228-1`, and `n261228-1c` for the comment), so a new story needs no change in the database. Words go to the comment id only.
- Stars count at once. A comment waits until the owner sets `shown` to TRUE. FALSE hides a review and takes its stars out.
- The average shows from five ratings on. In an experiment with 101,281 comments, one first positive vote raised the final ratings by 25% (Muchnik, Aral and Taylor, 2013).
- A comment with a link, an email or a phone is refused.
- One review for each tool and browser. A random key in that browser changes it or deletes it, and the database has only its hash.
- The address of a visitor is never in a table. A hash of it with a secret of the day counts the writes of that day: 20 for a tool, 40 for all tools, and 2,000 for all visitors. The first call of the next day deletes them.
- A changed comment gets a new row, so an approval of the old text cannot publish the new one. A hidden review stays hidden when its text changes. Its author can delete it, and then start again.
- `read_reviews` also says how many comments wait, and nothing about them. The workflow `reviews-awake.yml` shows that number.
- Ocho minutos and Hace mucho never ask for stars at the end: a person may have just talked about something that hurts.
- The survival guide takes stars only, at the end of "About this guide", and never asks: a person may open it in an emergency. Clarita asks once, after the summary is sent. Tanteo asks when a game ends.
- There is no bot check. The limits and the approval hold a small site. If somebody fakes stars, Cloudflare Turnstile in front of `leave_review` is the next step.

## Add a project

1. Add its tools to `tools.json`, `setup.sql` and `stand-in.js`, and run `setup.sql` again.
2. Write `projects/<id>.js`: it calls `Reviews.about`, `Reviews.ask` or `Reviews.list` where they fit.
3. Add the project to `apps/site/site.json`, and its sentence on what leaves the page to `SAYS` in `apps/site/build.js`.
4. Run `npm run check:reviews` and `npm run test:site`.
