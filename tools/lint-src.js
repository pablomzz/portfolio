// node tools/lint-src.js [--max-warnings N]
// Lints the page source as the build joins it: the data script, then the app script (one IIFE).
// A file alone does not parse, so each finding is mapped back to its own file and line.
const { Linter } = require("eslint");
const js = require("@eslint/js");
const globals = require("globals");
const { packScripts, parts } = require("./assemble.js");

const { virt, problems } = packScripts();
if (problems.length) { console.error("pack check failed:\n  " + problems.join("\n  ")); process.exit(1); }

const data = parts("data", virt), app = parts("app", virt);
const join = ps => { let line = 1; const map = []; for (const p of ps) { map.push({ name: p.name, from: line }); line += p.text.split("\n").length - 1; } return { text: ps.map(p => p.text).join(""), map }; };
const where = (map, line) => { let m = map[0]; for (const x of map) if (x.from <= line) m = x; return m.name + ":" + (line - m.from + 1); };

// Top-level names the data script declares; the app reads them as globals.
const fs = require("fs"), path = require("path");
const acorn = require("acorn");
// Every top-level declaration, including "const a=1,b=2" and functions.
const topNames = text => acorn.parse(text, { ecmaVersion: 2022 }).body.flatMap(n =>
  n.type === "FunctionDeclaration" || n.type === "ClassDeclaration" ? [n.id.name] :
  n.type === "VariableDeclaration" ? n.declarations.filter(d => d.id.type === "Identifier").map(d => d.id.name) : []);
// The small head scripts (src/*.js: i18n helpers, theme, meta) load before both.
const headText = fs.readdirSync(path.join(__dirname, "..", "src")).filter(f => f.endsWith(".js")).map(f => fs.readFileSync(path.join(__dirname, "..", "src", f), "utf8")).join("\n");
const headNames = Object.fromEntries(topNames(headText).map(n => [n, "readonly"]));
const dataNames = Object.fromEntries(topNames(join(data).text).map(n => [n, "readonly"]));

const rules = {
  ...js.configs.recommended.rules,
  "no-unused-vars": ["warn", { vars: "local", args: "none", caughtErrors: "none" }],
  "no-empty": ["error", { allowEmptyCatch: true }],
  "no-constant-condition": ["error", { checkLoops: false }],
  "no-cond-assign": ["error", "except-parens"],
  "no-useless-escape": "off",
  "no-prototype-builtins": "off",
  // 11-proof.js uses \u0001 as a placeholder for a team name on purpose.
  "no-control-regex": "off",
};
const base = { ecmaVersion: 2022, sourceType: "script", globals: { ...globals.browser } };
const linter = new Linter({ configType: "flat" });
const run = (label, ps, extraGlobals, extraRules) => {
  const j = join(ps);
  const msgs = linter.verify(j.text, [{ languageOptions: { ...base, globals: { ...base.globals, ...extraGlobals } }, rules: { ...rules, ...extraRules } }], { filename: label });
  return msgs.map(m => ({ sev: m.severity === 2 ? "error" : "warning", at: where(j.map, m.line || 1), col: m.column, rule: m.ruleId || "parse", msg: m.message }));
};
// The data script's top-level names are used by the app, so they are not "unused" there.
const out = run("data.js", data, headNames, { "no-unused-vars": "off" }).concat(run("app.js", app, { ...headNames, ...dataNames }, {}));

const errs = out.filter(m => m.sev === "error"), warns = out.filter(m => m.sev === "warning");
for (const m of out) console.log(`${m.at}:${m.col}  ${m.sev}  ${m.msg}  ${m.rule}`);
const i = process.argv.indexOf("--max-warnings"), max = i > 0 ? +process.argv[i + 1] : Infinity;
console.log(`src: ${errs.length} errors, ${warns.length} warnings`);
process.exit(errs.length || warns.length > max ? 1 : 0);
