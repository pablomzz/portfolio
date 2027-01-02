// The stories of the page, and the rules that each one must meet. A story that breaks one stops the build.
const fs = require("fs");
const path = require("path");

// The jobs of an AI champion. A story stands under each one that it helps with, as a hashtag.
const JOBS = ["spread", "support", "redesign", "skills", "value", "check", "rules", "people"];
const KINDS = ["study", "survey", "usage", "opinion", "policy"];
// Where the people or the rules of a story are. A story about many countries, or one that does not say, has none.
const REGIONS = ["latam", "us-canada", "emea", "apac"];
const TEXTS = ["title", "says", "why", "care", "sample", "behind"];
// A step is there in both languages or in neither.
const MAYBE = ["try"];
// Who is behind a story names what a seller sells, since no other line on the card does.
const SAYS_IT_SELLS = { en: /\bsells\b/, es: /\bvende\b/ };
// The whole data goes into the page, so no field that is not on this list gets in.
const FIELDS = ["id", "date", "jobs", "kind", "source", "url", "original", "region", "sells", "en", "es"];
// The note "why" is the view of the page, and a reader cannot tell a figure in it from an opinion. A figure of the source goes into "says".
const FIGURE = /\d\s?%|\bin (five|ten|a hundred)\b|\bde cada (cinco|diez|cien)\b|\bper cent\b|\bpor ciento\b/i;
// The page is for any reader, so no text speaks of one person's own plans.
const PRIVATE = /\b(job search|your interview|hiring manager|recruiter|b[úu]squeda laboral|tu entrevista)\b/i;
const CONTRACTION = /\b\w+(n't|'re|'ve|'ll|'d|'m)\b|\b(it|that|there|what|who)'s\b/i;
const SENTENCES = (text) => text.split(/(?<=[.?!])\s+/);
const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "") && new Date(d + "T00:00:00Z").toISOString().slice(0, 10) === d;

function problems(data) {
  if (!isDay(data.checked) || !Array.isArray(data.stories) || !data.stories.length) return ["news.json needs a day in \"checked\" and a list of stories"];
  const found = Object.keys(data).filter((k) => k !== "checked" && k !== "stories").map((k) => `news.json has a field that is not known: ${k}`), ids = new Set(), urls = new Set();
  for (const s of data.stories) {
    const bad = (what) => found.push(`${s.id}: ${what}`);
    // The id holds the day, and the ratings database takes only this shape (apps/reviews/setup.sql).
    if (!isDay(s.date)) bad("needs the day of its source");
    else if (!new RegExp(`^n${s.date.slice(2).replace(/-/g, "")}-[1-9]$`).test(s.id || "")) bad("needs an id of n, its day as yymmdd, a hyphen and one digit");
    else if (s.date > data.checked) bad("has a day after the day of reading");
    if (ids.has(s.id)) bad("has the id of another story");
    if (urls.has(s.url)) bad("has the source of another story");
    ids.add(s.id); urls.add(s.url);
    if (!Array.isArray(s.jobs) || !s.jobs.length || s.jobs.length > 3 || new Set(s.jobs).size !== s.jobs.length || s.jobs.some((j) => !JOBS.includes(j))) bad(`needs one to three jobs, each one once: ${JOBS.join(", ")}`);
    if (!KINDS.includes(s.kind)) bad(`needs a kind of source: ${KINDS.join(", ")}`);
    if (!/^https:\/\/[\w.-]+\/\S*$/.test(s.url || "")) bad("needs the https address of its source");
    if ("original" in s && (!/^https:\/\/[\w.-]+\/\S*$/.test(s.original) || s.original === s.url)) bad("has an \"original\" that is not the https address of another page: leave it out when the source is the original");
    if (!String(s.source || "").trim()) bad("needs the name of its source");
    if ("sells" in s && s.sells !== true) bad("has \"sells\" that is not true: leave it out when nobody in the story sells what it reports on");
    if ("region" in s && !REGIONS.includes(s.region)) bad(`has a region that is not known: ${REGIONS.join(", ")}, or leave it out`);
    for (const k of Object.keys(s)) if (!FIELDS.includes(k)) bad(`has a field that is not known: ${k}`);
    if (PRIVATE.test(`${s.source} ${s.url}`)) bad("has a source that is not for any reader");
    for (const lang of ["en", "es"]) {
      const t = s[lang] || {};
      for (const k of Object.keys(t)) if (!MAYBE.includes(k) && !TEXTS.includes(k)) bad(`has a field that is not known in ${lang}: ${k}`);
      for (const k of TEXTS) if (!String(t[k] || "").trim()) bad(`has no "${k}" in ${lang}`);
      if (FIGURE.test(t.why || "")) bad(`has a figure in "why" in ${lang}: move it to "says", because "why" is the view of this page`);
      if (String(t.title || "").length > 90) bad(`has a title of more than 90 characters in ${lang}, and a shared link cuts it`);
      for (const [k, v] of Object.entries(t)) if (PRIVATE.test(v)) bad(`"${k}" in ${lang} is not for any reader: ${PRIVATE.exec(v)[0]}`);
    }
    for (const k of MAYBE) if (Boolean(String(s.en?.[k] || "").trim()) !== Boolean(String(s.es?.[k] || "").trim())) bad(`has "${k}" in one language only`);
    if (s.sells) for (const lang of ["en", "es"]) if (!SAYS_IT_SELLS[lang].test(s[lang]?.behind || "")) bad(`is from a seller, and "behind" in ${lang} does not say what it sells`);
    for (const v of Object.values(s.en || {})) {
      if (CONTRACTION.test(v)) bad(`has a contraction: ${CONTRACTION.exec(v)[0]}`);
      for (const x of SENTENCES(v)) if (x.split(/\s+/).length > 25) bad(`has a sentence of more than 25 words: ${x.slice(0, 80)}`);
    }
  }
  return found;
}

function load() {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, "source", "news.json"), "utf8")), bad = problems(data);
  if (bad.length) throw new Error(bad.join("; "));
  return data;
}

// "(in Spanish)" after the name of a source is for a reader in English.
const sourceIn = (s, lang) => (lang === "es" ? s.source.replace(/ \(in Spanish\)$/, "") : s.source);

module.exports = { load, problems, sourceIn, JOBS, KINDS, REGIONS };
