# AI Adoption Signals
News on how teams take up AI, for AI champions. A number that its source does not say can end in a slide of somebody else.

## Must hold
- Each story names its source, links it and says what it does not show. Check: `each story on the screen links its source, names its kind and says what it does not show`
- The opening of the page says that the notes for AI champions are its view. No story repeats it, as the owner asked. Check: `node apps/ai-signals/data-test.js`, `the note for AI champions stands under its own title, with no label of its own`
- Each story shows who is behind it and its sample under its title, both only as the source shows. Funding is in that line only when the source names it. There is no strength score. Check: `each story shows who is behind it and its sample, under its title`, and a person reads the source
- Each story has one to three hashtags, each a job of an AI champion. The number on each hashtag is what that button shows with the other filters as they are, and a tap on the hashtag of a story filters to it. Check: `node apps/ai-signals/data-test.js`, `each hashtag button counts the stories it shows, with the other filters as they are`, `each story ends with a button for each of its hashtags`
- The search looks in the title, text, source and hashtags of every story, also of the ones that are not on the screen. Accents do not count. Check: `the search looks in all stories, in their title, text, source and hashtags, with or without accents`
- The filters stand in the address, so a reload, a change of language and a friend get the same list. Typed words never go into the address: they stay in the tab. Check: `the filters have an address that opens them again, and typed words never go into it`, `the address of a filter shows its stories, and the one of a story still clears each filter`
- Each choice of a list says how many stories it shows, and an empty one cannot be picked. Check: `each choice of a list counts the stories it would show, with the other filters as they are`
- The text for a meeting has the finding and its limit. Check: `the copy for a meeting has the finding, who is behind it, the limit, the step and the source`
- A figure of the source stands in `says`, never in `why`, because `why` is the view of the page. Check: `node apps/ai-signals/data-test.js`
- Newest first, by the day of the source, and each filter keeps what fits it. Check: `the stories stand newest first, by the day of their source`, `each filter keeps the stories that fit it`
- A story has a region only when its source says where its people or rules are. Americas holds Latin America, the US and Canada. Check: `node apps/ai-signals/data-test.js`, `each filter keeps the stories that fit it`, and a person reads the source
- How old a story is comes from the day of Córdoba, and no story leaves because it is old. Check: `the age of a story is counted from the day of Córdoba`, `a year later the page still shows its stories, and says how old they are`
- A shared link opens its story, also when a filter hides it. Check: `each story has its own address to share, on the site and in the language of the page`, `a shared link opens its story, whatever the filters say`
- A share on LinkedIn brings a post text with the limit of the story in it. Check: `a share on LinkedIn brings a post text with the headline, the note for AI champions, the limit and the link`
- A story stays on the page, so a link that somebody shared keeps working. Check: none, the steps of the refresh say it
- Who is behind a story of a company that sells what it reports on says what it sells. The filter sorts by evidence only. Check: `a story of a company that sells what it reports on says what it sells, in who is behind it`
- Each text is for any reader, not for one person. Check: `node apps/ai-signals/data-test.js`
- A headline that holds a claim of its source says who makes it. Check: none, a person reads each headline
- The summaries are our own words, and they say no more than the source. Check: none, a person opens each link

## Commands
- `node tools/project.js ai-signals`: the checks of this project, in seconds.
- `node apps/ai-signals/build.js <new folder>`: the page. `refresh/ai-signals.md` has the steps for new stories.

## Before you change it
- The id of a story is `n`, its day as yymmdd, a hyphen and a digit. The ratings database takes a like for that shape only.
- A story that an outlet tells second hand can have `original`, the address of the study itself. Open it first.
- A source in Spanish has "(in Spanish)" after its name. The build takes the note out of the Spanish page.
- No name of a job, kind or region stands twice in the filters, and none has a hyphen, because the address is made of these names.
- Never change the id of a story: its link and its likes hang on it.
- The data has both languages side by side. Only the texts of `source/index.html` need `apps/languages/`.
- Set `window.__ts` to a time to see another day.
