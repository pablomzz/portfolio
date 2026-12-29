# Clarita la Cuenta

**Status: decommissioned.** The portfolio still opens it, in its last group, and it gets no new work.

It splits the bill of a night out, so that each person pays for what they had. The page is a claude.ai artifact: https://claude.ai/artifact/7QwSecdBZsAQQahkQG9avq. Its owner decides who can open it, so the link may not open for you.

## What is here

| Path | What it holds |
|---|---|
| `source/index.html` | The page, in Spanish. It is not the live page: see the next part. |
| `build.js` | `node apps/lo-justo/build.js <new folder>` copies the page. |
| `live.json` | The version and the hash of the live page when it was last read. |

The portfolio has it in English too, from `apps/languages/texts/lo-justo.en.json`.

## What differs from the live page

On 23 December 2026 the live page got the repairs of rounds 5 and 6, and nothing else. The look and the other changes of this source are only in the portfolio. In the live page a tick that a transfer was sent also counts for that sum only, and the tip and the form ask again when the person who paid leaves.

- An amount can have a point or a comma for the thousands. In the live page, "12,500" counts as 12.50 pesos. An amount below zero gets a message, and so does a sum such as "2 x 4500".
- The second person with a name gets a hint to add an initial, and the 22 numbers of a CBU or CVU count as an alias.
- When a debt changes after a transfer, the page says how much is left or too much.
- The page says when the browser cannot save the bill, keeps one bill in two tabs, and names the small debts that the rounding leaves out.
- The tip says how to leave an expense out of it.
- The example of an amount and the list of names follow the language of the page.
- The example bill follows the language until a person changes it.
- An expense with no name is saved without one, so each language shows its own word.
- The two choices to round a transfer say "A los $ 10" and "A los $ 100".
- Each deletion has an "Undo" until the next change. "Clear everything" needs two presses within four seconds.
- The next transfer stays in view at the foot of the screen, until the result itself is there.
- The keyboard stays at the same control after a change, and the page says the new total to a screen reader.
- What a person types and chooses in the two forms stays after a change of language.
- The name. It was called Lo Justo until 23 December 2026, when the owner chose Clarita la Cuenta. The folder and the keys of what it saves keep the old name, so nobody loses a bill.

## What it saves

The bill stays in the person's own browser, under `lojusto.v1`, and the text of the two forms under `lojusto.v1.draft`. The page sends nothing. The WhatsApp button opens a chat with the summary in it, and the person chooses where it goes.

The page starts with a made-up bill, and one button clears it. Its names and aliases are examples. The amounts are in Argentine pesos.

## Publish it

Before a publish, `node tools/release-ready.js` must say that each check of the commit is green. `node tools/project.js lo-justo` checks this project alone. The owner approves each publish.
