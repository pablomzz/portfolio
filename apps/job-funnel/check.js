// node apps/job-funnel/check.js [--self-test]
// Checks the Job Funnel's source. It fails when:
//   - site/ holds a data file: only the .json files in ALLOWED_JSON may be there (jobs, companies and CVs stay out);
//   - an email address or a phone number is in site/ or sample/, except on example.com (lib/ is third-party code and is skipped);
//   - a script does not parse, or a page asks for a local script, style or page that does not exist;
//   - a keyword or a gap of a made-up job is no skill that the board reads from a CV. Such a word counts as missing for every
//     person, also for the one whose CV has it;
//   - two made-up people do not get the match with the made-up jobs that a person worked out by hand.
// It also prints how many files differ from the live page (live.json). A difference is not an error: it means
// that a change waits to be published, or that someone changed the live page outside this repository.
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { load, plain } = require("../../tools/cases.js");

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

// The skills that the board reads from a CV (TAX), and the requirements that a skill closes (GAPRES), from the page itself.
function boardWords(html) {
  const part = (start, end) => { const at = html.indexOf(start); return at < 0 ? "" : html.slice(at + start.length, html.indexOf(end, at)); };
  return { skills: [...part("const TAX=[", "];").matchAll(/\['([^']+)',\//g)].map((m) => m[1]), asked: [...part("const GAPRES={", "};").matchAll(/'([^']+)':/g)].map((m) => m[1]) };
}

function unknownWords(jobs, html) {
  const { skills, asked } = boardWords(html);
  if (skills.length < 50 || asked.length < 5) return ["the list of skills in site/index.html was not found, so the made-up jobs were not compared"];
  return jobs.flatMap((j) => [...j.why.filter((w) => !skills.includes(w)).map((w) => `sample/jobs.json: ${j.id} has the keyword "${w}"`),
    ...j.gaps.filter((w) => !skills.includes(w) && !asked.includes(w) && !/^\d+\+ yrs asked$/.test(w)).map((w) => `sample/jobs.json: ${j.id} has the gap "${w}"`)].map((p) => p + ", which the board reads from no CV"));
}

// Two made-up people against the made-up jobs, by the page's own rules. Each number is worked out by hand from the weights in matchOf.
// Ana has 7 skills, 3 of them for Eng Enablement and 2 for AI Enablement. sample-1 asks 3 and they have them: 55 x (0.5 x 3/5 + 0.5 x 3/9) = 25.7,
// the kind of work 20 and nothing open 20 give 66. The role gives them 40 + 25 + 15 + 15 = 95, and 0.55 x 66 + 0.3 x 95 + 0.15 x 82 = 77.
// sample-3 asks 2 and they have 1: 8.6 + 12 + 20 = 41, and 0.55 x 41 + 0.3 x 80 + 0.15 x 69 = 57.
// Leo has 7 skills, 4 for Agile Delivery. sample-2 asks 4 and they have them: 34.2 + 25 + 20 = 79, and 0.55 x 79 + 0.3 x 95 + 0.15 x 74 = 83.
// sample-7 asks 2 and they have them, but ITIL is open: 17.1 + 20 + 10 = 47, and 0.55 x 47 + 0.3 x 95 + 0.15 x 49 = 62.
const PEOPLE = [
  ["Ana Example. 12 years of experience. I lead AI enablement with generative AI: coaching, training and change management for teams. Python and DORA in each plan. A short text with no other skill in it, so that a person can count the match by hand.",
    { "sample-1": [77, "Apply now", ["AI enablement", "Change mgmt", "Coaching"], [], []], "sample-3": [57, "Tailor your CV first, then apply", ["Training"], ["AI adoption"], []] }],
  ["Leo Example, agile coach. 8 años de experiencia. Kanban, Scrum y Jira en equipos de software. Confluence y DORA para mirar el trabajo. Un texto corto, sin otra habilidad, para que una persona cuente a mano la coincidencia con las reglas del tablero.",
    { "sample-2": [83, "Apply now", ["Agile coaching", "Coaching", "Dev productivity", "Kanban"], [], []], "sample-7": [62, "Apply", ["Atlassian", "Jira"], [], ["ITIL"]] }],
];

function wrongMatches(jobs) {
  const { before } = JSON.parse(fs.readFileSync(path.join(here, "cases.json"), "utf8")), page = load([path.join(here, "site", "index.html")], before);
  return PEOPLE.flatMap(([cv, want]) => {
    const ids = Object.keys(want), got = plain(page.get(`(()=>{day('2026-12-21');fresh(${JSON.stringify(jobs)});useText(${JSON.stringify(cv)});return ${JSON.stringify(ids)}.map((id)=>{const r=matchOf(byId(id));return [r.m,r.rec,[...r.have].sort(),r.miss,r.open]})})()`));
    return ids.flatMap((id, i) => (JSON.stringify(got[i]) === JSON.stringify(want[id]) ? [] : [`${cv.split(/[.,]/)[0]} and ${id}: got ${JSON.stringify(got[i])}, and it must be ${JSON.stringify(want[id])}`]));
  });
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
  const words = `const TAX=[${Array.from({ length: 50 }, (_, i) => `['Skill ${i}',/x/,[0]]`)}];const GAPRES={'A asked':1,'B asked':1,'C asked':1,'D asked':1,'E asked':1};`;
  const job = (why, gaps, html = words) => () => unknownWords([{ id: "j", why, gaps }], html);
  cases.push(["the words of the board pass", job(["Skill 1"], ["A asked", "Skill 2", "10+ yrs asked"]), {}, null],
    ["a keyword that the board does not know fails", job(["skill 1"], []), {}, /keyword "skill 1"/],
    ["a gap that no skill can close fails", job([], ["A"]), {}, /gap "A"/],
    ["a page with no list of skills fails", job([], [], "const TAX=[];"), {}, /was not found/]);
  const bad = cases.filter(([name, html, more, want]) => {
    const problems = typeof html === "function" ? html() : checkSite({ ...html, ...more });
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
  const jobs = JSON.parse(fs.readFileSync(path.join(here, "sample", "jobs.json"), "utf8"));
  const problems = checkSite(site).concat(sample.flatMap(([name, buf]) => personal("sample/" + name, buf.toString("utf8"))),
    unknownWords(jobs, site["index.html"].toString("utf8")), wrongMatches(jobs));
  for (const p of problems) console.log("FUNNEL " + p);
  const live = JSON.parse(fs.readFileSync(path.join(here, "live.json"), "utf8"));
  const drift = driftFrom(live.files, site);
  console.log(drift.length ? `differs from live version ${live.version}: ${drift.join(", ")}` : `same code as live version ${live.version}`);
  if (!problems.length) console.log(`job funnel check: ok, ${Object.keys(site).length} files`);
  return problems.length ? 1 : 0;
}

process.exitCode = main(process.argv.slice(2));
