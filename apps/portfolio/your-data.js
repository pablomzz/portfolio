// What happens with the data of a visitor, for the view #your-data. The texts are "data" and "siteData" in apps/portfolio/about.json.
// On the site a person can also delete here what a project keeps in this browser: page.html fills #kept (listKept).
const { both, about, COLOUR } = require("./about.js");

function view(site) {
  return ` <article data-of="your-data" aria-labelledby="data-title" style="--own:${COLOUR}" hidden>
  <header class="light">
   <p class="top"><a class="back" href="#projects" data-es="Inicio">Home</a><button type="button" class="tongue" lang="es">Español</button></p>
   <h1 id="data-title" tabindex="-1"><span data-es="Privacidad">Privacy</span><span class="vh">: </span><b data-es="Qué pasa con tus datos">What happens with your data</b></h1>
  </header>
  <section class="left"><h2 data-es="Qué se guarda, y dónde">What is kept, and where</h2><div>${(site ? about.siteData : about.data).map((x) => both("p", x)).join("")}</div></section>
  ${site ? `<section class="left"><h2 data-es="Borrar lo que guardaste">Delete what you saved</h2><div id="kept" tabindex="-1"></div></section>` : ""}
  <footer><p class="act"><a class="how" href="#mistakes" data-es="En qué se equivocó la IA acá">What AI got wrong here</a></p></footer>
 </article>`;
}

module.exports = { view };
