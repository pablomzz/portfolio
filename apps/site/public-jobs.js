// node apps/site/public-jobs.js --self-test
// node apps/site/public-jobs.js <folder of a built site>
// Reads the finished files of the Job Funnel on the site, which anyone can open, and fails closed for files: one that is not in the list
// stops the build. The jobs and the companies must be the made-up ones of apps/job-funnel/sample/, one by one, whatever folder somebody
// builds from. The libraries, the fonts and the list of courses must be the files of the repository, and a page may name only the web
// addresses in HOSTS. It cannot know that a sentence in a page is about a real person: a reader of the change does that.
const fs = require("fs");
const os = require("os");
const path = require("path");
const funnel = require("../job-funnel/build.js");

const HOME = path.join(__dirname, "..", "job-funnel"), DATA = ["companies.json", "jobs-core.json", "jobs-detail.json"];
const sample = () => ({ ...funnel.encode(JSON.parse(fs.readFileSync(path.join(HOME, "sample", "jobs.json"), "utf8"))), companies: JSON.parse(fs.readFileSync(path.join(HOME, "sample", "companies.json"), "utf8")) });
const walk = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true, recursive: true }).filter((f) => !f.isDirectory()).map((f) => path.relative(dir, path.join(f.parentPath, f.name)).split(path.sep).join("/")).sort() : []);
// What no page of the project may hold: an address of a person, a phone number, a page of a private person, and the scores of one reader.
const NEVER = [
  ["an email address", /[\w.+-]+@(?!example\.(?:com|org)\b)[\w-]+\.[a-z]{2,}/i],
  ["a phone number", /\+\d{1,3}[\s-]?\(?\d{2,4}\)?[\s-]?\d{3,4}[\s-]?\d{3,4}\b/],
  ["the page of a private person", /linkedin\.com\/(?:in|pub|posts|feed)\/(?!example\b)[\w%-]{3,}|lnkd\.in\/\w+/i],
  ["a real posting", /(?:greenhouse\.io|lever\.co|ashbyhq\.com|linkedin\.com\/jobs\/view|myworkdayjobs\.com|smartrecruiters\.com)\/[\w%-]+/i],
  ["the scores of one person", /const ORIGINAL=true;/],
];

const HOSTS = new Set(["www.w3.org", "fonts.googleapis.com", "fonts.gstatic.com", "claude.ai", "www.credly.com", "www.linkedin.com", "www.glassdoor.com", "www.coursera.org", "news.google.com", "cdnjs.cloudflare.com"]);

function problems(dest) {
  const pages = path.join(dest, "projects", "job-funnel"), data = path.join(dest, "projects", "jobs-data"), out = [], source = walk(path.join(HOME, "site")), made = sample();
  const readable = new Set([...source, ...source.filter((f) => !/^(?:lib|fonts)\//.test(f)).map((f) => `es/${f}`)]);
  if (!fs.existsSync(pages)) return walk(data).map((f) => `jobs-data/${f} is there without its board`);
  for (const f of walk(pages)) {
    if (!readable.has(f)) out.push(`job-funnel/${f} is no file of the project`);
    if (/^(?:lib|fonts)\/|^resources\.json$/.test(f) && readable.has(f) && !fs.readFileSync(path.join(pages, f)).equals(fs.readFileSync(path.join(HOME, "site", f)))) out.push(`job-funnel/${f} is not the file of the repository`);
    if (/^(?:es\/)?(?:lib|fonts)\//.test(f) || !/\.(?:html|js|css|json)$/.test(f)) continue;
    const text = fs.readFileSync(path.join(pages, f), "utf8");
    if (!/resources\.json$/.test(f)) for (const [, host] of text.matchAll(/https?:\/\/([\w.-]+)/g)) if (!HOSTS.has(host.toLowerCase())) out.push(`job-funnel/${f} leads to ${host}`);
    for (const [what, sign] of NEVER) if (sign.test(text)) out.push(`job-funnel/${f} has ${what}`);
  }
  if (walk(data).join() !== DATA.join()) out.push(`jobs-data/ has ${walk(data).join(", ") || "nothing"}`);
  // No other folder has such a file either.
  out.push(...walk(dest).filter((f) => /(?:^|\/)(?:jobs[\w-]*|companies|recruit\w*|owner\w*|cv\w*)\.json$|\.(?:pdf|docx?|csv|xlsx?)$/i.test(f) && !DATA.includes(f.replace(/^projects\/jobs-data\//, ""))).map((f) => `${f} can hold a job or a CV`));
  for (const [name, key] of [["jobs-core.json", "core"], ["jobs-detail.json", "detail"], ["companies.json", "companies"]]) {
    let got = null; try { got = JSON.stringify(JSON.parse(fs.readFileSync(path.join(data, name), "utf8"))); } catch { /* not there, or not whole */ }
    if (got !== JSON.stringify(made[key])) out.push(`jobs-data/${name} is not the made-up one of sample/`);
  }
  // The sample itself stays made up: companies that end in "Example", and addresses where nobody lives.
  for (const r of made.core.r) if (!/ Example$/.test(r[2]) || !/^https:\/\/example\.com\//.test(r[4]) || !/^sample-\d+$/.test(r[0])) out.push(`${r[0]} of sample/ does not look made up`);
  if (made.core.made !== 1) out.push("the jobs do not say that they are made up");
  for (const c of Object.values(made.companies.c)) if (!/ Example$/.test(c.n) || "gd" in c || "ai" in c) out.push(`${c.n} of sample/ has a real name or a rating`);
  return out;
}

function selfTest() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "public-jobs-")), at = (...p) => path.join(root, "projects", ...p);
  funnel.build(at("job-funnel"));
  fs.mkdirSync(at("jobs-data"));
  for (const f of DATA) fs.renameSync(at("job-funnel", f), at("jobs-data", f));
  const edit = (file, change) => { const was = fs.readFileSync(file, "utf8"); fs.writeFileSync(file, change(was)); return () => fs.writeFileSync(file, was); };
  const add = (file, text = "{}") => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); return () => fs.rmSync(file); };
  const core = at("jobs-data", "jobs-core.json"), row = (change) => () => edit(core, (t) => { const d = JSON.parse(t); change(d); return JSON.stringify(d); });
  edit(at("job-funnel", "index.html"), (t) => t.replace("const ORIGINAL=true;", "const ORIGINAL=false;"));
  const cases = [
    ["the made-up jobs pass", () => () => {}, null],
    ["one real job more stops", row((d) => d.r.push(["real-1", ...d.r[0].slice(1)])), /jobs-core/],
    ["another name of a company stops", row((d) => { d.r[0][2] = "A Real Company"; }), /jobs-core/],
    ["a list that does not say that it is made up stops", row((d) => { delete d.made; }), /jobs-core/],
    ["a rating of a company stops", () => edit(at("jobs-data", "companies.json"), (t) => t.replace('"t": "P",', '"t": "P", "gd": [4, 10, ""],')), /companies\.json/],
    ["a broken file stops", () => edit(core, (t) => t.slice(0, 200)), /jobs-core/],
    ["the private part of the owner stops", () => add(at("jobs-data", "owner.json")), /jobs-data\/ has/],
    ["the picks of a recruiter stop", () => add(at("job-funnel", "recruit.json")), /no file of the project/],
    ["a CV stops, in any folder", () => add(path.join(root, "pictures", "cv.pdf"), "x"), /can hold a job or a CV/],
    ["a second list of jobs stops, in any folder", () => add(at("coreuta", "jobs-core.json")), /can hold a job or a CV/],
    ["the address of a person in a page stops", () => edit(at("job-funnel", "coach.js"), (t) => t + "// ana" + "@" + "mail.test.com"), /coach\.js has an email/],
    ["the page of a recruiter stops", () => edit(at("job-funnel", "cv.js"), (t) => t + "// https://www.linkedin.com/" + "in/ana-muestra"), /private person/],
    ["a real posting in a page stops", () => edit(at("job-funnel", "index.html"), (t) => t + "<!-- https://jobs.lever.co/" + "acme -->"), /real posting/],
    ["the page of a company for its jobs stops", () => edit(at("job-funnel", "index.html"), (t) => t + "<!-- https://careers.acme.test/role/1 -->"), /leads to careers\.acme\.test/],
    ["a changed library stops", () => edit(at("job-funnel", "lib", "pdf.min.js"), (t) => t + "//"), /pdf\.min\.js is not the file/],
    ["a changed list of courses stops", () => edit(at("job-funnel", "resources.json"), (t) => t + " "), /resources\.json is not the file/],
    ["the private part of the owner stops, in any folder", () => add(at("coreuta", "owner.json")), /can hold a job or a CV/],
    ["the scores of one person stop", () => edit(at("job-funnel", "index.html"), (t) => t.replace("const ORIGINAL=false;", "const ORIGINAL=true;")), /scores of one person/],
  ];
  const bad = cases.filter(([, change, want]) => { const back = change(), found = problems(root); back(); return want ? !found.some((f) => want.test(f)) : found.length; });
  if (problems(root).length) bad.push(["the folder is as it was"]);
  fs.rmSync(root, { recursive: true });
  bad.forEach(([name]) => console.log("FAIL " + name));
  console.log(bad.length ? `public jobs self-test: ${bad.length} failed` : `public jobs self-test: ${cases.length} cases ok`);
  return bad.length ? 1 : 0;
}

if (require.main === module) {
  const arg = process.argv[2];
  if (!arg) { console.error("usage: node apps/site/public-jobs.js --self-test | <folder of a built site>"); process.exit(2); }
  const found = arg === "--self-test" ? null : problems(arg);
  if (found) { found.forEach((f) => console.log("NOT PUBLIC " + f)); console.log(found.length ? `public jobs: ${found.length} problem(s)` : "public jobs: ok"); }
  process.exitCode = found ? (found.length ? 1 : 0) : selfTest();
}
module.exports = { problems };
