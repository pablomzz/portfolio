// Who is behind the projects: apps/portfolio/about.json, for the first slide and for the view #about.
// Each fact is in the owner's own CV. No client and no internal tool of a company is named, and the one number from his work there is one that he approved for this page.
const about = require("./about.json");

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const both = (tag, t, more = "") => `<${tag}${more} data-es="${esc(t.es)}">${esc(t.en)}</${tag}>`;
const nth = (t, i) => ({ en: t.en[i], es: t.es[i] });
const LINKEDIN = "https://www.linkedin.com/in/pablomzz/";
const COLOUR = "#1868db";
const PAIRS = ["facts", "ways", "path", "more"], LINES = ["first", "proof"];

// What is wrong with the texts, in words. The build stops on the first list that is not empty.
function problems(projects, a = about) {
  const found = [], text = (at, t, lang) => {
    if (!String(t || "").trim()) found.push(`the page about Pablo: "${at}" has no text in ${lang}`);
    else if (lang === "en") {
      for (const s of t.split(/(?<=[.?!:])\s+/)) if (s.split(/\s+/).length > 25) found.push(`the page about Pablo: a sentence of "${at}" has more than 25 words: ${s}`);
      if (/\b\w+n't\b|\b(it|that|there|what)'s\b|\w'(re|ve|ll)\b/i.test(t)) found.push(`the page about Pablo: "${at}" has a contraction`);
    }
  };
  for (const lang of ["en", "es"]) {
    for (const k of ["label", "line", "short", "limits"]) text(k, a[k]?.[lang], lang);
    for (const k of PAIRS) for (const [i, t] of (a[k] || []).entries()) for (const n of [0, 1]) text(`${k} ${i + 1}`, t[lang]?.[n], lang);
    for (const k of LINES) for (const [i, t] of (a[k] || []).entries()) text(`${k} ${i + 1}`, t[lang], lang);
  }
  for (const k of [...PAIRS, ...LINES]) if (!a[k]?.length) found.push(`the page about Pablo has no "${k}"`);
  for (const { id } of LINES.flatMap((k) => a[k] || [])) if (!projects.some((p) => p.id === id)) found.push(`the page about Pablo points at ${id}, and that is no project`);
  return found;
}

const write = (cls) => `<a class="${cls}" href="${LINKEDIN}" target="_blank" rel="noopener" data-es="Escribime">Write to me</a>`;

function slide() {
  return `  <div class="slide light me" id="about" role="group" aria-roledescription="slide" data-es-role="diapositiva" aria-labelledby="about-name" style="--own:${COLOUR}" data-colour="${COLOUR}">
   ${both("p", about.label, ' class="label"')}
   <h2 id="about-name">${esc(about.name)}</h2>
   ${both("p", about.line, ' class="say"')}
   <div class="act"><a href="#about" data-es="Sobre mí">About me</a>${write("how")}</div>
   <ul class="facts">
${about.facts.map((t) => `    <li>${both("b", nth(t, 0))}${both("span", nth(t, 1))}</li>`).join("\n")}
   </ul>
   <h3 data-es="Para empezar">Start here</h3>
   <ol class="first">
${about.first.map((t) => `    <li><a href="#${t.id}-built">${both("span", t)}</a></li>`).join("\n")}
   </ol>
  </div>`;
}

function view(projects) {
  const of = (id) => projects.find((p) => p.id === id);
  return ` <article data-of="about" aria-labelledby="about-how" style="--own:${COLOUR}" hidden>
  <header class="light">
   <p class="top"><a class="back" href="#projects" data-es="Inicio">Home</a><button type="button" class="tongue" lang="es">Español</button></p>
   <h1 id="about-how" tabindex="-1">${both("span", about.label)}<span class="vh">: </span><b>${esc(about.name)}</b></h1>
   ${both("p", about.line, ' class="say"')}
   <p class="act"><a href="${LINKEDIN}" target="_blank" rel="noopener" data-es="Escribime en LinkedIn">Write to me on LinkedIn</a></p>
  </header>
  <section class="shows"><h2 data-es="En pocas palabras">In short</h2>${both("p", about.short)}</section>
  <section class="ways"><h2 data-es="Cómo trabajo">How I work</h2><div>
${about.ways.map((t) => `   <div>${both("h3", nth(t, 0))}${both("p", nth(t, 1))}</div>`).join("\n")}
  </div></section>
  <section class="proof"><h2 data-es="Dónde verlo">Where to see it</h2><ul>
${about.proof.map((t) => { const p = of(t.id); return `   <li><h3>${both("span", { en: p.label, es: p.es.label })}</h3><div>${both("p", t)}<a href="#${p.id}-built">${both("span", { en: p.name, es: p.es.name })}</a></div></li>`; }).join("\n")}
  </ul></section>
  <section class="path"><h2 data-es="El recorrido">The path</h2><ul>
${about.path.map((t) => `   <li><b>${t.from}</b><div>${both("h3", nth(t, 0))}${both("p", nth(t, 1))}</div></li>`).join("\n")}
  </ul></section>
  <section class="also"><h2 data-es="Y además">Also</h2><dl>
${about.more.map((t) => `   <div>${both("dt", nth(t, 0))}${both("dd", nth(t, 1))}</div>`).join("\n")}
  </dl></section>
  <section class="left"><h2 data-es="Quién hace qué">Who does what here</h2>${both("p", about.limits)}</section>
  <footer><p><span data-es="¿Querés hablar sobre la IA en tu equipo?">Do you want to talk about AI in your team?</span> linkedin.com/in/pablomzz</p>
   <p class="act"><a href="${LINKEDIN}" target="_blank" rel="noopener" data-es="Escribime en LinkedIn">Write to me on LinkedIn</a><a class="how" href="https://github.com/pablomzz/portfolio" target="_blank" rel="noopener" data-es="Mirá el código">See the code</a></p></footer>
 </article>`;
}

module.exports = { problems, slide, view, about, COLOUR, LINKEDIN };
