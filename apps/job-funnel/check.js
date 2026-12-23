// node apps/job-funnel/check.js [--self-test]
// Checks the Job Funnel's source. It fails when:
//   - site/ holds a data file: only the .json files in ALLOWED_JSON may be there (jobs, companies and CVs stay out);
//   - an email address or a phone number is in site/ or sample/, except on example.com (lib/ is third-party code and is skipped);
//   - a script does not parse, or a page asks for a local script, style or page that does not exist.
// It also prints how many files differ from the live page (live.json). A difference is not an error: it means
// that a change waits to be published, or that someone changed the live page outside this repository.
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const here = __dirname;
const ALLOWED_JSON = ["resources.json"];
const EMAIL = /[\w.+-]+@(?!example\.(?:com|org)\b)[\w-]+\.[a-z]{2,}/i;
const PHONE = /\+\d{1,3}[\s-]?\(?\d{2,4}\)?[\s-]?\d{3,4}[\s-]?\d{3,4}\b/;

const isText = (name) => /\.(html|js|css|json)$/.test(name);
const isLib = (name) => name.startsWith("lib/");

// Every file under dir, as { "path/from/dir": Buffer }.
function readTree(dir) {
  const files = {};
  for (const entry of fs.readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const full = path.join(entry.parentPath || entry.path, entry.name);
    files[path.relative(dir, full).split(path.sep).join("/")] = fs.readFileSync(full);
  }
  return files;
}

function personal(name, text) {
  return text.split("\n").flatMap((line, i) => {
    const found = [];
    if (EMAIL.test(line)) found.push(`${name}:${i + 1} has an email address`);
    if (PHONE.test(line)) found.push(`${name}:${i + 1} has a phone number`);
    return found;
  });
}

function parses(name, code) {
  try {
    new vm.Script(code, { filename: name });
    return [];
  } catch (err) {
    return [`${name} does not parse: ${err.message}`];
  }
}

function checkSite(site) {
  const problems = [];
  for (const [name, buf] of Object.entries(site)) {
    if (name.endsWith(".json") && !ALLOWED_JSON.includes(name)) problems.push(`site/${name} is a data file; data stays out of the repository`);
    if (!isText(name) || isLib(name)) continue;
    const text = buf.toString("utf8");
    problems.push(...personal("site/" + name, text));
    if (name.endsWith(".js")) problems.push(...parses("site/" + name, text));
    if (!name.endsWith(".html")) continue;
    for (const m of text.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) problems.push(...parses("site/" + name, m[1]));
    for (const m of text.matchAll(/<(?:script|link|iframe)[^>]*\s(?:src|href)="(?!https?:|data:|#)([^"?#]+)/g)) {
      if (!site[m[1]] && !/^jobs-core\.json$/.test(m[1])) problems.push(`site/${name} asks for ${m[1]}, which does not exist`);
    }
  }
  return problems;
}

function driftFrom(live, site) {
  const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
  const names = new Set([...Object.keys(live), ...Object.keys(site)]);
  return [...names].filter((n) => !site[n] || live[n] !== sha(site[n])).sort();
}

function selfTest() {
  const page = (body) => ({ "index.html": Buffer.from(body) });
  const cases = [
    ["a clean page passes", page('<script src="a.js"></script>'), { "a.js": Buffer.from("const a = 1;") }, null],
    ["a job file fails", page(""), { "jobs-core.json": Buffer.from("{}") }, /data file/],
    ["an email address fails", page("write to someone@" + "mail.test"), {}, /email address/],
    ["a phone number fails", page("call +54 351 " + "555 1234"), {}, /phone number/],
    ["an example address passes", page("someone@example.com"), {}, null],
    ["a broken script fails", page("<script>const = 1</script>"), {}, /does not parse/],
    ["a missing file fails", page('<link href="gone.css">'), {}, /gone\.css, which does not exist/],
  ];
  const bad = cases.filter(([name, html, more, want]) => {
    const problems = checkSite({ ...html, ...more });
    const ok = want ? problems.some((p) => want.test(p)) : !problems.length;
    if (!ok) console.log(`SELF-TEST ${name}: got ${JSON.stringify(problems)}`);
    return !ok;
  });
  console.log(bad.length ? `job funnel self-test: ${bad.length} of ${cases.length} cases differ` : `job funnel self-test: ${cases.length} cases ok`);
  return bad.length ? 1 : 0;
}

function main(argv) {
  if (argv.includes("--self-test")) return selfTest();
  const site = readTree(path.join(here, "site"));
  const sample = Object.entries(readTree(path.join(here, "sample")));
  const problems = checkSite(site).concat(sample.flatMap(([name, buf]) => personal("sample/" + name, buf.toString("utf8"))));
  for (const p of problems) console.log("FUNNEL " + p);
  const live = JSON.parse(fs.readFileSync(path.join(here, "live.json"), "utf8"));
  const drift = driftFrom(live.files, site);
  console.log(drift.length ? `differs from live version ${live.version}: ${drift.join(", ")}` : `same code as live version ${live.version}`);
  if (!problems.length) console.log(`job funnel check: ok, ${Object.keys(site).length} files`);
  return problems.length ? 1 : 0;
}

process.exitCode = main(process.argv.slice(2));
