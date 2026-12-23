# Incidents

One file per incident, named `<yymmdd>-<name>.md`, copied from `TEMPLATE.md`.
Each incident yields an eval in `evals/cases/`, so the same failure is caught next time.
`npm run check:config` fails when an incident file has no loop entry or no test or eval.
