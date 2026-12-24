---
name: plain-english
description: Use when writing or editing any text a coach reads in the kit: pack text in apps/kit/src/packs, interface text, or copy in apps/kit/src/data. Covers the plain-English rules and how to check them.
---

# Plain English in the kit

The kit is for coaches who work alone, and its copy must read plainly. These rules come from `CONTRIBUTING.md`.

## Rules

- Each sentence has 25 words or fewer.
- No contractions: write "do not", "it is", "you will".
- No idioms. Say what you mean in ordinary words.
- No job-search wording in the kit's own copy.
- Facts from a source appear only as that source states them.
- No steps that need a team. The kit is for coaches who work alone.
- New interface text goes through `$t("…")`. Numbers go through `$f` and `$p`.

## Check before you finish

Run:

```sh
node tools/check-copy.js
```

It checks the sentence length and contractions in `apps/kit/src/packs/*.json`. It fails only on problems that are not in `tools/copy-baseline.json`.

- The baseline lists the sentences that already break the rule. Fixing one of those sentences should remove it from the baseline. Run `node tools/check-copy.js --write-baseline` after the fix, and read the diff. The list should only get shorter.
- Do not add to the baseline to get a check to pass. Shorten the sentence instead.
- The check does not yet cover interface text in `apps/kit/src/app` or `apps/kit/src/shell.html`. Check those by reading them.

## Changing existing copy

A change to pack text alters the built page. Follow the release steps in `apps/kit/README.md`, and check the byte-for-byte rule in `CLAUDE.md` before you commit.
