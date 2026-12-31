# What must never fail

The paths that a visitor takes. Each pull request runs the checks below. Do not merge while one of them is red.

| A visitor can | The check |
|---|---|
| Open the front page, open a project from it, and go back | `npm run test:portfolio` and `npm run test:quality` |
| See every name on a computer 900 pixels high, and use a phone with no sideways scroll | `npm run test:portfolio` |
| Change the language and keep what they saved | `npm run test:portfolio` |
| In the survival guide, open the emergency panel before the rest loads, and read the step that saves a life first | `node tools/cases.js apps/survival-kit` |
| Open the survival guide without a connection, after one visit | `npm run check:offline` and `npm run test:site` |
| Leave a comment that shows only after the owner approves it | `npm run check:reviews` and `npm run test:site` |

After a publish, [`apps/site/live.js`](../apps/site/live.js) checks that the public address shows the new commit, and that each file has the bytes of the folder that was published.

No check uses a real phone. After a change of layout, open the page on one.
