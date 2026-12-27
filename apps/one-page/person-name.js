// node apps/one-page/person-name.js --self-test
//
// On some job sites a person can post with an own account, and the site then shows that person's name as the company.
// isPerson(company, sites) says if a role's company is such a name. It knows given names that are common in Argentina and in
// English, so a rare one gets through. A role that is also on a company's own board, or on a site where only companies post, is
// never one. No real person is named in this file: a surname never goes into it.

// The sites where a person can post, or that copy from them. "Other" is the name that the public files give to a post.
const SITES = new Set(["Bumeran", "Computrabajo", "freehire.me", "Get on Board", "Indeed AR", "Instagram", "Jooble AR", "LinkedIn", "LinkedIn post", "Other"]);
const GIVEN = new Set(`abril adrian adriana agustin agustina alan alberto aldana alejandra alejandro alfredo alicia amalia ana analia andrea andres angeles anibal antonela antonella antonio ariel
 barbara beatriz belen bernardo betina brenda bruno camila camilo candela carina carla carlos carolina cecilia celeste cesar christian cintia clara claudia claudio constanza cristian cristina cynthia
 daiana damian daniel daniela dario david debora delfina diana diego dolores edgardo eduardo elena eliana elisa emanuel emilia emiliano emilio enrique erica erika ernesto esteban estefania eugenia evangelina evelyn ezequiel
 fabian fabiana fabricio facundo federico felipe fernanda fernando flavia florencia franco francisco gabriel gabriela gaston georgina gerardo german gisela gladys gonzalo graciela griselda guadalupe guido guillermina guillermo gustavo
 hector hernan hilda horacio hugo ignacio ines irene isabel ivan ivana javier jazmin jimena joaquin jorge jose josefina juan juana julia julian juliana julieta julio karen karina laura lautaro leandro leonardo leonel leticia lidia liliana lorena lorenzo lourdes lucas lucia luciana luciano lucrecia luis luisa lujan
 macarena magali magdalena maira malena manuel manuela marcela marcelo marcos margarita maria mariana mariano mariel mariela marina mario marisa marisol marta martin martina matias mauricio mauro maximiliano mayra melina melisa mercedes micaela miguel milagros miriam mirta monica
 nadia nahuel natalia nelida nestor nicolas noelia nora norberto norma olga omar oscar pablo pamela patricia patricio paula paulina pedro pilar rafael ramiro ramon raquel raul ricardo roberto rocio rodolfo rodrigo romina rosana rosario roxana ruben ruth
 sabrina salvador samanta sandra santiago sara sebastian sergio silvana silvia silvina sofia sol soledad sonia stella susana tamara tatiana teresa tomas valentina valeria vanesa veronica vicente victor victoria virginia viviana walter yamila yanina yesica yolanda
 adam alex alexander alice amanda amy andrew angela anna anne anthony ashley benjamin brian catherine charles chris christina christopher daniel deborah dennis donald donna edward elizabeth emily emma eric frank gary george gregory hannah heather helen henry jack jacob james jane jason jeffrey jennifer jeremy jessica joe john jonathan joseph joshua karen kate katherine kathleen keith kelly kenneth kevin kimberly laura linda lisa margaret mark mary matthew megan melissa michael michelle mike nancy nathan nicholas nicole olivia pamela patrick paul peter philip rachel rebecca richard robert ronald ryan samantha samuel sarah scott sharon simon stephanie stephen steve steven susan thomas timothy tom william zachary`.split(/\s+/));
// Brands with the name of the person who started them.
const BRANDS = /^(calvin klein|charles schwab|dale carnegie|edward jones|eli lilly|henry schein|hugo boss|jane street|john deere|john hancock|juan valdez|karl lagerfeld|kate spade|martin marietta|mary kay|mercedes benz|michael kors|michael page|philip morris|raymond james|robert bosch|robert half|robert walters|steve madden|thomas cook|tom ford|tom tom|william hill|william blair)\b/;
// A surname can have one of these before it. Any other short word, sign or digit makes it no person's name.
const PARTS = new Set(["de", "del", "la", "las", "los", "di", "da", "dos", "van", "von", "mc", "san"]);
const FIRM = /^(analytics|oil|gas|petrol\w*|metal\w*|automation|santa|santo|villa|puerto|ciudad|estero|municipalidad|gobierno|ministerio|gmbh|ag|spa|brands?|insurance|cooperativa|hogar|farmacias?|bodegas?|editorial|restaurante?|sa|sas|srl|sh|inc|llc|ltd|corp\w*|compan\w*|cia|group|grupo|consult\w*|asesor\w*|estudio\w*|rrhh|rh|hr|recursos|humanos|human|recruit\w*|reclutamiento|seleccion|selection|search|talent\w*|staffing|asociad\w*|associates|partners?|hijos|hnos|hermanos|sons|bros|brothers|servicios|services?|soluciones|solutions?|sistemas|systems?|tech\w*|tecnolog\w*|software|digital|media|marketing|global|international|internacional|argentina|sociedad|anonima|propiedades|inmobiliaria|seguros|salud|health\w*|clinica|sanatorio|hospital|foundation|fundacion|colegio|instituto|institute|universidad|university|school|academy|academia|banco|bank|capital|energy|energia|foods?|hotel\w*|labs?|laboratorios?|studios?|agenc\w*|coach\w*|industri\w*|enterprises?|holdings?|ventures|construc\w*|constructora|logistic\w*|transportes?|farma\w*|pharma\w*|organics?|materials?|resources|motors|automotores|cosmetic\w*|jobs|empleos?|careers?|team|equipo|store|shop|tours?|turismo|viajes|metrics|data|cloud|net|online|web)$/;

// A title before the name, and a line of work after it.
const TITLE = /^(?:(?:lic|dr|dra|ing|cr|cra|mg|prof|sr|sra|mr|mrs|ms)\.\s*)+/i, WORK = /\s+[-–|]\s+(?:it |hr |senior |freelance )*(?:recruiter|reclutador\w*|selector\w*|headhunter|freelancer?|independiente|talent acquisition).*$/i;
const fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function isPerson(company, sites = []) {
  let name = String(company || "").trim();
  if (/^@\S/.test(name)) return true;   // the name of an account
  name = name.replace(WORK, "").replace(TITLE, "").replace(/^([^,]+),\s*([^,]+)$/, "$2 $1");   // "Surname, Given" too
  if (!sites.every((s) => SITES.has(s))) return false;
  if (/[^\p{L}\s.'’-]/u.test(name)) return false;
  const words = fold(name).split(/\s+/).map((w) => w.replace(/\./g, "")).filter(Boolean), low = words.map((w) => w.toLowerCase());
  const main = low.filter((w) => !PARTS.has(w));
  if (main.length < 2 || main.length > 4 || BRANDS.test(low.join(" ")) || main.some((w) => FIRM.test(w))) return false;
  if (GIVEN.has(main[0])) return true;
  return name === name.toUpperCase() && main.slice(1).some((w) => GIVEN.has(w));   // SURNAME GIVEN GIVEN, as in a tax record
}

function selfTest() {
  const site = ["freehire.me"];
  const cases = [
    ["a given name and a surname", "Ana Example", site, true], ["two given names", "Juan Carlos Example", ["Bumeran", "freehire.me"], true],
    ["a surname in capitals first", "EXAMPLE ANA JULIA", ["Computrabajo"], true], ["an accent", "Sofía Example", ["Bumeran"], true],
    ["a surname of three words", "Ana de la Muestra", site, true], ["an account name", "@anaexample", [], true],
    ["the same name on a company's own board", "Ana Example", ["Company site", "freehire.me"], false], ["the same name on a site for companies", "Ana Example", ["Himalayas"], false],
    ["a role that names no site", "Ana Example", [], true], ["a post", "Ana Example", ["LinkedIn post", "freehire.me"], true],
    ["a title before the name", "Lic. Ana Example", site, true], ["the surname and a comma", "Example, Ana", site, true], ["a line of work after the name", "Ana Example - IT Recruiter", site, true],
    ["a place", "Santiago del Estero", site, false], ["a place in capitals", "SANTA MARIA", site, false], ["a firm with a comma", "Ana Example, Inc.", site, false],
    ["a firm with its owner's name", "Ana Example Consultora", site, false], ["a firm of people", "Ana Example & Asociados", site, false], ["a firm with a legal form", "ANA EXAMPLE S.A.", site, false],
    ["a brand", "Karl Lagerfeld", site, false], ["a brand with one more word", "Hugo Boss Argentina", site, false],
    ["one word", "Victoria", site, false], ["a company in capitals", "NORTHWIND EXAMPLE FREIGHT", site, false], ["a company with a name in the middle", "Northwind Ana Example", site, false], ["nothing", "", site, false],
  ];
  const bad = cases.filter(([, name, sites, want]) => isPerson(name, sites) !== want);
  bad.forEach(([what]) => console.log("FAIL " + what));
  console.log(`person name self-test: ${bad.length ? bad.length + " failed" : cases.length + " cases ok"}`);
  return bad.length ? 1 : 0;
}

if (require.main === module) process.exitCode = selfTest();
module.exports = { isPerson };
