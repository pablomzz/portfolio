// The texts of a page that a person reads, found in its HTML and in its scripts, and put back in another language.
// A text is one piece between two tags, one label of a tag, or one string of a script. ${0} stands for a value of the
// script, and <1>…</1> for a tag with attributes. A name that the script also compares or uses as a key keeps its
// language in the script. It is changed on the screen only (late.js), so what a person saved fits both languages.
const { use } = require("../../tools/packages.js");
const acorn = use("acorn");
const walk = use("acorn-walk");

const LABELS = "aria-label|aria-description|aria-roledescription|title|placeholder|alt|label|data-tip|data-lead|content";
const INLINE = /^<\/?(b|i|em|strong|a|span|small|code|kbd|u|mark|sub|sup|abbr|q|cite|time)\b/i;
const TAG = /<!--[\s\S]*?-->|<[!/]?[a-zA-Z][^<>]*>/g;
const LETTERS = /[A-Za-zÁ-ú]{2}/;
// Not a text for a person: styles, addresses, paths, selectors, drawings and names in code.
const CODE = /^(https?:|data:|blob:|[.#/@]|\.\.?\/|--|application\/|text\/|image\/)|[{};]\s*$|^[\w-]+:\s?[^ ]+;|^[a-z]+([A-Z_.:-][\w]*)+$|^[\w$]+\(|^(M|m)-?\d|=>|^\s*[\w-]+="|^\[|^(\d*\.?\d+(px|rem|em|s|ms|fr|%)\s*)+/;
const SENTENCE = /[A-Za-zÁ-ú)”"’'!?.,:…\d}>] +[(“"‘'¿¡<$]?[A-Za-zÁ-ú\d{]|^[\s"“‘(¿¡·→←✓+★☆✕↑↓–—•&]*[A-ZÁ-Ú][a-zá-ú’']|^[A-ZÁ-Ú]{2,}$/;
const looksHtml = (s) => /<\/?[a-zA-Z][^<>]*>|<[a-zA-Z][\w-]*(\s[^<>]*)?$|^[^<>]*["'][^<>]*>/.test(s);

/* ---- one string with tags: calls fix(text) for each text in it, and returns the string with the answers ---- */
function inHtml(s, fix) {
  const parts = [];
  let at = 0;
  const cut = s.match(/^[^<>]*["'\w]\s*\/?>/);   // it starts inside a tag that another string opened
  if (cut && /["'=]/.test(cut[0])) { parts.push({ tag: cut[0] }); at = cut[0].length; }
  TAG.lastIndex = at;
  for (let m; (m = TAG.exec(s)); ) { if (m.index > at) parts.push({ text: s.slice(at, m.index) }); parts.push({ tag: m[0] }); at = m.index + m[0].length; }
  let rest = s.slice(at);
  const open = rest.match(/<[a-zA-Z][^<>]*$/);    // it ends inside a tag that another string closes
  if (open) rest = rest.slice(0, open.index);
  if (rest) parts.push({ text: rest });
  if (open) parts.push({ tag: open[0] });

  let out = "";
  const label = (tag) => tag.replace(new RegExp(`(\\s(?:${LABELS})=)("([^"]*)"|'([^']*)')`, "g"), (all, name, quoted, a, b) => { const t = a ?? b; return LETTERS.test(t) && !(/content=/.test(name) && !/description|claude:/.test(tag)) ? name + quoted[0] + around(t, fix) + quoted[0] : all; });
  const one = (list) => list.map((p) => (p.tag ? label(p.tag) : around(p.text, fix))).join("");
  for (let i = 0; i < parts.length; ) {
    if (parts[i].tag && !INLINE.test(parts[i].tag)) { out += label(parts[i].tag); i += 1; continue; }
    let j = i;
    while (j < parts.length && (!parts[j].tag || INLINE.test(parts[j].tag))) j += 1;
    let a = i, b = j;
    while (a < b && (parts[a].tag || !LETTERS.test(parts[a].text.replace(/\$\{\d+\}|&\w+;/g, "")))) a += 1;
    while (b > a && (parts[b - 1].tag || !LETTERS.test(parts[b - 1].text.replace(/\$\{\d+\}|&\w+;/g, "")))) b -= 1;
    // A value or a mark directly beside the words belongs to them: "${0} weeks".
    while (a > i && !parts[a - 1].tag) a -= 1;
    while (b < j && !parts[b].tag) b += 1;
    out += one(parts.slice(i, a)) + run(parts.slice(a, b), fix, one, label) + one(parts.slice(b, j));
    i = j;
  }
  return out;
}

// Words with tags between them: one text, when each tag that opens also closes. If not, each piece is a text.
function run(list, fix, one, label) {
  if (list.length < 2) return one(list);
  const stack = [], tags = {};
  let n = 0, text = "";
  for (const p of list) {
    if (!p.tag) { text += p.text; continue; }
    if (p.tag[1] !== "/") {
      const plain = /^<(b|i|em|strong|code|kbd|u|q)>$/.test(p.tag), name = plain ? p.tag.slice(1, -1) : String((n += 1));
      if (!plain) tags[name] = [label(p.tag), "</" + p.tag.match(/^<([\w-]+)/)[1] + ">"];
      stack.push(name); text += `<${name}>`;
    } else { if (!stack.length) return one(list); text += `</${stack.pop()}>`; }
  }
  if (stack.length) return one(list);
  return around(text, fix).replace(/<(\/?)(\d+)>/g, (_, end, name) => tags[name][end ? 1 : 0]);
}

const around = (text, fix) => {
  const [, before, words, after] = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!LETTERS.test(words.replace(/\$\{\d+\}|&\w+;|<\/?\w+>/g, ""))) return text;
  return before + fix(words) + after;
};

/* ---- a script ---- */
// The first text of these calls is a name in code. The words of $t, $p and $f are always for a person.
const NAMES = /^(querySelector|querySelectorAll|getElementById|getElementsByClassName|closest|matches|getAttribute|removeAttribute|hasAttribute|addEventListener|removeEventListener|getItem|setItem|removeItem|createElement|createElementNS|includes|startsWith|endsWith|indexOf|lastIndexOf|split|has|get|delete|add|remove|toggle|contains|doc|collection|use|CustomEvent|Event|RegExp|matchMedia|getPropertyValue|setProperty|match|test|\$|\$\$|fetch|postMessage|dispatchEvent|require)$/;
const SHOWN = /^(\$t|\$p|\$f)$/;
const nameOf = (c) => (c.type === "Identifier" ? c.name : c.type === "MemberExpression" && !c.computed ? c.property.name : "");

// "3" + " roles" + x is one text for a person: "${0} roles${1}". The parts of a sum count as one text from its first string on.
const isText = (n) => (n.type === "Literal" && typeof n.value === "string") || n.type === "TemplateLiteral";
const isSum = (n) => n && n.type === "BinaryExpression" && n.operator === "+" && (isText(n.left) || isText(n.right) || isSum(n.left));
const sum = (n) => (isSum(n) ? [...(isText(n.left) || isSum(n.left) ? sum(n.left) : [n.left]), n.right] : [n]);
// The words of a string, a template or a sum, and the values in it.
function whole(node) {
  const values = [];
  const text = sum(node).map((n) => {
    if (n.type === "Literal" && typeof n.value === "string") return n.value;
    if (n.type === "TemplateLiteral") return n.quasis.map((q, i) => (i ? `\${${values.push(n.expressions[i - 1]) - 1}}` : "") + q.value.cooked).join("");
    return `\${${values.push(n) - 1}}`;
  }).join("");
  return { text, values };
}

// saved: the names of lists whose texts a person picks and the page saves, or that the code compares, so they are names too.
// "ROWS.0" is the first text of each row in a list of rows, and a list at that place counts with all of its texts.
// small: a word in small letters that stands as a value beside words, such as "hoy" in `Salida: ${d === day ? "hoy" : long(d)}`, is a text too.
function strings(code, saved = [], small = false) {
  const ast = acorn.parse(code, { ecmaVersion: "latest", sourceType: "script" });
  const found = [], names = new Set();
  walk.fullAncestor(ast, (node, _, up) => {
    if (node.type === "ArrayExpression" && saved.length) {
      const over = up[up.length - 2], name = over && (over.type === "Property" ? over.key.name ?? over.key.value : over.type === "VariableDeclarator" ? over.id.name : "");
      const add = (e) => { if (e && e.type === "ArrayExpression") e.elements.forEach(add); else if (e && typeof e.value === "string") names.add(e.value); };
      if (saved.includes(name)) node.elements.forEach((e) => e && e.type !== "ArrayExpression" && add(e));
      for (const s of saved) { const [list, place] = s.split("."); if (place && list === name) node.elements.forEach((row) => row && row.type === "ArrayExpression" && add(row.elements[place])); }
    }
    const adds = isSum(node), plain = node.type === "Literal" && typeof node.value === "string";
    if (node.type === "Property" && !node.computed) names.add(node.key.type === "Identifier" ? node.key.name : String(node.key.value));
    if (!adds && !isText(node)) return;
    const parent = up[up.length - 2];
    if (isSum(parent) && (parent.left === node || isText(node))) return;   // a part of a larger sum
    const { text: raw, values } = whole(node);
    let logic = false, shown = false;
    if (parent) {
      if (parent.type === "TaggedTemplateExpression") { if (nameOf(parent.tag) !== "html") return; shown = true; }   // html`...` is the kit's safe way to write HTML
      if (parent.type === "Property" && parent.key === node && !parent.shorthand) logic = true;
      if (parent.type === "MemberExpression" && parent.property === node) logic = true;
      if (parent.type === "BinaryExpression" && /^(={2,3}|!={1,2}|in)$/.test(parent.operator)) logic = true;
      if (parent.type === "SwitchCase") logic = true;
      if (/^(ExpressionStatement|ImportExpression)$/.test(parent.type)) logic = true;
      if (/CallExpression|NewExpression/.test(parent.type) && parent.arguments.includes(node)) {
        const call = nameOf(parent.callee), first = parent.arguments[0] === node;
        const method = parent.callee.type === "MemberExpression" || /^(\$|\$\$|require|fetch|matchMedia|RegExp|Event|CustomEvent)$/.test(call);
        if (method && NAMES.test(call) && (first || /^(setItem|toggle|add|remove)$/.test(call))) logic = true;
        if (/^(replace|replaceAll)$/.test(call) && first) logic = true;
        if (call === "setAttribute" && (first || !new RegExp(`^(${LABELS})$`).test(parent.arguments[0].value))) logic = true;
        if (SHOWN.test(call)) shown = true;
      }
      // [ "a", "b" ].includes(x)
      const over = up[up.length - 3];
      if (parent.type === "ArrayExpression" && over && over.type === "MemberExpression" && over.object === parent && /^(includes|indexOf)$/.test(over.property.name)) logic = true;
    }
    if (logic) names.add(raw);
    else found.push({ node, raw, values: plain ? null : values, shown });
  });
  if (small) {
    const read = new Set();
    for (const { raw, values } of found) {
      if (!values || !(looksHtml(raw) || (SENTENCE.test(raw.trim()) && !CODE.test(raw.trim())))) continue;
      const text = raw.replace(TAG, (tag) => (INLINE.test(tag) ? "" : "<>"));
      for (const [, i] of text.matchAll(/\$\{(\d+)\}/g)) if (LETTERS.test(beside(text, i))) choices(values[i]).forEach((n) => read.add(n));
    }
    for (const f of found) f.shown = f.shown || read.has(f.node);
  }
  return { found, names };
}
// The words around a value, up to the next tag on each side, and "" for a value inside a tag.
const beside = (text, i) => { const [a, b] = text.split(`\${${i}}`); return /<[^>]*$/.test(a) ? "" : `${a.split(">").pop()} ${b.split("<")[0]}`.replace(/\$\{\d+\}|&\w+;/g, ""); };
// The strings that a value can be: itself, or each side of a choice.
const choices = (n) => (n.type === "Literal" && typeof n.value === "string" ? [n] : n.type === "ConditionalExpression" ? [n.consequent, n.alternate].flatMap(choices) : n.type === "LogicalExpression" ? [n.left, n.right].flatMap(choices) : []);

function inScript(code, fix, seen = () => {}, also = [], saved = [], small = false) {
  const { found, names } = strings(code, saved, small);
  names.forEach((n) => seen("name", n));
  const edits = [];
  for (const { node, raw, values, shown } of found) {
    if (!LETTERS.test(raw.replace(/\$\{\d+\}/g, ""))) continue;
    let now;
    // A text that is only a part of the string, such as " of ", is never the name itself. A choice in a list is: it is saved.
    const part = looksHtml(raw) ? !/<option/.test(raw) : raw !== raw.trim();
    const fixIt = (t) => fix(t, part);
    if (looksHtml(raw)) now = inHtml(raw, fixIt);
    else {
      const words = raw.trim();
      if (!shown && !also.includes(words) && (CODE.test(words.replace(/\$\{\d+\}/g, "0")) || !SENTENCE.test(words))) { if (/^[a-zá-ú][a-zá-ú ]+$/.test(words)) seen("maybe", words); continue; }
      now = around(raw, fixIt);
    }
    if (now === raw) continue;
    edits.push([node.start, node.end, values ? toTemplate(now, values) : JSON.stringify(now).replace(/<\/(script)/gi, "<\\/$1").replace(/\u2028|\u2029/g, " ")]);
  }
  // A template can hold other strings in its values, so the inner ones go first.
  return apply(code, edits);
}

function apply(code, edits) {
  const inner = (from, to, list) => {
    let out = "", at = from;
    for (const e of list) { if (e[0] < at) continue; out += code.slice(at, e[0]) + (typeof e[2] === "function" ? e[2]((a, b) => inner(a, b, edits.filter((x) => x !== e && x[0] >= a && x[1] <= b).sort(order))) : e[2]); at = e[1]; }
    return out + code.slice(at, to);
  };
  const order = (x, y) => x[0] - y[0] || y[1] - x[1];
  return inner(0, code.length, [...edits].sort(order));
}

const toTemplate = (now, values) => (inner) => {
  const text = (s) => s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${").replace(/<\/(script)/gi, "<\\/$1");
  return "`" + now.split(/\$\{(\d+)\}/).map((p, i) => (i % 2 ? "${" + inner(values[p].start, values[p].end) + "}" : text(p))).join("") + "`";
};

/* ---- a page: its HTML, and the scripts in it ---- */
function inPage(html, fix, seen, also, saved, small) {
  const pieces = html.split(/(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<svg\b[^>]*>[\s\S]*?<\/svg>)/i);
  return pieces.map((p) => {
    if (/^<style/i.test(p)) return p;
    if (/^<svg/i.test(p)) return p.replace(/>([^<>]*[A-Za-zÁ-ú]{2}[^<>]*)</g, (_, t) => ">" + around(t, fix) + "<");
    const script = p.match(/^(<script\b[^>]*>)([\s\S]*)(<\/script>)$/i);
    if (!script) return inHtml(p, fix);
    if (/\bsrc=|type="(?!text\/javascript|module)/.test(script[1]) || !script[2].trim()) return p;
    return script[1] + inScript(script[2], fix, seen, also, saved, small) + script[3];
  }).join("");
}

function inJson(text, fix, keys) {
  const go = (v, k) => (typeof v === "string" ? (keys.includes(k) && LETTERS.test(v) ? around(v, fix) : v) : Array.isArray(v) ? v.map((x) => go(x, k)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([n, x]) => [n, go(x, n)])) : v);
  return JSON.stringify(go(JSON.parse(text)));
}

// A translation keeps the slots and the tags. It may leave out a value of the script, such as an "s" for more than one, but adds none.
const marks = (s) => (s.match(/(?<!\$)\{\w+\}|<\/?\w+>/g) || []).sort().join(" ");
const values = (s) => new Set(s.match(/\$\{\d+\}/g) || []);
const fits = (text, to) => marks(text) === marks(to) && [...values(to)].every((v) => values(text).has(v));

module.exports = { inPage, inScript, inJson, inHtml, fits };
