# Two languages for each project

Each project has one source language. This folder makes its page in the other one, English or Spanish, when the portfolio is built. The source of a project never changes for a translation.

| File | What it does |
|---|---|
| `build.js` | The list of projects with their source language, the build of the second page, and the commands below. |
| `words.js` | Finds the texts that a person reads in a page, a script or a JSON file, and leaves names, keys and addresses alone. |
| `late.js` | Runs in the translated page. It changes on the screen the few words that a script also uses as a name, so what is saved stays the same. |
| `texts/<id>.<language>.json` | The translations of a project: the text of the source, then its translation. |
| `self-test.js` | Small cases for the rules in `words.js`. |

The library of the survival kit is too long for this: its English chapters are whole files in `apps/survival-kit/source/library/en/`.

## Add or change a text

```sh
node apps/languages/build.js --missing <id> <language> new.json   # the texts that have no translation yet
node apps/languages/build.js --add <id> <language> new.json       # after you fill the file in
npm run check:languages
```

- `${0}` is a value and `<1>…</1>` is a link or another tag. The translation keeps the tags. It may move a value or leave it out, and it cannot add one.
- `null` means that the text stays as it is, such as a name.
- A text that the code also compares, or reads the first words of, is a name. Put it in a list, and name the list under `saved` in `build.js`: then it changes on the screen only. `ROWS.0` names the first text of each row in a list of rows.
- A key that starts with `screen: ` is for a word that changes only on the screen. `screen: due *` also changes what comes after the word.
- In a project written in Spanish, a word in small letters that stands as a value beside other words is a text too, such as "hoy" in `Salida: ${d ? "hoy" : day}`. In a class or alone it stays a name in code.
- A long text has a short key: its first 60 characters and a code.

## Voice

- Spanish: as people speak in Córdoba, with "vos", short sentences and no unneeded English words. Words such as "agile coach" and "prompt" stay.
- English: plain and short, British spelling for the survival kit.
- Names, titles, exams, products and addresses stay.
- What a project tells Claude to do stays in its source language. `apps/portfolio/inside.js` adds a line that asks for the answer in the language of the page.
