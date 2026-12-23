// node tools/scores.js [--root <copy>]   prints the level of each stage, for the repository and for each project
// node tools/scores.js --write           writes docs/sdlc/scores.md, with the rounds of docs/sdlc/rounds.json
// node tools/scores.js --save <round> <text>   adds or replaces a round in docs/sdlc/rounds.json with the levels of today
// node tools/scores.js --check | --self-test
// The levels are those of the article: 1 crawl (a person prompts each step), 2 walk (Claude does it and a person
// approves), 3 run (a person sets the limits). 0 means that the stage is not there yet.
// Nobody types a level. Each one is a question to the files, so a copy of an older commit gives its own score.
const fs = require("fs");
const path = require("path");
const { root: here } = require("./lib");

const STAGES = ["plan", "design", "build", "test", "deploy", "maintain"];
const ROUNDS = path.join(here, "docs", "sdlc", "rounds.json");
const PAGE = path.join(here, "docs", "sdlc", "scores.md");

function facts(root) {
  const at = (f) => path.join(root, f);
  const has = (f) => fs.existsSync(at(f));
  const text = (f) => (has(f) && fs.statSync(at(f)).isFile() ? fs.readFileSync(at(f), "utf8") : "");
  const names = (d) => (has(d) ? fs.readdirSync(at(d)) : []);
  const json = (f, or) => { try { return has(f) ? JSON.parse(text(f)) : or; } catch { return or; } };
  const accepted = names("docs/intent").map((f) => text("docs/intent/" + f)).filter((t) => /^## Status\s+Accepted/m.test(t)).join("\n");
  return { has, text, names, json, accepted };
}

// Each stage has three questions. A level counts only when the levels under it hold.
const REPO = {
  plan: [
    ["ideas are written down", (f) => f.has("docs/intent/TEMPLATE.md")],
    ["Claude writes the intent, the owner accepts it, and a check asks for it", (f) => f.has("tools/check-intent.js") && f.accepted !== ""],
    ["a signal drafts the intent by itself, within fixed limits", (f) => /intent-on-failure/.test(f.text(".github/workflows/full-tests.yml")) && f.has("ops/bands.yaml")],
  ],
  design: [
    ["a plan comes before the code", (f) => f.has("docs/plan/TEMPLATE.md")],
    ["one spec holds the requirements and the design, with the policies as skills", (f) => f.has("tools/check-spec.js") && f.names(".claude/skills").length >= 3],
    ["the risk of a change sets how much design it needs, and a check holds it to that", (f) => risk(f) && counts(f, "risk")],
  ],
  build: [
    ["`CLAUDE.md` holds the commands and the rules", (f) => f.has("CLAUDE.md")],
    ["Claude builds from the plan, behind hooks", (f) => f.has("tools/hook-gate.js") && f.has("tools/check-plan-order.js")],
    ["several sessions work at once, each with its own area, instructions and quick check", (f) => one(f) && f.names("apps").filter((a) => holds(f, { folder: "apps/" + a }).length >= 3).length >= 3],
  ],
  test: [
    ["build, tests and lint have one command each", (f) => /"check":/.test(f.text("package.json"))],
    ["Claude runs them before it says done, and evals watch the guardrails", (f) => /## Verifying your work/.test(f.text("CLAUDE.md")) && f.names("evals/cases").length >= 20],
    ["evals with the real past bugs show if the setup catches them", (f) => (f.json("evals/reviews/results.json", {}).known || []).length >= 10 && (f.json("evals/reviews/results.json", {}).runs || []).some((r) => r.caught?.length)],
  ],
  deploy: [
    ["the checks run on every pull request", (f) => f.has(".github/workflows/ci.yml")],
    ["a reader that did not write the change reviews it, and the owner approves", (f) => f.names("docs/reviews").some((n) => /^\d{6}-/.test(n) && /^Findings: important=\d/m.test(f.text("docs/reviews/" + n)))],
    ["the change decides which tests run and how closely a person looks, and both count", (f) => risk(f) && counts(f, "risk") && counts(f, "impact") && /tools\/impact\.js/.test(f.text(".github/workflows/full-tests.yml"))],
  ],
  maintain: [
    ["scans and tests run on a schedule", (f) => f.has(".github/workflows/scheduled-scan.yml")],
    ["a script finds what is wrong and tells the owner where the owner reads", (f) => listIsOn(f)],
    ["each fixed problem leaves a test, and a known problem starts its own fix", (f) => f.names("docs/incidents").filter((n) => /^\d{6}-/.test(n)).length >= 5 && (f.text("ops/runbooks.md").match(/^## /gm) || []).length >= 3],
  ],
};

const PROJECT = {
  plan: [
    ["a README says what it is and for whom", (f, p) => f.text(p.readme).length > 400],
    ["an accepted intent names it", (f, p) => f.accepted.includes(p.name) || f.accepted.includes(p.folder + "/")],
    ["its own signals draft the next intent", () => false],
  ],
  design: [
    ["the README lists its limits", (f, p) => /^## .*(not here|Limits|limits|Before|Whose|Sources|Other people|saves|differs|What must)/m.test(f.text(p.readme)) || p.id === "reinvention-kit" && f.has("REVIEW.md")],
    ["what must always hold is written down, for a reader and for Claude", (f, p) => holds(f, p).length >= 3],
    ["a check guards each of those rules", (f, p) => holds(f, p).length > 0 && holds(f, p).every((l) => /`[^`]+`/.test(l.split("Check:")[1] || ""))],
  ],
  build: [
    ["its source is here", (f, p) => f.has(p.folder)],
    ["one command checks it alone", (f, p) => (f.json("ops/projects.json", {})[p.id]?.checks || []).length > 0],
    ["that command runs on its own when the project changes", (f, p) => one(f) && /tools\/project\.js/.test(f.text(".github/workflows/ci.yml")) && !!f.json("ops/projects.json", {})[p.id]],
  ],
  test: [
    ["a check reads the page", (f, p) => f.text("apps/check-pages.js").includes(`"${p.id}"`) || f.has(p.folder + "/check.js") || p.id === "reinvention-kit"],
    ["a browser uses its main path", (f, p) => f.has(p.folder + "/smoke.js") || new RegExp(`frameOf\\(\\w+, "${p.id}"\\)|"${p.id}"\\)`).test(f.text("apps/portfolio/smoke.js"))],
    ["ten or more cases have an expected result, and they catch at least one in three planted mistakes", (f, p) => cases(f, p).length >= 10 && caught(f, p) >= 1 / 3],
  ],
  deploy: [
    ["the live version is on record", (f, p) => f.has(p.folder + "/live.json") || p.id === "reinvention-kit"],
    ["it has a risk level, and its steps ask for green checks before a publish", (f, p) => !!f.json("ops/projects.json", {})[p.id]?.risk && /release-ready\.js/.test(f.text(p.readme))],
    ["its content went live by itself at least once, inside limits that the owner approved", (f, p) => { const e = f.json("ops/projects.json", {})[p.id] || {}; return (e.refresh || []).length > 0 && e.refresh.every((r) => f.has(r)) && /^\d{6}$/.test(e.refreshSeen || ""); }],
  ],
  maintain: [
    ["the steps compare the live page with the source", (f, p) => /live\.json|rollback/i.test(f.text(p.readme))],
    ["its cases run every week, and a red run reaches the owner", (f, p) => cases(f, p).length > 0 && /project\.js --all/.test(f.text(".github/workflows/scheduled-scan.yml")) && listIsOn(f)],
    ["a real defect of the project became one of its cases", (f, p) => cases(f, p).some((c) => c.from)],
  ],
};
// An empty file proves nothing, so these read what is inside.
const risk = (f) => ["exploration", "routine", "critical"].every((l) => f.json("ops/risk.json", {}).levels?.[l]?.needs) && f.json("ops/risk.json", {}).levels.critical.paths.length > 0;
// A rule that only warns, or runs in shadow mode, does not decide anything yet.
const counts = (f, name) => f.json(`ops/${name}.json`, {}).mode === "on";
// The list reaches the owner only when the weekly task runs. refresh/README.md says if it is on.
const listIsOn = (f) => f.has("tools/signals.js") && !/once the owner turns it on/.test(f.text("refresh/README.md"));
const one = (f) => /tools\/project\.js/.test(f.text("package.json")) && f.text("tools/project.js").length > 500;
const holds = (f, p) => ((f.text(p.folder + "/CLAUDE.md").split(/^## Must hold.*$/m)[1] || "").split(/^## /m)[0].match(/^- .+$/gm) || []);
// The share of planted mistakes that the cases of a project catch, from the page that tools/break.js makes.
const caught = (f, p) => { const m = f.text("docs/sdlc/breaks.md").split("\n").find((l) => l.startsWith(`| ${p.name} |`))?.match(/\| (\d+) of (\d+) \|/); return m ? m[1] / m[2] : 0; };
const cases = (f, p) => f.json(p.folder + "/cases.json", { cases: [] }).cases;

const level = (questions, ...args) => { let n = 0; while (n < 3 && questions[n][1](...args)) n += 1; return n; };

function score(root = here) {
  const f = facts(root);
  const rows = { repository: STAGES.map((s) => level(REPO[s], f)) };
  for (const p of f.json("apps/projects.json", [])) {
    const project = { ...p, readme: p.id === "reinvention-kit" ? "README.md" : p.folder + "/README.md" };
    rows[p.id] = STAGES.map((s) => level(PROJECT[s], f, project));
  }
  return rows;
}

const total = (levels) => levels.reduce((a, b) => a + b, 0);
const cell = (n) => ["0", "1 crawl", "2 walk", "3 run"][n];

function page(rounds) {
  const last = rounds.at(-1), first = rounds[0];
  const projects = JSON.parse(fs.readFileSync(path.join(here, "apps/projects.json"), "utf8"));
  const name = (id) => (id === "repository" ? "**The repository**" : projects.find((p) => p.id === id)?.name || id);
  const table = (r) => [
    "| | Plan | Design | Build | Test | Deploy | Maintain | Total of 18 |",
    "|---|---|---|---|---|---|---|---|",
    ...Object.entries(r.levels).map(([id, l]) => `| ${name(id)} | ${l.map(cell).join(" | ")} | ${total(l)}${first !== r && first.levels[id] ? ` (was ${total(first.levels[id])})` : ""} |`),
  ];
  const questions = (set) => STAGES.flatMap((s) => set[s].map(([q], i) => `| ${i === 0 ? s[0].toUpperCase() + s.slice(1) : ""} | ${cell(i + 1)} | ${q} |`));
  return [
    "# The score of each stage",
    "",
    "`tools/scores.js` makes this page. It asks the files a fixed list of questions, so nobody types a level. The three levels are those of the article, adapted to one owner:",
    "",
    "- **1 crawl:** a person prompts each step.",
    "- **2 walk:** Claude does the step, and a person approves it.",
    "- **3 run:** a person sets the limits, and the step runs inside them.",
    "",
    "A higher level is not always better. A page that one person uses once a year does not need level 3.",
    "",
    `## Now: round ${last.round}, ${last.what}`,
    "",
    ...table(last),
    "",
    "## Round by round",
    "",
    "| Round | What it did | Repository, of 18 | Projects, mean of 18 |",
    "|---|---|---|---|",
    ...rounds.map((r) => {
      const p = Object.entries(r.levels).filter(([id]) => id !== "repository").map(([, l]) => total(l));
      // A project that joins or leaves the list must not look like progress, so the change is over the ones in both.
      const before = rounds[rounds.indexOf(r) - 1], both = before ? Object.keys(r.levels).filter((id) => id !== "repository" && before.levels[id]) : [];
      const sum = (x) => both.reduce((a, id) => a + total(x.levels[id]), 0), change = both.length ? (sum(r) - sum(before)) / both.length : 0;
      return `| ${r.round} | ${r.what} | ${total(r.levels.repository)} | ${(total(p) / p.length).toFixed(1)} (${p.length} projects${before ? `, ${change === 0 ? "no change" : (change > 0 ? "up " : "down ") + Math.abs(change).toFixed(1)}` : ""}) |`;
    }),
    "",
    "## The questions",
    "",
    "A level counts only when the levels under it hold.",
    "",
    "### For the repository",
    "",
    "| Stage | Level | The question |",
    "|---|---|---|",
    ...questions(REPO),
    "",
    "### For a project",
    "",
    "| Stage | Level | The question |",
    "|---|---|---|",
    ...questions(PROJECT),
    "",
  ].join("\n");
}

const pack = (rounds) => "[\n" + rounds.map((r) => ` {"round": ${r.round}, "what": ${JSON.stringify(r.what)}, "levels": {\n${Object.entries(r.levels).map(([id, l]) => `  ${JSON.stringify(id)}: ${JSON.stringify(l)}`).join(",\n")}\n }}`).join(",\n") + "\n]\n";
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function selfTest() {
  const asked = [["a", () => true], ["b", (x) => x], ["c", () => true]];
  const empty = facts("/nowhere");
  const cases = [
    ["a missing level stops the count", level(asked, false) === 1],
    ["all three hold", level(asked, true) === 3],
    ["an empty folder scores 0 everywhere", STAGES.every((s) => level(REPO[s], empty) === 0)],
    ["a rule with no check does not reach level 3", holds({ text: () => "## Must hold\n- a rule. Check: `x`\n- another\n\n## Next\n- no" }, { folder: "" }).length === 2],
    ["empty files do not raise a level", (() => {
      const f = facts(here), asks = ["ops/risk.json", "evals/reviews/results.json", "ops/runbooks.md", "tools/project.js", "tools/release-ready.js", "ops/projects.json"];
      const none = { ...f, has: (x) => !asks.includes(x) && f.has(x), text: (x) => (asks.includes(x) ? "" : f.text(x)), json: (x, or) => (asks.includes(x) ? or : f.json(x, or)), names: (d) => (d === "docs/reviews" ? [] : f.names(d)) };
      const empty = { ...none, has: () => true, json: (x, or) => (asks.includes(x) ? {} : f.json(x, or)), names: (d) => (d === "docs/reviews" ? ["261223-x.md"] : f.names(d)) };
      return ["design", "build", "test", "deploy"].every((s) => level(REPO[s], empty) <= level(REPO[s], none));
    })()],
    ["the share of caught mistakes is read, and no page means none", caught({ text: () => "| A | 7 of 60 | 12% |\n| B | 30 of 60 | 50% |" }, { name: "B" }) === 0.5 && caught({ text: () => "" }, { name: "B" }) === 0],
    ["each stage has three questions", [REPO, PROJECT].every((set) => STAGES.every((s) => set[s].length === 3))],
  ];
  const bad = cases.filter(([, ok]) => !ok);
  bad.forEach(([n]) => console.log("SCORES self-test failed: " + n));
  console.log(`scores self-test: ${cases.length - bad.length}/${cases.length} ok`);
  return bad.length === 0;
}

function main(argv) {
  if (argv[0] === "--self-test") return selfTest();
  if (argv[0] === "--root" || !argv[0]) {
    for (const [id, l] of Object.entries(score(argv[1]))) console.log(`${id.padEnd(22)} ${l.join(" ")}  ${total(l)}`);
    return true;
  }
  let rounds = fs.existsSync(ROUNDS) ? JSON.parse(fs.readFileSync(ROUNDS, "utf8")) : [];
  if (argv[0] === "--save") {
    const round = { round: Number(argv[1]), what: argv[2], levels: score(argv[3]) };
    rounds = rounds.filter((r) => r.round !== round.round).concat(round).sort((a, b) => a.round - b.round);
    fs.writeFileSync(ROUNDS, pack(rounds));
    fs.writeFileSync(PAGE, page(rounds));
    return true;
  }
  const problems = [];
  // A level may rise between two rounds, and the next round records it. It may not fall in silence.
  const now = score();
  for (const [id, was] of Object.entries(rounds.at(-1).levels)) {
    STAGES.forEach((s, i) => { if (now[id] && now[id][i] < was[i]) problems.push(`${id}: ${s} fell from ${cell(was[i])} to ${cell(now[id][i])}`); });
  }
  if (!same(rounds.at(-1).levels, now) && !problems.length) console.log("scores: some levels rose since the last round; the next round records them");
  if (argv[0] === "--write") fs.writeFileSync(PAGE, page(rounds));
  else if (fs.readFileSync(PAGE, "utf8") !== page(rounds)) problems.push("docs/sdlc/scores.md differs from its rounds; run node tools/scores.js --write");
  problems.forEach((p) => console.log("SCORES " + p));
  console.log(problems.length ? `scores check: ${problems.length} problem(s)` : "scores check: ok");
  return problems.length === 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2)) ? 0 : 1;
module.exports = { score };
