// The dark theme of the toolkit. The pages have light colours only, so the build gives each colour a dark partner: light-dark(light, dark).
// A light surface becomes a dark one and a dark ink becomes a light one, with the same hue, so white text on a button becomes dark text on a lighter button.
// A script draws with plain colours, and a file that it exports keeps them. On the screen a rule for each of those colours changes them.
const KNOWN = {
  "#fbf5ec": "#17100c", "#f4eadb": "#2d221b", "#fffdf9": "#211813", "#e6d8c3": "#4b3a2e", "#2a211c": "#f5ebdd", "#6e5f55": "#c4b2a3", "#ffffff": "#1a120e",
  "#a84928": "#f0a07c", "#c4552f": "#ee9a74", "#e07a4f": "#f0a07c", "#c98b2b": "#dda849", "#885e1d": "#e5b968", "#506d55": "#9cc3a2", "#7a4e6b": "#d9a9c9", "#b9a58c": "#8d7763",
};

const long = (hex) => (hex.length === 4 ? "#" + [...hex.slice(1)].map((c) => c + c).join("") : hex).toLowerCase();

function partner(colour) {
  const hex = long(colour);
  if (KNOWN[hex]) return KNOWN[hex];
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const [sat, light] = l > 0.7 ? [Math.min(s, 0.3), Math.min(0.34, 0.13 + (1 - l) * 0.6)] : [Math.min(s, 0.6), 0.8];
  return `hsl(${Math.round(h * 60)} ${Math.round(sat * 100)}% ${Math.round(light * 100)}%)`;
}

const HEX = /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b(?![\w-])/gi;
const pair = (hex) => `light-dark(${hex},${partner(hex)})`;
// "color:#2A211C" on honey stays dark ink, because honey is light in both themes.
const honey = (rule) => (/background:(?!var\(--honey\))/.test(rule) ? rule : rule.replace(/([;{]\s*color:\s*)#2a211c\b/i, "$1rgb(42 33 28)"));
const styles = (css) => css.replace(/\{[^{}]*\}/g, honey).replace(/([{;:\s,(])(#(?:[0-9a-f]{6}|[0-9a-f]{3}))\b(?=[^{}]*\})/gi, (all, before, hex) => before + pair(hex));

function drawn(code) {
  const all = [...new Set((code.match(HEX) || []).map((h) => h.toLowerCase()))];
  return all.map((h) => {
    const as = (name) => `:is([style^="${name}:${h}" i],[style*=";${name}:${h}" i])`;
    return `:where([fill="${h}" i]){fill:${pair(h)}}:where([stroke="${h}" i]){stroke:${pair(h)}}` +
      ["background", "color", "fill", "--b", "--c"].map((n) => `${as(n)}{${n}:${pair(h)}!important}`).join("");
  }).join("\n");
}

// One page: the colours in the styles before its body, and a rule for each colour in the body.
function dark(html) {
  const body = html.indexOf("<body"), head = html.slice(0, body), last = head.lastIndexOf("</style>");
  return styles(head.slice(0, last)) + "</style><style>" + drawn(html.slice(body)) + head.slice(last) + html.slice(body);
}

module.exports = { dark, partner };
