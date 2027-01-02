// node apps/ai-signals/data-test.js   the rules of data.js, each one with a story that breaks it, and then the real data.
const fs = require("fs");
const path = require("path");
const { load, problems, sourceIn } = require("./data.js");
const { html } = require("./build.js");

const text = { title: "A title", says: "A fact.", why: "A reason.", try: "A step.", care: "A limit.", sample: "10 people.", behind: "A university that sells and vende." };
const good = () => ({ checked: "2026-12-30", stories: [{ id: "n261229-1", date: "2026-12-29", jobs: ["skills"], kind: "survey", source: "S", url: "https://example.com/a", en: { ...text }, es: { ...text } }] });
const breaks = (change) => { const d = good(); change(d.stories[0], d); return problems(d).length > 0; };
const tests = [
  ["a story that meets each rule passes", problems(good()).length === 0],
  ["an id with another day fails", breaks((s) => { s.id = "n261228-1"; })],
  ["a day that does not exist fails", breaks((s) => { s.date = "2026-02-30"; })],
  ["a day after the day of reading fails", breaks((s, d) => { d.checked = "2026-12-28"; })],
  ["two stories with one id fail", breaks((s, d) => d.stories.push({ ...s, url: "https://example.com/b" }))],
  ["two stories with one source fail", breaks((s, d) => d.stories.push({ ...s, id: "n261229-2" }))],
  ["a job of its own fails", breaks((s) => { s.jobs = ["hype"]; })],
  ["a story has one to three jobs, each one once", !breaks((s) => { s.jobs = ["skills", "value", "rules"]; }) && breaks((s) => { s.jobs = []; }) && breaks((s) => { delete s.jobs; }) && breaks((s) => { s.jobs = "skills"; }) && breaks((s) => { s.jobs = ["skills", "skills"]; }) && breaks((s) => { s.jobs = ["skills", "value", "rules", "check"]; })],
  ["a kind of its own fails", breaks((s) => { s.kind = "rumour"; })],
  ["a seller mark is true or it is not there", !breaks((s) => { s.sells = true; }) && breaks((s) => { s.sells = false; }) && breaks((s) => { s.sells = "yes"; })],
  ["a region is one of the list or it is not there", !breaks((s) => { s.region = "emea"; }) && breaks((s) => { s.region = "europe"; }) && breaks((s) => { s.region = ""; }) && breaks((s) => { s.latam = true; })],
  ["a source with no https fails", breaks((s) => { s.url = "http://example.com/a"; })],
  ["a story with no limit fails", breaks((s) => { s.es.care = " "; })],
  ["a step in one language only fails", breaks((s) => { delete s.es.try; })],
  ["a story with no sample fails", breaks((s) => { delete s.en.sample; }) && breaks((s) => { s.es.sample = " "; })],
  ["a story with no line on who is behind it fails", breaks((s) => { delete s.en.behind; }) && breaks((s) => { s.es.behind = " "; })],
  ["a story of a seller says what it sells, in both languages", !breaks((s) => { s.sells = true; }) && breaks((s) => { s.sells = true; s.en.behind = "A firm."; }) && breaks((s) => { s.sells = true; s.es.behind = "Una empresa."; })],
  ["a title too long for a shared link fails", breaks((s) => { s.en.title = "x".repeat(91); })],
  ["a note that is not for any reader fails", breaks((s) => { s.en.why = "Use it in your interview."; }) && breaks((s) => { s.es.why = "Sirve para tu búsqueda laboral."; })],
  ["a field that the page does not know fails", breaks((s) => { s.note = "x"; }) && breaks((s) => { s.es.note = "x"; }) && breaks((s, d) => { d.note = "x"; })],
  ["a figure in the note of this page fails, because the note is no finding", breaks((s) => { s.en.why = "It was 84% against 18%."; }) && breaks((s) => { s.en.why = "Nearly six in ten say so."; }) && breaks((s) => { s.es.why = "Casi seis de cada diez lo dicen."; }) && !breaks((s) => { s.en.why = "Take 30 minutes with two people."; })],
  ["the original of a story has an https address of its own, or it is not there", !breaks((s) => { s.original = "https://example.com/study"; }) && breaks((s) => { s.original = "http://example.com/study"; }) && breaks((s) => { s.original = s.url; })],
  ["a source in Spanish says so in English only", sourceIn({ source: "A (in Spanish)" }, "en") === "A (in Spanish)" && sourceIn({ source: "A (in Spanish)" }, "es") === "A" && html().includes('"source":"Examedia"')],
  ["a contraction fails", breaks((s) => { s.en.says = "It doesn't say."; })],
  ["a long sentence fails", breaks((s) => { s.en.says = "word ".repeat(26).trim() + "."; })],
  ["the page says that the notes for AI champions are its own view", fs.readFileSync(path.join(__dirname, "source", "index.html"), "utf8").includes("The notes for AI champions are the view of this page, not of the source.")],
  ["the real stories pass", load().stories.length > 0],
];
const failed = tests.filter(([, ok]) => !ok);
failed.forEach(([name]) => console.log("FAIL " + name));
console.log(failed.length ? `ai signals data: ${failed.length} failed` : `ai signals data: ${tests.length} cases ok, ${load().stories.length} stories`);
process.exitCode = failed.length ? 1 : 0;
