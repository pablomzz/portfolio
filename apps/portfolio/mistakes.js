// What the AI got wrong here: apps/portfolio/mistakes.json, for the view #mistakes.
// Each mistake has a record in this repository, and the text says no more than its record.
const fs = require("fs");
const path = require("path");
const { both, plain, CODE, COLOUR } = require("./about.js");
const mistakes = require("./mistakes.json");

// What is wrong with the texts, in words. The build stops on the first list that is not empty.
function problems(m = mistakes) {
  const found = [], text = (at, t) => { for (const lang of ["en", "es"]) found.push(...plain("the page about mistakes", at, t?.[lang], lang)); };
  for (const k of ["label", "title", "line", "helped", "missing"]) text(k, m[k]);
  if (!m.list?.length) found.push("the page about mistakes has no list");
  for (const [i, x] of (m.list || []).entries()) {
    for (const k of ["name", "what", "then"]) text(`${k} ${i + 1}`, x[k]);
    if (!x.see || !fs.existsSync(path.join(__dirname, "..", "..", x.see))) found.push(`the page about mistakes points at ${x.see}, and that file is not here`);
  }
  return found;
}

function view() {
  return ` <article data-of="mistakes" aria-labelledby="mistakes-title" style="--own:${COLOUR}" hidden>
  <header class="light">
   <p class="top"><a class="back" href="#projects" data-es="Inicio">Home</a><button type="button" class="tongue" lang="es">Español</button></p>
   <h1 id="mistakes-title" tabindex="-1">${both("span", mistakes.label)}<span class="vh">: </span>${both("b", mistakes.title)}</h1>
   ${both("p", mistakes.line, ' class="say wide"')}
  </header>
  <section class="proof"><h2 data-es="Qué pasó, y qué cambió">What happened, and what changed</h2><ul>
${mistakes.list.map((x) => `   <li>${both("h3", x.name)}<div>${both("p", x.what)}${both("p", x.then)}<a href="${CODE}${x.see}" target="_blank" rel="noopener"><span data-es="Ver el registro">See the record</span><span class="vh">: ${both("span", x.name)}</span></a></div></li>`).join("\n")}
  </ul></section>
  <section class="left"><h2 data-es="Cómo se encontraron">How they were found</h2>${both("p", mistakes.helped)}</section>
  <section class="left"><h2 data-es="Qué falta acá">What is missing here</h2>${both("p", mistakes.missing)}</section>
  <footer><p class="act"><a href="#about" data-es="Sobre mí">About me</a><a class="how" href="${CODE}docs/incidents/README.md" target="_blank" rel="noopener" data-es="Mirá todos los registros">See all the records</a></p></footer>
 </article>`;
}

module.exports = { problems, view, mistakes };
