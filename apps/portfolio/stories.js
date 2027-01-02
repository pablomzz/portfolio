// How each project was built: apps/portfolio/stories/<id>.json, for the view that opens from its slide.
// A story has "need" (when a person needs it, what they may use instead, what could hold them back), "why", "choice", "shows" (what it says about the person behind it), "with" (what it is made of), six "stages" and "open" (what comes next, with its limits), each in English and Spanish.
// "say" is optional: the line under the name, when the one of the slide has a date. No story has a date.
// Each stage has "see": a file of this repository, or commit/<id>. {cases} and {caught} are counted at the build, so no text keeps an old number.
const fs = require("fs");
const path = require("path");
const { LINKEDIN } = require("./about.js");

const repo = path.join(__dirname, "..", "..");
const CODE = "https://github.com/pablomzz/portfolio";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// The six stages of Anthropic's AI-native SDLC playbook, each in one sentence of our own.
const STAGES = [
  { en: ["Plan", "An idea becomes one page that a person accepts."], es: ["Planificar", "Una idea se vuelve una página que una persona acepta."] },
  { en: ["Design", "The rules and the limits come before the code."], es: ["Diseñar", "Las reglas y los límites van antes que el código."] },
  { en: ["Build", "Claude works from a plan, inside fixed rules."], es: ["Construir", "Claude trabaja desde un plan, dentro de reglas fijas."] },
  { en: ["Test", "The work is checked before a person reviews it."], es: ["Probar", "El trabajo se revisa antes de que lo mire una persona."] },
  { en: ["Deploy", "A second session of Claude looks for mistakes, and a person approves."], es: ["Publicar", "Otra sesión de Claude busca errores, y una persona aprueba."] },
  { en: ["Maintain", "A problem becomes new work, and leaves a test."], es: ["Mantener", "Un problema se vuelve trabajo nuevo, y deja una prueba."] },
];
// Who does what: once in each story, in its first section, so a reader does not have to look for it.
const WHO = {
  en: "I decide what to build, set the rules and approve each publish. Claude writes most of the code and the tests.",
  es: "Yo decido qué se construye, pongo las reglas y apruebo cada publicación. Claude escribe la mayor parte del código y las pruebas.",
};
const PLAYBOOK = "https://claude.com/blog/the-ai-native-sdlc-playbook";

const read = (id) => {
  const file = path.join(__dirname, "stories", `${id}.json`);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
};
const NEED = ["job", "instead", "doubt"];
const texts = (s) => [...NEED.map((k) => [`need: ${k}`, s.need?.[k]]), ["why", s.why], ["choice", s.choice], ["shows", s.shows], ...(s.with || []).map((t, i) => [`with ${i + 1}`, t]), ...(s.stages || []).map((t, i) => [`stage ${i + 1}`, t]), ["open", s.open]];
const line = (p, s) => s.say || { en: p.line, es: p.es.line };
const DATE = /\b(19|20)\d\d\b|\b(January|February|March|April|June|July|August|September|October|November|December|enero|febrero|marzo|abril|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/i;
const sentences = (t) => t.split(/(?<=[.?!:])\s+/);

// What is wrong with a story, in words. The build stops on the first list that is not empty.
function problems(p, s = read(p.id)) {
  if (!s) return [`${p.name} has no story in apps/portfolio/stories/${p.id}.json`];
  const found = [];
  if (s.stages?.length !== STAGES.length) found.push(`the story of ${p.name} needs ${STAGES.length} stages`);
  if (!s.with?.length) found.push(`the story of ${p.name} does not say what it is made of`);
  for (const [name, t] of [...texts(s), ["say", line(p, s)]]) {
    if (DATE.test(`${t?.en} ${t?.es}`)) found.push(`the story of ${p.name}: "${name}" has a date`);
    for (const lang of ["en", "es"]) if (!String(t?.[lang] || "").trim()) found.push(`the story of ${p.name}: "${name}" has no text in ${lang}`);
    for (const x of sentences(t?.en || "")) if (x.split(/\s+/).length > 25) found.push(`the story of ${p.name}: a sentence of "${name}" has more than 25 words: ${x}`);
    if (/\b\w+n't\b|\b(it|that|there|what)'s\b|\w'(re|ve|ll)\b/i.test(t?.en || "")) found.push(`the story of ${p.name}: "${name}" has a contraction`);
  }
  for (const { see } of s.stages || []) {
    if (!/^commit\/[0-9a-f]{7,40}$/.test(see || "") && !(see && fs.existsSync(path.join(repo, see)))) found.push(`the story of ${p.name} points at ${see}, and that file is not here`);
  }
  return found;
}

// The numbers that change with the work: the cases of a project, and how many of 60 planted mistakes they catch (docs/sdlc/breaks.md).
function counts(p) {
  const cases = JSON.parse(fs.readFileSync(path.join(repo, p.folder, "cases.json"), "utf8")).cases.length;
  const caught = fs.readFileSync(path.join(repo, "docs", "sdlc", "breaks.md"), "utf8").match(new RegExp(`^\\| ${p.name} \\| (\\d+) of 60 \\|`, "m"))?.[1];
  if (!cases || !caught) throw new Error(`${p.name} has no count in its cases.json or in docs/sdlc/breaks.md`);
  return { cases, caught };
}

const both = (tag, t, more = "") => `<${tag}${more} data-es="${esc(t.es)}">${esc(t.en)}</${tag}>`;
// The link to a proof says what it is. Many files have a date in their name, and the page shows none.
const KINDS = [
  [/^commit\//, "See the change", "Ver el cambio"], [/cases\.json$/, "See the tests", "Ver las pruebas"], [/CLAUDE\.md$/, "See the rules", "Ver las reglas"],
  [/^docs\/intent\//, "See the accepted page", "Ver la página aceptada"], [/^docs\/spec\//, "See the spec", "Ver la especificación"], [/^docs\/plan\//, "See the plan", "Ver el plan"],
  [/^docs\/incidents\//, "See the incident record", "Ver el registro del incidente"], [/^docs\/reviews\//, "See the review", "Ver la revisión"],
  [/README\.md$/, "See the project notes", "Ver las notas del proyecto"], [/\.(html|js)$/, "See the source", "Ver el código"], [/./, "See the record", "Ver el registro"],
];
const label = (see) => { const [, en, es] = KINDS.find(([re]) => re.test(see)); return { en, es }; };
const place = (see) => `${CODE}/${see.startsWith("commit/") ? see : `blob/main/${see}`}`;

function view(p, next, door, status) {
  const n = counts(p), s = JSON.parse(JSON.stringify(read(p.id)).replace(/\{(cases|caught)\}/g, (_, k) => n[k]));
  const stage = (t, i) => `   <li><div>${both("h3", { en: STAGES[i].en[0], es: STAGES[i].es[0] })}${both("p", { en: STAGES[i].en[1], es: STAGES[i].es[1] })}</div>
    <div>${both("p", t)}<a href="${place(t.see)}" target="_blank" rel="noopener">${both("span", label(t.see))}<span class="vh">: ${both("span", { en: STAGES[i].en[0], es: STAGES[i].es[0] })}</span></a></div></li>`;
  const name = { en: p.name, es: p.es.name };
  return ` <article data-of="${p.id}"${p.status === "decommissioned" ? ' class="past"' : ""} aria-labelledby="${p.id}-how" style="--own:${p.colour}" hidden>
  <header class="light">
   <p class="top"><a class="back" href="#projects--${p.id}" data-es="Proyectos">Projects</a><button type="button" class="tongue" lang="es">Español</button></p>
   <h1 id="${p.id}-how" tabindex="-1"><span data-es="Cómo se hizo">How it was built</span><span class="vh">: </span>${both("b", name)}</h1>
   ${status(p)}
   ${both("p", line(p, s), ' class="say"')}
   <p class="act"><a ${door(p)}</span>&nbsp;${both("span", name)}</a></p>
   <a class="look" ${door(p).split(">")[0]} tabindex="-1" aria-hidden="true"><img alt="" loading="lazy" sizes="500px" width="1440" height="900"></a>
  </header>
  <section class="shows"><h2 data-es="Qué muestra de mi trabajo">What it shows about my work</h2>
   ${both("p", WHO, ' class="hands"')}
   ${both("p", s.shows)}</section>
  <section class="need"><h2 data-es="Para qué necesidad es">The need it is for</h2>
   <p class="hands" data-es="Es la necesidad para la que diseño, contada desde el lado de quien la tiene.">This is the need that I design for, told from the side of the person who has it.</p>
   ${both("p", s.need.job, ' class="job"')}
   <div><div>${both("h3", { en: "What people may use instead", es: "Qué se puede usar en su lugar" })}${both("p", s.need.instead)}</div>
   <div>${both("h3", { en: "What could hold them back", es: "Qué puede frenar" })}${both("p", s.need.doubt)}</div></div></section>
  <div class="why">
   <section><h2 data-es="Para qué existe">Why it exists</h2>${both("p", s.why)}</section>
   <section><h2 data-es="La decisión de fondo">The choice behind it</h2>${both("p", s.choice)}</section>
   <section><h2 data-es="Con qué está hecho">What it is made of</h2><ul>${s.with.map((t) => both("li", t)).join("")}</ul></section>
  </div>
  <section class="stages"><h2 data-es="El SDLC nativo de IA, etapa por etapa">The AI-native SDLC, stage by stage</h2>
   <p class="hands" data-es="Las seis etapas de construir software con agentes de IA.">The six stages of building software with AI agents.</p>
   <ol>
${s.stages.map(stage).join("\n")}
   </ol></section>
  <section class="left"><h2 data-es="Lo que sigue">What comes next</h2>${both("p", s.open)}</section>
  <footer><p><span data-es="Las etapas son las de">The stages are those of</span> <a href="${PLAYBOOK}" target="_blank" rel="noopener" data-es="la guía de Anthropic para el SDLC nativo de IA">Anthropic's AI-native SDLC playbook</a>. <span data-es="Este trabajo es independiente: Anthropic no lo hizo, no lo revisó ni lo respalda.">This work is independent: Anthropic did not make, review or endorse it.</span> <a href="${CODE}/blob/main/docs/sdlc/tour.md" target="_blank" rel="noopener" data-es="Un recorrido de cinco minutos por todo el trabajo">A tour of the whole work in five minutes</a></p>
   <p class="act"><a ${door(p)}</span>&nbsp;${both("span", name)}</a><a class="how" href="#${next.id}-built"><span data-es="Sigue:">Next:</span>&nbsp;${both("span", { en: next.name, es: next.es.name })}</a><a class="how" href="#about" data-es="Sobre mí">About me</a><a class="how" href="${LINKEDIN}" target="_blank" rel="noopener" data-es="Escribime en LinkedIn">Write to me on LinkedIn</a></p></footer>
 </article>`;
}

// door: where "Open" leads, and its word. status: how the project stands. build.js knows both. "Next" goes round the projects in "on" only.
const views = (projects, door, status, on = projects) => projects.map((p) => view(p, on[(on.indexOf(p) + 1) % on.length], door, status)).join("\n");

module.exports = { problems, views, read, STAGES };
