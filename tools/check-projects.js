// node tools/check-projects.js [--self-test]
// Checks the project selector. apps/projects.json lists the projects; the selector holds the ones with "selector": true.
// The portfolio (apps/portfolio/) shows them all. Each page with the selector, named in "page", must hold one <nav class="projects" aria-label="Projects"> with every project of the selector in the same order. The page's
// own project is text with aria-current="page". Each other project is a link to its address that opens in a new tab.
// It also compares the short address of each card in its three places: CARD_SLUG in the kit, KIT_ROUTES in the Job
// Funnel, and the links to the plans in Grow. An address with no match opens the other page at its start.
// It prints one PROJECTS line per problem and exits 1.
const fs = require("fs");
const path = require("path");
const { root } = require("./lib");

const NAV = /<nav class="projects[^"]*" aria-label="Projects">([\s\S]*?)<\/nav>/g;
const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1];

// The items of a selector: the opening tag and its own text, without the text for screen readers in an inner span.
function items(nav) {
  return [...nav.matchAll(/<(a|b)\b([^>]*)>([^<]*)/g)].map((m) => ({ tag: m[1], attrs: m[2], name: m[3].trim() }));
}

function check(html, project, projects) {
  const navs = [...html.matchAll(NAV)];
  if (navs.length !== 1) return [`${project.page} has ${navs.length} project selectors; it needs one`];
  const found = items(navs[0][1]);
  const names = found.map((i) => i.name).join(", ");
  const want = projects.map((p) => p.name).join(", ");
  if (names !== want) return [`${project.page} lists "${names}"; apps/projects.json lists "${want}"`];
  return projects.flatMap((p, i) => {
    const { tag, attrs } = found[i];
    if (p === project) return tag === "b" && attr(attrs, "aria-current") === "page" ? [] : [`${project.page} does not mark ${p.name} as the current page`];
    const problems = [];
    if (attr(attrs, "href") !== p.url) problems.push(`${project.page} links ${p.name} to ${attr(attrs, "href")}, not ${p.url}`);
    if (attr(attrs, "target") !== "_blank" || !/\bnoopener\b/.test(attr(attrs, "rel") || "")) problems.push(`${project.page} does not open ${p.name} in a new tab with noopener`);
    return problems;
  });
}

const block = (text, name) => (text.match(new RegExp(`const ${name}\\s*=\\s*\\{([^}]*)\\}`)) || ["", ""])[1];

function checkSlugs(kit, funnel, grow, kitUrl) {
  const lists = {
    "CARD_SLUG in the kit": [...block(kit, "CARD_SLUG").matchAll(/:\s*"([a-z-]+)"/g)].map((m) => m[1]),
    "KIT_ROUTES in the Job Funnel": [...block(funnel, "KIT_ROUTES").matchAll(/'([a-z-]+)'\s*:/g)].map((m) => m[1]),
    "the plan links in Grow": [...grow.matchAll(/href="([^"#]+)#([a-z-]+)"/g)].filter((m) => m[1] === kitUrl).map((m) => m[2]),
  };
  const seen = Object.entries(lists).map(([place, slugs]) => [place, [...slugs].sort().join(", ")]);
  const want = seen[0][1];
  if (!want) return ["CARD_SLUG in the kit has no card address"];
  return seen.slice(1).filter(([, slugs]) => slugs !== want).map(([place, slugs]) => `${place} has "${slugs}"; the kit has "${want}"`);
}

function selfTest() {
  const projects = [{ name: "One", url: "https://example.com/1", page: "one" }, { name: "Two", url: "https://example.com/2", page: "two" }];
  const link = '<a href="https://example.com/2" target="_blank" rel="noopener noreferrer">Two<span> (opens in a new tab)</span></a>';
  const page = (inner) => `<nav class="projects" aria-label="Projects">${inner}</nav>`;
  const own = '<b aria-current="page">One</b>';
  const cases = [
    ["a sound page passes", page(own + link), null],
    ["no selector fails", "<p>x</p>", /has 0 project selectors/],
    ["a missing project fails", page(own), /lists "One"/],
    ["another order fails", page(link + own), /lists "Two, One"/],
    ["a wrong address fails", page(own + link.replace("/2", "/3")), /links Two to https:\/\/example\.com\/3/],
    ["a link in the same tab fails", page(own + link.replace(' target="_blank"', "")), /in a new tab/],
    ["no current mark fails", page("<b>One</b>" + link), /does not mark One/],
  ];
  const slugs = (kit, funnel, grow) => checkSlugs(`const CARD_SLUG={${kit}};`, `const KIT_ROUTES={${funnel}};`, grow, "https://example.com/1");
  const [kit, funnel, grow] = ['ai:"one",atl:"two"', "'two':['B'],'one':['A']", '<a href="https://example.com/1#one"><a href="https://example.com/1#two">'];
  cases.push(
    ["the same card addresses pass", slugs(kit, funnel, grow), null],
    ["a card address the Job Funnel lacks fails", slugs(kit, "'one':['A']", grow), /KIT_ROUTES in the Job Funnel has "one"/],
    ["a plan link that Grow lacks fails", slugs(kit, funnel, ""), /the plan links in Grow has ""/],
    ["no card addresses fail", slugs("", funnel, grow), /no card address/],
  );
  const bad = cases.filter(([name, input, want]) => {
    const problems = Array.isArray(input) ? input : check(input, projects[0], projects);
    const ok = want ? problems.some((p) => want.test(p)) : !problems.length;
    if (!ok) console.log(`SELF-TEST ${name}: got ${JSON.stringify(problems)}`);
    return !ok;
  });
  console.log(bad.length ? `projects self-test: ${bad.length} of ${cases.length} cases differ` : `projects self-test: ${cases.length} cases ok`);
  return bad.length ? 1 : 0;
}

function main(argv) {
  if (argv.includes("--self-test")) return selfTest();
  const projects = JSON.parse(fs.readFileSync(path.join(root, "apps", "projects.json"), "utf8")).filter((p) => p.selector);
  const problems = projects.flatMap((p) => check(fs.readFileSync(path.join(root, p.page), "utf8"), p, projects));
  const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
  problems.push(...checkSlugs(read("apps/kit/src/app/17b-careers.js"), read("apps/job-funnel/site/index.html"), read("apps/job-funnel/site/grow.html"), projects[0].url));
  for (const p of problems) console.log("PROJECTS " + p);
  if (!problems.length) console.log(`projects check: ok, ${projects.length} projects`);
  return problems.length ? 1 : 0;
}

process.exitCode = main(process.argv.slice(2));
