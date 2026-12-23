# Specs

A spec turns an accepted intent into requirements and a design (the playbook's Stage 2). It sits between `docs/intent/` and `docs/plan/`: the intent says what is wanted and why, the spec says what will be built and which policies apply, and the plan says the files, the order and the tests.

- One file per change: `docs/spec/<yymmdd>-<short-name>.md`, copied from `TEMPLATE.md`.
- The spec links its intent, and the plan links both.
- `Skills:` names each skill with the short sha of its `SKILL.md`, so the policy version is on record.
- A small fix needs no spec; its plan says `Spec: none` with a reason.
