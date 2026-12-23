// const { writes } = require("./hook-writes");   writes(command, options) -> true or false
// Says if a shell command may write to a guarded path, for tools/hook-gate.js, before the command runs.
//   root, cwd      the folder of the repository, and the folder of the call;
//   guarded(rel)   true for a path that is guarded, read from the root of the repository ("tests/x.js");
//   samples        a few guarded files, to see if a folder or a pattern such as tools/* reaches one of them.
// Until 261223 the gate had a list of the commands that write, and each review found one more. So the question is
// turned around: a command that names a guarded path asks, unless its program only reads.
// It reads the text of a command and does not run it. It follows cd, a subshell, a loop, a variable set in the same
// command, $( ), xargs and bash -c. No such reading is complete: a script file can write anything. For what it does
// not see, tools/hook-after.js compares the guarded files themselves after each command.
const fs = require("fs");
const path = require("path");

const LONG = 4000; // no path is longer, and a longer word would only cost time
const SHELL = /^(ba|z|da)?sh$/;
const CODE = /^(node|deno|bun|python[\d.]*|perl|ruby|php)$/;

// Programs that only read their files or run them.
const READERS = new Set(("cat head tail less more grep egrep fgrep zgrep rg ls wc diff cmp file stat du df tree jq cut tr comm nl od " +
  "md5sum sha1sum sha256sum shasum basename dirname realpath readlink echo printf test [ [[ true false : popd pwd which type pgrep " +
  "export local read sleep wait exit return break continue set shift mkdir chmod gh npm yarn pnpm eslint playwright prettier " +
  "source . sed awk gawk sort uniq xxd find git tee tar zip code open curl").split(" "));
// What turns one of them into a writer, from its arguments.
const has = (re) => (args) => args.some((a) => re.test(a));
const WRITES = {
  sed: (args) => has(/^(-[a-zA-Z]*i|--in-place)/)(args) || has(/(^|[;{}\s\d/$])[wW]\s+\S/)(args),
  awk: has(/>\s*["\w(]|^-i$/), gawk: has(/>\s*["\w(]|^-i$/),
  sort: has(/^(-[a-zA-Z]*o|--output)/), uniq: (args) => args.filter((a) => !a.startsWith("-")).length > 1, xxd: has(/^-r/),
  find: has(/^-(delete|fprint|fls)/), eslint: has(/^--fix|^-o$|^--output/), prettier: has(/^(-w|--write)$/), rg: has(/^--pre$/),
  tar: (args) => /^-?[a-zA-Z]*x|^--extract/.test(args[0] || ""), curl: has(/^(-[a-zA-Z]*[oO]|--output)/), gh: has(/^download$/), git: (args) => gitWrites(args),
};
const GIT_WRITES = new Set(["checkout", "restore", "reset", "rm", "mv", "clean", "checkout-index", "read-tree"]);
const gitVerb = (args) => args.find((a, n) => !a.startsWith("-") && !/^-[Cc]$/.test(args[n - 1] || "")) || "";
const gitWrites = (args) => GIT_WRITES.has(gitVerb(args)) || (/^(diff|log|show|archive|format-patch)$/.test(gitVerb(args)) && has(/^(-o|--output)/)(args));
const reads = (program, args) => READERS.has(program) && !(WRITES[program] && WRITES[program](args));

// Words that stand in front of the real program, with their own flags.
const PREFIX = new Set(["do", "then", "else", "elif", "if", "while", "until", "!", "{", "}", "time", "nohup", "exec", "command", "builtin", "env", "sudo", "setsid", "npx", "bunx", "xargs", "timeout", "nice"]);
// The flags of an interpreter that take a program as text: -e, -c, -pe, -pi, --eval.
const INLINE = (program) => (SHELL.test(program) ? /^-[a-z]*c$/ : /^python/.test(program) ? /^-[A-Za-z]*c/ : /^(node|deno|bun)$/.test(program) ? /^(-[a-z]*[ep]$|--eval|--print)/ : /^-[a-zA-Z0-9]*[eEi]/);

// Cuts a command into parts at ; & | ( ) and new lines, outside quotes. A part is { words, targets, piped, body, inner }:
// targets are the files that a redirect writes; piped is true when the part before sends its output here; body is the
// text of a heredoc or <<<; inner holds the commands in $( ) and in backticks. { open } and { close } are a subshell.
function parse(command) {
  const parts = [];
  let part, word, quoted, wait, bodies = [];
  const fresh = (piped) => { part = { words: [], targets: [], piped, body: "", inner: [] }; word = ""; quoted = false; wait = ""; };
  const endWord = () => {
    if (word || quoted) {
      if (wait === ">") part.targets.push(word);
      else if (wait === "<<") bodies.push({ part, end: word });
      else if (wait === "<<<") part.body += word + "\n";
      else if (wait !== "<") part.words.push(word);
      wait = "";
    }
    word = ""; quoted = false;
  };
  const endPart = (piped) => { endWord(); if (part.words.length || part.targets.length || part.inner.length) parts.push(part); fresh(piped); };
  // The text from `from` to the closing bracket, and the place of that bracket.
  const inside = (from) => {
    let depth = 1, i = from;
    for (; i < command.length && depth; i += 1) depth += command[i] === "(" ? 1 : command[i] === ")" ? -1 : 0;
    return [command.slice(from, depth ? i : i - 1), i - 1];
  };
  // $( ), $(( )) and backticks, which also work in double quotes. It gives the place of their end, or -1.
  const substitution = (i) => {
    if (command.startsWith("$((", i)) { word += "0"; return inside(i + 2)[1]; }
    if (command.startsWith("$(", i)) { const [text, end] = inside(i + 2); part.inner.push(text); word += " " + text + " "; return end; }
    if (command[i] !== "`") return -1;
    const end = command.indexOf("`", i + 1), text = command.slice(i + 1, end < 0 ? undefined : end);
    part.inner.push(text); word += " " + text + " ";
    return end < 0 ? command.length : end;
  };
  fresh(false);
  for (let i = 0; i < command.length; i += 1) {
    const c = command[i], sub = substitution(i);
    if (sub >= 0) i = sub;
    else if (c === "\\" && command[i + 1] === "\n") i += 1;
    else if (c === "\\" && i + 1 < command.length) { word += command[i + 1]; i += 1; }
    else if (c === "$" && command[i + 1] === "'") {
      quoted = true;
      for (i += 2; i < command.length && command[i] !== "'"; i += 1) { if (command[i] === "\\") i += 1; word += command[i] ?? ""; }
    } else if (c === "'") {
      const end = command.indexOf("'", i + 1);
      word += command.slice(i + 1, end < 0 ? undefined : end); quoted = true; i = end < 0 ? command.length : end;
    } else if (c === "\"") {
      quoted = true;
      for (i += 1; i < command.length && command[i] !== "\""; i += 1) {
        const deep = substitution(i);
        if (deep >= 0) { i = deep; continue; }
        if (command[i] === "\\" && /["\\$`]/.test(command[i + 1] || "")) i += 1;
        word += command[i];
      }
    } else if (c === "#" && !word && !quoted) { while (i + 1 < command.length && command[i + 1] !== "\n") i += 1; }
    else if (c === "<" && command.startsWith("<<<", i)) { endWord(); wait = "<<<"; i += 2; }
    else if (c === "<" && command.startsWith("<<", i)) { endWord(); wait = "<<"; i += command[i + 2] === "-" ? 2 : 1; }
    else if (c === "<") { endWord(); wait = "<"; }
    else if (c === ">") {
      if (/^(\d+|&)$/.test(word) && !quoted) word = ""; else endWord();
      while (/[>|]/.test(command[i + 1] || "")) i += 1;
      if (command[i + 1] === "&") { i += 1; while (/[\d-]/.test(command[i + 1] || "")) i += 1; } else wait = ">";
    } else if (c === "&" && command[i + 1] === ">") word = "&";
    else if (c === "\n") {
      endPart(false);
      for (const b of bodies) {
        const lines = command.slice(i + 1).split("\n");
        const at = lines.findIndex((l) => l.trim() === b.end);
        const taken = lines.slice(0, at < 0 ? lines.length : at + 1).join("\n");
        b.part.body += taken; i += taken.length + 1;
      }
      if (bodies.length) i -= 1;
      bodies = [];
    } else if (c === "|" && command[i + 1] !== "|") { endPart(true); if (command[i + 1] === "&") i += 1; }
    else if (c === "(") { endPart(part.piped); parts.push({ open: true }); }
    else if (c === ")") { endPart(false); parts.push({ close: true }); }
    else if (/[;&|]/.test(c)) endPart(false);
    else if (/\s/.test(c)) endWord();
    else word += c;
  }
  endPart(false);
  return parts;
}

function writes(command, { root, cwd, guarded, samples = [] }, depth = 0) {
  if (depth > 5) return true; // a command inside a command, five times: the owner looks
  let folder = cwd || root, back = folder, sent = "";
  const vars = {}, stack = [], home = process.env.HOME || "~", known = new Map();
  const again = (text) => writes(text, { root, cwd: folder, guarded, samples }, depth + 1);

  // The path of a word from the root of the repository, or of another copy of it, such as a worktree.
  const relOf = (word) => {
    const abs = path.resolve(folder, word.replace(/^~(?=\/|$)/, home));
    if (!known.has(abs)) known.set(abs, relOfFile(abs));
    return known.get(abs);
  };
  const relOfFile = (abs) => {
    const rel = path.relative(root, abs).split(path.sep).join("/");
    const tree = rel.match(/^\.claude\/worktrees\/[^/]+\/(.*)$/);
    if (tree) return tree[1];
    if (!rel.startsWith("..")) return rel;
    const copy = abs.match(/^.*?\/reinvention-kit\/(.*)$/);
    if (copy) return copy[1];
    for (let dir = path.dirname(abs), n = 0; n < 12 && dir !== path.dirname(dir); dir = path.dirname(dir), n += 1) {
      if (fs.existsSync(path.join(dir, "tools", "hook-gate.js"))) return path.relative(dir, abs);
    }
    return rel;
  };
  const noPath = (word) => word.length > LONG || /:\/\//.test(word);
  const isGuarded = (word) => {
    if (noPath(word)) return false;
    const rel = relOf(word);
    if (guarded(rel)) return true;
    if (!/[*?[]/.test(rel)) return false;
    const glob = new RegExp("^" + rel.replace(/\[[^\]/]*\]/g, "?").replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*+/g, "[^/]*").replace(/\?/g, "[^/]") + "$");
    return samples.some((f) => glob.test(f) || glob.test(f.split("/")[0]));
  };
  // The same, and also a folder above a guarded file.
  const covers = (word) => {
    if (isGuarded(word)) return true;
    if (noPath(word)) return false;
    const rel = relOf(word).replace(/\/$/, "");
    return rel === "" || samples.some((f) => f.startsWith(rel + "/"));
  };
  const expand = (word) => word.replace(/\$\{?(\w+)\}?/g, (all, name) => vars[name] ?? all).slice(0, 50 * LONG);
  // A word can hold a path after a mark (of=tests/x.js, --output=tests/x.js) or several ({tests/a,tests/b}).
  const pieces = (word) => {
    const list = word.match(/^([^{}]*)\{([^{}]*,[^{}]*)\}([^{}]*)$/);
    return [...(list ? list[2].split(",").map((x) => list[1] + x + list[3]) : [word]), ...word.split(/[\s=,:]+/)].filter((w) => w && !/^-/.test(w));
  };
  const names = (word) => pieces(word).some(isGuarded), reaches = (word) => pieces(word).some(covers);
  // The text of a program: a path in it, or a guarded folder in quotes.
  const textNames = (text) => (text.match(/[\w.@~/\\-]+/g) || []).some((w) => /[/\\]/.test(w) && isGuarded(w.replace(/\\+/g, "/"))) ||
    [...text.matchAll(/["'`]([\w.-][\w./-]*)["'`]/g)].some((m) => /\w/.test(m[1]) && covers(m[1]));

  for (const part of parse(command)) {
    if (part.open) { stack.push([folder, back]); continue; }
    if (part.close) { [folder, back] = stack.pop() || [folder, back]; continue; }
    if (part.inner.some(again)) return true;
    const words = part.words.map(expand);
    if (part.targets.map(expand).some((w) => !/^\/dev\//.test(w) && isGuarded(w))) return true;

    // What the part before sends here: "" or a guarded path.
    const before = part.piped ? sent : "", first = path.basename(words[0] || ""), some = samples[0] || "";
    const listsAll = (/^(find|ls|rg|grep)$/.test(first) && !words.slice(1).some((w) => /\//.test(w)) || (first === "git" && words.includes("ls-files"))) && covers(folder);
    sent = words.slice(1).some(reaches) || textNames(words.join(" ") + "\n" + part.body) || listsAll ? some : /^(sort|uniq|grep|head|tail|sed|tr|cut|tee|xargs)$/.test(first) ? before : "";

    if (words[0] === "for" || words[0] === "select") {
      if (words[1]) vars[words[1]] = words.slice(3).find(names) ?? words[3] ?? "";
      continue;
    }
    let i = 0, xargs = false;
    for (; i < words.length; i += 1) {
      const set = words[i].match(/^(\w+)\+?=(.*)$/s);
      if (set) vars[set[1]] = set[2].slice(0, LONG);
      else if (words[i] === "npm" && /^(exec|x)$/.test(words[i + 1])) i += 1;
      else if (PREFIX.has(words[i])) xargs = xargs || words[i] === "xargs";
      else if (!(i > 0 && /^(-|\d+[smh]?$|\{\}$)/.test(words[i]))) break;
    }
    if (i >= words.length) continue;
    const program = path.basename(words[i]), args = words.slice(i + 1).filter((a) => a !== "--");
    if (program === "read") { if (before) args.filter((a) => /^\w+$/.test(a)).forEach((name) => { vars[name] = before; }); continue; }
    if (program === "cd" || program === "pushd") {
      const to = args.find((a) => a === "-" || !a.startsWith("-")) ?? home;
      [folder, back] = [to === "-" ? back : path.resolve(folder, to.replace(/^~(?=\/|$)/, home)), folder];
      continue;
    }
    if (program === "popd") { [folder, back] = [back, folder]; continue; }
    const inside = isGuarded(folder);

    if (SHELL.test(program) || CODE.test(program)) {
      const shell = SHELL.test(program), at = args.findIndex((a) => INLINE(program).test(a));
      const file = args.findIndex((a) => !a.startsWith("-")), script = args[0] !== "-" && file >= 0 && (at < 0 || file < at) && /[./]/.test(args[file]);
      if (at >= 0 && !script) {
        // A shell inside a shell is read in the same way. Another language is not read, so it asks.
        const text = shell ? args[at + 1] || "" : args.join("\n");
        if (shell ? again(text) || (/\$[\d@*]/.test(text) && args.slice(at + 2).some(names)) : inside || args.some(names) || textNames(text)) return true;
      } else if (!script) {
        // The program comes through standard input.
        const text = part.body || (before ? words.join(" ") : "");
        if (shell ? again(text) || before !== "" : inside || before !== "" || args.some(names) || textNames(text)) return true;
      } else if (part.body && !shell && (inside || textNames(part.body))) return true;
      continue;
    }
    if (program === "find") {
      const exec = args.findIndex((a) => /^-(exec|ok)(dir)?$/.test(a)), flag = args.findIndex((a) => /^-/.test(a)), where = args.slice(0, flag < 0 ? args.length : flag);
      const acts = !reads("find", args) || (exec >= 0 && !reads(path.basename(args[exec + 1] || ""), args.slice(exec + 2)));
      if (acts && (inside || (where.length ? where : ["."]).some(reaches))) return true;
      continue;
    }
    if (program === "tee") { if (args.some((a) => !a.startsWith("-") && isGuarded(a))) return true; continue; }
    if (/^(cp|mv|ln|install|rsync|scp)$/.test(program)) {
      const plain = args.filter((a) => !a.startsWith("-")), to = plain.at(-1) || "", from = plain.slice(0, -1);
      if (isGuarded(to) || from.some((f) => isGuarded(path.join(to, path.basename(f)))) || (program === "mv" && from.some(reaches)) || (xargs && before)) return true;
      // A whole folder over the repository, as in cp -r /tmp/other/. .
      if (relOf(to) === "" && args.some((a) => /^-[a-zA-Z]*[rRa]|^--recursive$/.test(a))) return true;
      continue;
    }
    if (reads(program, args)) continue;
    if (xargs && before) return true;
    if (WRITES[program] || /^(rm|rmdir|truncate|patch|dd|touch|shred|unlink)$/.test(program)) {
      if (args.some(reaches) || (/^(g?awk|sed)$/.test(program) && textNames(args.join(" ")))) return true;
    } else if (args.some((a) => names(a) && (!inside || /\//.test(a) || fs.existsSync(path.resolve(folder, a))))) return true;
  }
  return false;
}

module.exports = { writes, parse };
