// The first slide: what a visitor sees before anything else. Its texts are in apps/portfolio/start.json.
// The projects in "cards" have a card each, in that order, led by the question that the project answers: the owner chooses them. The other ones have their question alone,
// and it goes to their slide. A card says the status when it is not published, because a person can open the project from there. A question is a short form of "need" in the story of the project. A decommissioned project has none.
// "new" names the cards that carry the stamp "New", until the owner takes it off.
// "parts" names the part of a project that its card opens, as in #survival-kit--plan. A card with no part opens the first screen of its project.
const start = require("./start.json");
const { about, plain } = require("./about.js");

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const both = (tag, t, more = "") => `<${tag}${more} data-es="${esc(t.es)}">${esc(t.en)}</${tag}>`;
const LINES = ["name", "title", "line", "more", "here", "siteHere", "all", "stamp"];
const shown = (projects) => projects.filter((p) => p.status !== "decommissioned");

// What is wrong with the texts, in words. The build stops on the first list that is not empty.
function problems(projects, s = start) {
  const texts = [...LINES.map((k) => [k, s[k]]), ...shown(projects).map((p) => [`the question of ${p.name}`, s.asks?.[p.id]])];
  return [
    ...texts.flatMap(([at, t]) => ["en", "es"].flatMap((lang) => plain("the first slide", at, t?.[lang], lang))),
    ...Object.keys(s.asks || {}).filter((id) => !projects.some((p) => p.id === id)).map((id) => `the first slide has a question for ${id}, and that is no project`),
    ...(s.cards || []).filter((id, i) => s.cards.indexOf(id) !== i || !shown(projects).some((p) => p.id === id)).map((id) => `the first slide has a card for ${id}, and that is no project, a decommissioned one, or there twice`),
    ...Object.entries(s.parts || {}).filter(([id, part]) => !s.cards?.includes(id) || !/^[\w-]+$/.test(part)).map(([id]) => `the first slide names a part of ${id}, and that has no card, or the part is no plain name`),
    ...(s.new || []).filter((id) => !s.cards?.includes(id)).map((id) => `the first slide marks ${id} as new, and that has no card`),
    ...(s.cards?.length ? [] : ["the first slide has no cards"]),
  ];
}

// door, status, mark, part and sizes come from build.js, so a card opens its project and looks as its slide does.
function slide(projects, { site, colour, door, status, mark, part, sizes }) {
  const ask = (p) => start.asks[p.id], name = (p) => ({ en: p.name, es: p.es.name });
  const stamp = (p) => ((start.new || []).includes(p.id) ? both("span", start.stamp, ' class="stamp"') : "");
  const card = (p) => `    <li style='${mark(p)};${part(p.phone)}'>
     <span class="pic" aria-hidden="true"><img alt="" data-of="${p.id}" sizes="${sizes(p)}" width="1440" height="900"></span>
     <div>${stamp(p)}<h3>${both("span", ask(p))}</h3><p>${both("span", name(p))}${p.status === "published" ? "" : ` ${status(p)}`}</p>
     <p class="act"><a ${door(p, "Try it", "Probalo", start.parts?.[p.id])}</span><span class="vh">: ${both("span", name(p))}</span></a><a class="how" href="#${p.id}-built" aria-label="How it was built: ${esc(p.name)}" data-es-label="Cómo se hizo: ${esc(p.es.name)}" data-es="Cómo se hizo">How it was built</a></p></div>
    </li>`;
  const list = shown(projects), first = start.cards.map((id) => list.find((p) => p.id === id));
  return `  <div class="slide light start" id="start" role="group" aria-roledescription="slide" data-es-role="diapositiva" aria-labelledby="start-name" style="--own:${colour}" data-colour="${colour}">
   ${both("p", about.label, ' class="what"')}
   ${both("h2", start.title, ' id="start-name"')}
   ${both("p", start.line, ' class="say"')}
   <ul class="cards">
${first.map(card).join("\n")}
   </ul>
   ${both("h3", start.more, ' id="start-more"')}
   <ul class="asks" aria-labelledby="start-more">
${list.filter((p) => !first.includes(p)).map((p) => `    <li><button type="button" data-go="${p.id}" style='${mark(p)}'><i class="d" aria-hidden="true"></i>${both("span", ask(p))}<span class="vh">: ${both("span", name(p))}</span></button></li>`).join("\n")}
   </ul>
   <p class="can">${both("span", site ? start.siteHere : start.here)} <button type="button" id="all" data-es="${esc(start.all.es)}">${esc(start.all.en)}</button></p>
  </div>`;
}

module.exports = { slide, problems, start };
