// Who is behind the projects: apps/portfolio/about.json, for the first slide and for the view #about.
// Each fact is in the owner's own CV. No client and no internal tool of a company is named here. The owner approved each line in "work", and each number from work.
const fs = require("fs");
const path = require("path");
const about = require("./about.json");

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const both = (tag, t, more = "") => `<${tag}${more} data-es="${esc(t.es)}">${esc(t.en)}</${tag}>`;
const nth = (t, i) => ({ en: t.en[i], es: t.es[i] });
const LINKEDIN = "https://www.linkedin.com/in/pablomzz/";
const CODE = "https://github.com/pablomzz/portfolio/blob/main/";
const COLOUR = "#1868db";
const PAIRS = ["facts", "work", "steps", "path", "more"], LINES = ["intro", "first", "checked", "proof", "data", "siteData"];

// What is wrong with one text: it is not there, or it is not plain English.
function plain(page, at, t, lang) {
  if (!String(t || "").trim()) return [`${page}: "${at}" has no text in ${lang}`];
  if (lang !== "en") return [];
  const found = t.split(/(?<=[.?!:])\s+/).filter((s) => s.split(/\s+/).length > 25).map((s) => `${page}: a sentence of "${at}" has more than 25 words: ${s}`);
  if (/\b\w+n't\b|\b(it|that|there|what)'s\b|\w'(re|ve|ll)\b/i.test(t)) found.push(`${page}: "${at}" has a contraction`);
  return found;
}

// What is wrong with the texts, in words. The build stops on the first list that is not empty.
function problems(projects, a = about) {
  const found = [], text = (at, t, lang) => found.push(...plain("the page about Pablo", at, t, lang));
  for (const lang of ["en", "es"]) {
    for (const k of ["role", "label", "line", "here", "siteHere", "all", "words", "limits"]) text(k, a[k]?.[lang], lang);
    for (const k of PAIRS) for (const [i, t] of (a[k] || []).entries()) for (const n of [0, 1]) text(`${k} ${i + 1}`, t[lang]?.[n], lang);
    for (const k of LINES) for (const [i, t] of (a[k] || []).entries()) text(`${k} ${i + 1}`, t[lang], lang);
  }
  for (const k of [...PAIRS, ...LINES]) if (!a[k]?.length) found.push(`the page about Pablo has no "${k}"`);
  for (const { id } of [...(a.first || []), ...(a.proof || [])]) if (id !== "about" && !projects.some((p) => p.id === id)) found.push(`the page about Pablo points at ${id}, and that is no project`);
  for (const { see } of a.checked || []) if (!fs.existsSync(path.join(__dirname, "..", "..", String(see).split("#")[0]))) found.push(`the page about Pablo points at ${see}, and that file is not here`);
  return found;
}

const write = (cls) => `<a class="${cls}" href="${LINKEDIN}" target="_blank" rel="noopener" data-es="Escribime">Write to me</a>`;

function slide(site) {
  return `  <div class="slide light me" id="about" role="group" aria-roledescription="slide" data-es-role="diapositiva" aria-labelledby="about-name" style="--own:${COLOUR}" data-colour="${COLOUR}">
   ${both("p", about.label, ' class="what"')}
   ${both("p", about.role, ' class="label"')}
   <h2 id="about-name">${esc(about.name)}</h2>
   ${both("p", about.line, ' class="say"')}
   <div class="act"><a href="#about" data-es="Sobre mí">About me</a>${write("how")}</div>
   <ul class="facts">
${about.facts.map((t) => `    <li>${both("b", nth(t, 0))}${both("span", nth(t, 1))}</li>`).join("\n")}
   </ul>
   <h3 data-es="Para empezar">Start here</h3>
   <ol class="first">
${about.first.map((t) => `    <li><a href="#${t.id === "about" ? t.id : `${t.id}-built`}">${both("span", t)}</a></li>`).join("\n")}
    <li class="all"><button type="button" id="all">${both("span", about.all)}</button></li>
   </ol>
   ${both("p", site ? about.siteHere : about.here, ' class="can"')}
   <div class="intro">${about.intro.slice(0, 2).map((x) => both("p", x)).join("")}</div>
   ${both("p", about.words, ' class="words"')}
  </div>`;
}

const blocks = (list) => list.map((t) => `   <div>${both("h3", nth(t, 0))}${both("p", nth(t, 1))}</div>`).join("\n");

function view(projects, site) {
  const of = (id) => projects.find((p) => p.id === id);
  return ` <article data-of="about" aria-labelledby="about-how" style="--own:${COLOUR}" hidden>
  <header class="light">
   <p class="top"><a class="back" href="#projects" data-es="Inicio">Home</a><button type="button" class="tongue" lang="es">Español</button></p>
   <h1 id="about-how" tabindex="-1">${both("span", about.label, ' class="what"')}<span class="vh">. </span>${both("span", about.role)}<span class="vh">: </span><b>${esc(about.name)}</b></h1>
   ${both("p", about.line, ' class="say"')}
   <p class="act"><a href="${LINKEDIN}" target="_blank" rel="noopener" data-es="Escribime en LinkedIn">Write to me on LinkedIn</a><button type="button" id="print" data-es="Imprimir o guardar en PDF">Print or save as PDF</button></p>
  </header>
  <section class="shows"><h2 data-es="Quién soy">Who I am</h2><div>${about.intro.map((x) => both("p", x)).join("")}</div></section>
  <section class="ways four"><h2 data-es="Cómo trabajo, de a pasos chicos">How I work, in small steps</h2><div>
${blocks(about.steps)}
  </div></section>
  <section class="ways four"><h2 data-es="Qué hago en las empresas">What I do in companies</h2><div>
${blocks(about.work)}
  </div></section>
  <section class="path"><h2 data-es="Cómo llegué hasta acá">How I got here</h2><ul>
${about.path.map((t) => `   <li><b>${t.from}${both("span", { en: ` to ${t.to.en}`, es: ` a ${t.to.es}` })}</b><div>${both("h3", nth(t, 0))}${both("p", nth(t, 1))}</div></li>`).join("\n")}
  </ul></section>
  <section class="proof"><h2 data-es="Dónde verlo">Where to see it</h2><ul>
${about.proof.map((t) => { const p = of(t.id); return `   <li><h3>${both("span", { en: p.label, es: p.es.label })}</h3><div>${both("p", t)}<a href="#${p.id}-built">${both("span", { en: p.name, es: p.es.name })}</a></div></li>`; }).join("\n")}
  </ul></section>
  <section class="ways checked"><h2 data-es="Números que se pueden revisar, de mis propios proyectos">Numbers that you can check, from my own projects</h2><div>
${about.checked.map((t) => `   <div>${both("h3", { en: t.n, es: t.nes || t.n })}${both("p", t)}<a href="${CODE}${t.see}" target="_blank" rel="noopener"><span data-es="Ver el registro">See the record</span><span class="vh">: ${both("span", { en: t.n, es: t.nes || t.n })}</span></a></div>`).join("\n")}
  </div><p class="act"><a class="how" href="#mistakes" data-es="En qué se equivocó la IA acá">What AI got wrong here</a></p></section>
  <section class="also"><h2 data-es="Lo que aprendí y comparto">What I learned, and what I share</h2><dl>
${about.more.map((t) => `   <div>${both("dt", nth(t, 0))}${both("dd", nth(t, 1))}</div>`).join("\n")}
  </dl></section>
  <section class="left"><h2 data-es="Quién hace qué">Who does what here</h2>${both("p", about.limits)}</section>
  <section class="left"><h2 id="your-data" tabindex="-1" data-es="Qué pasa con tus datos">What happens with your data</h2><div>${(site ? about.siteData : about.data).map((x) => both("p", x)).join("")}</div></section>
  <footer><p><span data-es="¿Querés hablar sobre la IA en tu equipo?">Do you want to talk about AI in your team?</span> linkedin.com/in/pablomzz</p>
   <p class="act"><a href="${LINKEDIN}" target="_blank" rel="noopener" data-es="Escribime en LinkedIn">Write to me on LinkedIn</a><a class="how" href="https://github.com/pablomzz/portfolio" target="_blank" rel="noopener" data-es="Mirá el código">See the code</a></p></footer>
 </article>`;
}

module.exports = { problems, slide, view, about, both, plain, CODE, COLOUR, LINKEDIN };
