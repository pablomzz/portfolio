// The text font of every project: Inter. The build calls text() for each HTML, CSS and JavaScript file of a project, so no project
// changes its source. A title and the name of a thing keep their own face, and so do numbers in columns, codes and typed text.
// A new project needs an entry in FACES: the text fonts that its source names, or [] when it names Inter alone.
const FACES = {
  "augenloop-toolkit": ["DM Sans"],
  "ai-coach-kit": [],
  "ai-native-sdlc": ["ui-sans-serif"],   // the font of the device
  "survival-kit": ["Lexend"],            // its style names this one, and no page ever loaded it
  "job-funnel": ["Geist", "IBM Plex Sans"],
  "roleplay-academy": ["Crimson Pro"],
  "mas-cerca": ["Manrope"],
  "movie-picks": [],
  coreuta: ["EB Garamond", "Outfit"],
  "lo-justo": ["IBM Plex Sans", "Bricolage Grotesque"],
  "noche-de-los-museos": ["Alegreya Sans"],
  "cordoba-cultural": [],
  "ai-signals": [],   // Inter, and OpenDyslexic by default, which its own style keeps
  "cena-resuelta": [],
};

const INTER = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,300..800;1,400..600&display=swap" media="print" onload="this.media=\'all\'">';
const STACK = 'Inter,system-ui,-apple-system,"Segoe UI",sans-serif';

// The sentences that a project sets in its title face, outside the parts "quiet" and "close" of parts.css. They become upright Inter.
// SIZE is for a project whose old text font had low small letters: Inter gets a little smaller there, and the titles do not.
const plain = (selectors, more = "") => `:is(${selectors}){font-family:${STACK}!important;font-style:normal!important;font-weight:400!important;letter-spacing:0!important${more}}`;
const SIZE = (adjust, titles) => `body{font-size-adjust:${adjust}}:is(${titles}){font-size-adjust:none}`;
const OWN = {
  "augenloop-toolkit": plain(".lead,p.q,blockquote,p.muted em,h2 .note,h3 .note"),
  "survival-kit": plain(".hline,.vsub,.resumen,.vcita blockquote p,.hfoot .frase blockquote") + ".hline{font-size:clamp(18px,2.2vw,26px)!important;max-width:30ch}",
  "job-funnel": `body.t-cv{--mono:${STACK}}body.t-cv pre.plain{font-family:ui-monospace,Menlo,Consolas,monospace}#impFile{max-width:100%!important}`,   // the field for a file is 306 pixels wide in Inter, and a small phone has less
  "ai-coach-kit": plain(".pick-eye,.pick-n,.pick-meta", ";font-weight:600!important;letter-spacing:.04em!important"),
  "roleplay-academy": ".msg.gm,textarea#act{font-size:16px}",
  "mas-cerca": plain(".lede,.idx li button,.end .rows li") + ".lede{font-size:clamp(18px,2vw,22px)!important;line-height:1.5!important}.idx li button,.end .rows li{font-size:17px!important;line-height:1.45!important}",
  "lo-justo": `:is(.gsub,.pill){font-family:${STACK}!important;font-variant-numeric:tabular-nums}`,   // words with an amount in them
  coreuta: SIZE(0.48, "h1,h2,h3,.big,.stat,.score,.stats b,.n,.breath,.ring>div,#plan b") + ":is(.brand span,.lede,.fin,#plan .act){font-style:normal!important;text-wrap:balance}",
  "noche-de-los-museos": SIZE(0.5, "h1,h2,h3,.st-name,.leaflet-container"),
};

const escaped = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const FONT_FACE = /@font-face\s*\{[^}]*\}/g;
const LINK = /<link\b[^>]*https:\/\/fonts\.googleapis\.com\/css2\?[^>]*>/g;

// The old text fonts that a file still names, in a style or in a link. A font file that no style uses does not count.
function named(id, text) {
  const rest = text.replace(FONT_FACE, "");
  return (FACES[id] || []).filter((face) => face !== "ui-sans-serif" && (new RegExp(`\\b${escaped(face)}\\b`).test(rest) || rest.includes(`family=${face.replace(/ /g, "+")}`)));
}

// A link to Google Fonts without the old text fonts, and without Inter, which gets a link of its own. An empty link goes.
function lighter(link, faces) {
  const gone = ["Inter", ...faces].map((f) => f.replace(/ /g, "+"));
  const [, before, query, after] = /^([\s\S]*?css2\?)([^"']*)([\s\S]*)$/.exec(link);
  const amp = query.includes("&amp;") ? "&amp;" : "&";
  const left = query.split(amp).filter((part) => !gone.some((f) => part === `family=${f}` || part.startsWith(`family=${f}:`)));
  return left.some((part) => part.startsWith("family=")) ? before + left.join(amp) + after : "";
}

// One file of a project with Inter as its text font.
function text(id, file, source) {
  const faces = FACES[id];
  if (!faces) throw new Error(`${id} has no text font yet: add it to FACES in apps/portfolio/studio/text.js, with [] when its source names Inter alone`);
  if (!/\.(html|css|js)$/.test(file) || /(^|[\\/])lib[\\/]/.test(file)) return source;
  const kept = [];
  let out = source.replace(LINK, (link) => lighter(link, faces)).replace(FONT_FACE, (block) => `@@face${kept.push(block) - 1}@@`);
  for (const face of faces) out = face === "ui-sans-serif" ? out.replace(/\bui-sans-serif\b/g, "Inter,ui-sans-serif") : out.replace(new RegExp(`\\b${escaped(face)}\\b`, "g"), "Inter");
  out = out.replace(/@@face(\d+)@@/g, (_, n) => kept[n]);
  if (!file.endsWith(".html")) return out;
  return out.replace(/<\/head>/i, (end) => `${INTER}${OWN[id] ? `<style id="studio-text">${OWN[id]}</style>` : ""}${end}`);
}

module.exports = { FACES, INTER, STACK, named, text };
