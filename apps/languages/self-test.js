// node apps/languages/self-test.js   Small cases for the two rules that keep a translated page working:
// a word that a script also uses as a name stays as it is, and a translation keeps the tags and values of its text.
const words = require("./words.js");

let bad = 0;
const check = (name, got, want) => {
  if (got === want) return;
  bad += 1;
  console.log(`FAIL ${name}\n  got  ${got}\n  want ${want}`);
};
const es = { "Save the plan": "Guardar el plan", "Next week": "Semana próxima", "Hello ${0}, welcome": "Hola ${0}, te damos la bienvenida", "Open <1>your list</1> now": "Abrí <1>tu lista</1> ahora" };
const fix = (t) => es[t] || t;

check("a text of a page", words.inPage("<p>Save the plan</p>", fix), "<p>Guardar el plan</p>");
check("a tag inside a text keeps its attributes", words.inPage('<p>Open <a href="#x">your list</a> now</p>', fix), '<p>Abrí <a href="#x">tu lista</a> ahora</p>');
check("an address and a class stay", words.inPage('<a class="Next week" href="Next week">Next week</a>', fix), '<a class="Next week" href="Next week">Semana próxima</a>');
check("a text of a script", words.inScript('el.textContent="Save the plan";', fix).includes("Guardar el plan"), true);

const names = new Set();
words.inScript('const o={};o["Next week"]=1;if(x==="Save the plan")go();el.title="Hello there";', (t) => t, (kind, t) => kind === "name" && names.add(t));
check("a key and a compared text are names", [...names].sort().join("|"), "Next week|Save the plan");

check("a translation keeps its value", words.fits("Hello ${0}, welcome", "Hola ${0}, te damos la bienvenida"), true);
check("a translation cannot add a value", words.fits("Hello there", "Hola ${0}"), false);
check("a translation cannot lose a tag", words.fits("Open <1>your list</1> now", "Abrí tu lista ahora"), false);

// A word in small letters beside other words is read by a person. In a class, a key or alone, it is a name in code.
const found = (code, small = true) => { const all = []; words.inScript(code, (t) => { all.push(t); return t; }, () => {}, [], [], small); return all.sort().join("|"); };
check("a small word that is a value in a sentence is a text", found('p.innerHTML="<p>"+`Próxima salida: ${d===day?"hoy":long(d)}`+"</p>";'), "Próxima salida: ${0}|hoy");
check("a small word beside words of the same string of HTML is a text", found('p.innerHTML=`<p class="x">Sale <b>${d?"hoy":"mañana"}</b> a las ${h}</p>`;'), "Sale <b>${0}</b> a las ${1}|hoy|mañana");
check("a small word in a class, in an address or alone is a name", found('p.innerHTML=`<p class="${a?"hoy":"otro"}">Sale a las ${h}</p>`;q.className="stage"+(b?" vuelve":"");go(c?"hoy":"nunca");'), "Sale a las ${1}");
check("a project in English does not ask for them", found('p.textContent=`Next outing: ${d===day?"today":long(d)}`;', false), "Next outing: ${0}");

console.log(bad ? `languages self-test: ${bad} failed` : "languages self-test: ok");
process.exitCode = bad ? 1 : 0;
