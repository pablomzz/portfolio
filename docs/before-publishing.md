# Before publishing

A push to this repository is public at once, and a merge to `main` publishes the site.

## Privacy checklist

- [ ] Open each file that the page serves. A hidden field is still public.
- [ ] Nothing private about another person, and no company data.
- [ ] No text says more about a person than that person agreed to.
- [ ] `npm run check:secrets`, `npm run check:private` and `npm run check:public` pass.
- [ ] If a page sends something new, the text for visitors says so. It is `data` and `siteData` in [`about.json`](../apps/portfolio/about.json), and `SAYS` in [`apps/site/build.js`](../apps/site/build.js).
- [ ] If a page moves, write down what a person saved there, and how it comes along.

## Use it as a person does

From [the full test of 2 January 2027](project/loop-learnings.md). No case replaces this.

- [ ] Do the main task from start to end, through the portfolio and not only alone. `npm run test:site` asks some of this in `apps/site/frame-smoke.js`.
- [ ] Press each button that asks a question with a real click. A case can answer the question by itself.
- [ ] Save in two open tabs. Import over work that is there. Fill the list until it is full.
- [ ] Carry a code or a file from one tool to the next, after an edit.
- [ ] Print it. Go back with the button of the phone. Change the language in the middle.
- [ ] Use numbers that are odd: a comma, a zero, a value over the scale, two dates in the wrong order.

## What the ratings database stores

From [`setup.sql`](../apps/reviews/setup.sql) and [`visits.sql`](../apps/reviews/visits.sql). No name and no account.

- **A review:** project, tool, stars, an optional comment of 500 characters at most, language and day. Also whether the owner lets it show.
- **Its owner:** a coded form of a random key that only the visitor's browser has.
- **Against spam:** for each day and tool, a count beside a coded form of the connection address. The address itself is never in a table.
- **Visits:** a number for each day and project. Coded marks of the connection and browser stop a double count.
- **How long:** the coded marks of a day go with the first call of a later day. A review stays until its author or the owner deletes it.
- **Logs:** GitHub and Supabase can keep the address of a visitor in their own logs.

A comment with a link, an email or a phone number is refused.
