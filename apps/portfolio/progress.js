// The view #progress: a person brings what they saved on the old page of a project. moved/ makes those old pages.
// The texts are here. What the view does is in bring.js, and the names that a project saves under are in saved.js.
const { both, plain, COLOUR } = require("./about.js");

const TEXT = {
  label: { en: "From another page", es: "Desde otra página" },
  title: { en: "Bring your work", es: "Traé lo tuyo" },
  line: { en: "What you saved in a project stays on the page where you saved it. You can bring it here in three steps.", es: "Lo que guardaste en un proyecto queda en la página donde lo guardaste. Lo podés traer en tres pasos." },
  one: { en: "Open that page in the same browser as always. Press Save a copy of my plan, or Copy my work on an old page.", es: "Abrí esa página en el navegador de siempre. Tocá Guardar una copia de mi plan, o Copiar lo mío en una página vieja." },
  two: { en: "Choose the file here, or paste the text in the box.", es: "Elegí el archivo acá, o pegá el texto en el cuadro." },
  three: { en: "Open the project and go on.", es: "Abrí el proyecto y seguí." },
  data: { en: "This happens in your browser, and I do not see it. The AI Coach Kit, the Job Funnel and Coreuta can also save it in your own part of claude.ai. The other page keeps its copy.", es: "Esto pasa en tu navegador, y yo no lo veo. El AI Coach Kit, el Job Funnel y Coreuta también lo pueden guardar en tu parte privada de claude.ai. La otra página conserva su copia." },
  // on the site nothing goes to an account of claude.ai
  siteData: { en: "This happens in your browser, and I do not see it. The other page keeps its copy.", es: "Esto pasa en tu navegador, y yo no lo veo. La otra página conserva su copia." },
};

const problems = (t = TEXT) => Object.entries(t).flatMap(([at, x]) => ["en", "es"].flatMap((lang) => plain("the view of the progress", at, x?.[lang], lang)));

const view = (site) => ` <article data-of="progress" aria-labelledby="progress-title" style="--own:${COLOUR}" hidden>
  <header class="light">
   <p class="top"><a class="back" href="#projects" data-es="Inicio">Home</a><button type="button" class="tongue" lang="es">Español</button></p>
   <h1 id="progress-title" tabindex="-1">${both("span", TEXT.label)}<span class="vh">: </span>${both("b", TEXT.title)}</h1>
   ${both("p", TEXT.line, ' class="say wide"')}
  </header>
  <section class="left"><h2 data-es="Los tres pasos">The three steps</h2><ol class="bring-steps">${both("li", TEXT.one)}${both("li", TEXT.two)}${both("li", TEXT.three)}</ol></section>
  <section class="left bring"><h2 id="bring-h" data-es="Pegalo acá">Paste it here</h2><div>
   <textarea id="bring-text" rows="4" aria-labelledby="bring-h" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>
   <p class="act"><button type="button" id="bring-take" data-es="Traer">Bring it in</button><label class="how" for="bring-file"><span data-es="O elegí el archivo">Or choose the file</span><input type="file" id="bring-file" accept="application/json,.json"></label></p>
   <p id="bring-say" role="status"></p>
   <p class="act" id="bring-ask" hidden><button type="button" id="bring-yes" data-es="Reemplazar">Replace it</button><button type="button" id="bring-no" data-es="Dejar lo que está">Keep what is here</button></p>
   <p class="act" id="bring-open"></p>
   <p class="act" id="bring-undo"></p>
  </div></section>
  <section class="left"><h2 data-es="Qué pasa con tus datos">What happens with your data</h2>${both("p", site ? TEXT.siteData : TEXT.data)}</section>
  <footer><p class="act"><a href="#projects" data-es="Ver los proyectos">See the projects</a></p></footer>
 </article>`;

module.exports = { problems, view, TEXT };
