// node tools/break.js <project> [--tries 60] [--seed 1] [--show]   breaks the project on purpose, in a copy, and counts what its cases catch
// node tools/break.js --all [--write]                              the same for every project; --write makes docs/sdlc/breaks.md
// node tools/break.js --self-test
// A case that cannot fail looks the same as a good one. So this makes small mistakes at random places in the scripts of a
// page: a plus for a minus, a lost condition, a number that is one too high. For a guide it also changes numbers in the
// text. Then it runs the cases. The places come from a seed, so the same seed gives the same mistakes.
// No project will catch all of them: many of the places only draw, and some mistakes change nothing. So the number is for
// comparing a project with itself, and the list of missed ones (--show) is for reading.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, spawnSync } = require("child_process");
const { root } = require("./lib");

const SOURCES = { "reinvention-kit": ["apps/kit/src/app"] };
const TEXTS = { "survival-kit": /^(?!.*[\\/]en[\\/]).*library[\\/].*\.html$/ };
const SKIP = /[\\/](lib|fonts|en)[\\/]|\.min\.js$/;

// The parts of a script that are code, as [start, end], with strings, comments and regular expressions left out.
function codeRanges(s) {
  const out = [], stack = [];
  let i = 0, from = 0, last = "";
  const cut = (to) => { if (to > from) out.push([from, to]); };
  const skipString = (q) => { i += 1; while (i < s.length && s[i] !== q) i += s[i] === "\\" ? 2 : 1; i += 1; };
  const template = () => { while (i < s.length) { if (s[i] === "\\") i += 2; else if (s[i] === "`") { i += 1; return false; } else if (s.startsWith("${", i)) { i += 2; return true; } else i += 1; } return false; };
  while (i < s.length) {
    const c = s[i];
    if (c === "'" || c === '"') { cut(i); skipString(c); from = i; last = "x"; continue; }
    if (c === "`") { cut(i); i += 1; if (template()) stack.push(0); from = i; last = "x"; continue; }
    if (s.startsWith("//", i)) { cut(i); i = s.indexOf("\n", i); if (i < 0) i = s.length; from = i; continue; }
    if (s.startsWith("/*", i)) { cut(i); i = s.indexOf("*/", i) + 2; if (i < 2) i = s.length; from = i; continue; }
    if (c === "/" && (/[(,=:[!&|?{};>+\-*]/.test(last) || last === "" || /(?:return|typeof|case)\s*$/.test(s.slice(Math.max(0, i - 8), i)))) {
      cut(i);
      let inClass = false;
      i += 1;
      while (i < s.length && s[i] !== "\n" && (inClass || s[i] !== "/")) { if (s[i] === "\\") i += 1; else if (s[i] === "[") inClass = true; else if (s[i] === "]") inClass = false; i += 1; }
      i += 1; from = i; last = "x";
      continue;
    }
    if (stack.length && c === "{") stack[stack.length - 1] += 1;
    if (stack.length && c === "}") {
      if (stack.at(-1) === 0) { cut(i); stack.pop(); i += 1; if (template()) stack.push(0); from = i; last = "x"; continue; }
      stack[stack.length - 1] -= 1;
    }
    if (/\S/.test(c)) last = c;
    i += 1;
  }
  cut(s.length);
  return out;
}

const KINDS = [
  ["a lost or turned condition", /===|!==|&&|\|\|/g, (m) => ({ "===": "!==", "!==": "===", "&&": "||", "||": "&&" })[m]],
  ["a limit that moves by one", /(?<=[\w)\]])(?:<=|>=|<|>)(?=[\w(-])/g, (m) => ({ "<": "<=", "<=": "<", ">": ">=", ">=": ">" })[m]],
  ["plus and minus", /(?<=[\w)\]])[+-](?=[A-Za-z(])/g, (m) => (m === "+" ? "-" : "+")],
  ["times and divided", /(?<=[\w)\]])[*/](?=[\w(])/g, (m) => (m === "*" ? "/" : "*")],
  ["true and false", /\b(?:true|false)\b/g, (m) => (m === "true" ? "false" : "true")],
  ["the lowest and the highest", /Math\.(?:min|max|floor|ceil)\b/g, (m) => ({ "Math.min": "Math.max", "Math.max": "Math.min", "Math.floor": "Math.ceil", "Math.ceil": "Math.floor" })[m]],
  ["a number that is one too high", /(?<![\w.#$])\d{1,4}(?![\w.%])/g, (m) => String(Number(m) + 1)],
];

// Every place where a mistake can go in, in a file.
function places(text, file, inText) {
  const out = [];
  const add = (at, was, now, kind) => out.push({ file, at, was, now, kind });
  if (inText) {
    const body = text.replace(/<[^>]*>/g, (t) => " ".repeat(t.length));
    for (const m of body.matchAll(/(?<![\w.,/-])\d{1,4}(?![\w/-]|[.,]\d)/g)) add(m.index, m[0], String(Number(m[0]) + 1), "a number in the text");
    return out;
  }
  const scripts = file.endsWith(".js") ? [[0, text]] : [...text.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi)].filter((m) => !/json|text\//i.test(m[1])).map((m) => [m.index + m[0].indexOf(">") + 1, m[2]]);
  for (const [start, code] of scripts) {
    for (const [a, b] of codeRanges(code)) {
      for (const [kind, re, turn] of KINDS) for (const m of code.slice(a, b).matchAll(re)) add(start + a + m.index, m[0], turn(m[0]), kind);
    }
  }
  return out;
}

const random = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

// First a kind, then a place. If not, the thousands of numbers would hide the few conditions.
function choose(all, tries, next) {
  const byKind = new Map(), picked = [];
  for (const p of all) byKind.set(p.kind, [...(byKind.get(p.kind) || []), p]);
  while (picked.length < tries && byKind.size) {
    const kinds = [...byKind.keys()], kind = kinds[Math.floor(next() * kinds.length)], list = byKind.get(kind);
    picked.push(...list.splice(Math.floor(next() * list.length), 1));
    if (!list.length) byKind.delete(kind);
  }
  return picked;
}

function breakProject(project, copy, tries, seed) {
  const folders = SOURCES[project.id] || ["source", "site"].map((d) => path.join(project.folder, d));
  const files = folders.map((d) => path.join(copy, d)).filter((d) => fs.existsSync(d)).flatMap(walk).filter((f) => /\.(html|js)$/.test(f) && !SKIP.test(path.relative(copy, f)));
  const all = files.flatMap((f) => places(fs.readFileSync(f, "utf8"), f, TEXTS[project.id]?.test(f)));
  const run = () => spawnSync(process.execPath, ["tools/cases.js", project.folder], { cwd: copy, encoding: "utf8" }).status;
  if (run() !== 0) throw new Error(`the cases of ${project.id} are red before any break`);
  return choose(all, tries, random(seed)).map((p) => {
    const text = fs.readFileSync(p.file, "utf8");
    fs.writeFileSync(p.file, text.slice(0, p.at) + p.now + text.slice(p.at + p.was.length));
    const caught = run() !== 0;
    fs.writeFileSync(p.file, text);
    const line = text.slice(0, p.at).split("\n").length, around = text.slice(Math.max(0, p.at - 50), p.at) + `[${p.was} → ${p.now}]` + text.slice(p.at + p.was.length, p.at + 50);
    return { ...p, caught, where: `${path.relative(copy, p.file)}:${line}`, around: around.replace(/\s+/g, " ") };
  });
}

function page(rows, { tries, seed }) {
  return ["# What the cases of each project catch", "",
    "`node tools/break.js --all --write` makes this page. It puts one small mistake at a random place of a project, in a copy, and runs the project's cases. It does that many times, and counts.", "",
    "No project will reach 100%. Many places only draw, and some mistakes change nothing for a person. The browser tests are not a part of this, and they catch more. So compare a project with itself, and read the missed ones with `--show`.", "",
    `${tries} mistakes for each project, with seed ${seed}.`, "", "| Project | Caught | Share |", "|---|---|---|",
    ...rows.map(([name, list]) => `| ${name} | ${list.filter((r) => r.caught).length} of ${list.length} | ${Math.round((100 * list.filter((r) => r.caught).length) / list.length)}% |`),
    ""].join("\n");
}

function selfTest() {
  const code = "const a = 'x+y'; // b+c\nif (a && b<3) { r = /[+/]&&/.test(s) ? `p+q ${m+n} &&` : i/j; } /* k+l */ const t = true;";
  const found = places(code, "a.js").map((p) => p.was + "@" + code.slice(0, p.at).split(/\s/).length);
  const html = places("<p class='h2'>Hervir 3 minutos, 2 gotas, 1,5 litros, 24/7, art. 12</p>", "a.html", true).map((p) => p.was);
  const one = choose(places(code, "a.js"), 3, random(5)).map((p) => p.at).join(), two = choose(places(code, "a.js"), 3, random(5)).map((p) => p.at).join();
  const tests = [
    ["strings, comments and regular expressions stay out", !found.some((f) => f.startsWith("+") && f !== found.find((x) => x.startsWith("+"))) && found.filter((f) => f.startsWith("&&")).length === 1],
    ["code inside a template counts", places("`${m+n}`", "a.js").length === 1],
    ["a division is not a regular expression", places("const r = i/j;", "a.js").some((p) => p.was === "/")],
    ["only whole numbers of the text change, and no tag", html.join() === "3,2,12"],
    ["a page gives the places of its scripts only", places("<b>1 && 2</b><script>x && y</script>", "a.html").length === 1],
    ["the same seed gives the same mistakes", one === two && one !== ""],
  ];
  const failed = tests.filter(([, ok]) => !ok);
  failed.forEach(([n]) => console.log("BREAK self-test failed: " + n));
  console.log(`break self-test: ${tests.length - failed.length}/${tests.length} ok`);
  return !failed.length;
}

// Each project in a process and a copy of its own, so several run at the same time.
function apart(projects, tries, seed) {
  const waiting = [...projects.keys()], rows = [];
  const worker = async () => {
    while (waiting.length) {
      const i = waiting.shift(), p = projects[i];
      rows[i] = [p.name, await new Promise((resolve, reject) => {
        const child = spawn(process.execPath, [__filename, p.id, "--tries", tries, "--seed", seed, "--json"], { stdio: ["ignore", "pipe", "inherit"] });
        let out = "";
        child.stdout.on("data", (d) => { out += d; }).setEncoding("utf8");
        child.on("close", (status) => (status === 0 ? resolve(JSON.parse(out)) : reject(new Error(`${p.id} stopped`))));
      })];
    }
  };
  return Promise.all(Array.from({ length: Math.min(os.cpus().length, projects.length) }, worker)).then(() => rows);
}

function one(project, tries, seed) {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), "break-"));
  try {
    for (const part of ["apps", "tools", "build.js", "package.json"]) fs.cpSync(path.join(root, part), path.join(copy, part), { recursive: true });
    return breakProject(project, copy, tries, seed);
  } finally { fs.rmSync(copy, { recursive: true, force: true }); }
}

async function main(argv) {
  if (argv.includes("--self-test")) return selfTest();
  const value = (name, or) => (argv.includes(name) ? Number(argv[argv.indexOf(name) + 1]) : or);
  const tries = value("--tries", 60), seed = value("--seed", 1), projects = JSON.parse(fs.readFileSync(path.join(root, "apps/projects.json"), "utf8"));
  const chosen = argv.includes("--all") ? projects : projects.filter((p) => p.id === argv[0]);
  if (!chosen.length || !(tries > 0) || !(seed > 0)) { console.error("usage: node tools/break.js <project> | --all [--tries 60] [--seed 1] [--show] [--write]"); return false; }
  const rows = chosen.length > 1 ? await apart(chosen, tries, seed) : [[chosen[0].name, one(chosen[0], tries, seed)]];
  if (argv.includes("--json")) { process.stdout.write(JSON.stringify(rows[0][1])); return true; }
  for (const [name, list] of rows) {
    console.log(`${name}: ${list.filter((r) => r.caught).length} of ${list.length} mistakes caught`);
    if (argv.includes("--show")) list.filter((r) => !r.caught).forEach((r) => console.log(`  missed, ${r.kind}: ${r.where}  ${r.around}`));
  }
  if (argv.includes("--write")) fs.writeFileSync(path.join(root, "docs/sdlc/breaks.md"), page(rows, { tries, seed }));
  return true;
}

if (require.main === module) main(process.argv.slice(2)).then((ok) => { process.exitCode = ok ? 0 : 1; });
module.exports = { codeRanges, places };
