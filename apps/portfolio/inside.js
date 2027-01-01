/* Runs first in each page of a project that the portfolio holds. build.js adds it, with the project's id. It does six things:
   - the project gets its own part of the browser storage, so two projects can use the same name for what they save;
   - the project gets its own part of the database, and the portfolio's connection to claude.ai;
   - a link to another project opens it in the portfolio;
   - a project that reads a file of its own data can take the one that the person brought to the view #progress;
   - the address of the portfolio follows the screen of the project, so a reload or a shared link opens that screen;
   - on the site, a project that needs Claude gets a link to itself on claude.ai, for its buttons that need Claude.
   Outside the portfolio it does nothing, so a project's page also works alone. */
(function () {
  const id = document.currentScript.dataset.project, store = document.currentScript.dataset.store || id, other = document.currentScript.dataset.other;
  let host = window;
  try {
    while (!host.PORTFOLIO && host !== host.parent) host = host.parent;
    if (host === window || !host.PORTFOLIO) return;
  } catch (e) { return; }

  /* ---- browser storage: "x" in the project is "<id>/x" in the browser. A project with a new id keeps the place of its old one (STORE in saved.js) ---- */
  const mark = store + "/";
  for (const kind of ["localStorage", "sessionStorage"]) {
    let real = null;
    try { real = window[kind]; } catch (e) { /* the browser keeps nothing here; the project sees the same error */ }
    if (!real) continue;
    const keys = () => Object.keys(real).filter((k) => k.startsWith(mark)).map((k) => k.slice(mark.length));
    const api = {
      getItem: (k) => real.getItem(mark + k),
      setItem: (k, v) => real.setItem(mark + k, v),
      removeItem: (k) => real.removeItem(mark + k),
      clear: () => keys().forEach((k) => real.removeItem(mark + k)),
      key: (n) => (n in keys() ? keys()[n] : null),
    };
    const own = new Proxy({}, {
      get: (t, k) => (typeof k !== "string" ? undefined : k === "length" ? keys().length : Object.hasOwn(api, k) ? api[k] : real.getItem(mark + k) ?? undefined),
      set: (t, k, v) => { api.setItem(k, v); return true; },
      has: (t, k) => k in api || real.getItem(mark + String(k)) !== null,
      deleteProperty: (t, k) => { api.removeItem(k); return true; },
      ownKeys: keys,
      getOwnPropertyDescriptor: (t, k) => { const value = real.getItem(mark + String(k)); return value === null ? undefined : { value, writable: true, enumerable: true, configurable: true }; },
    });
    Object.defineProperty(window, kind, { configurable: true, get: () => own });
  }
  /* A change in another tab arrives with the full name. The project hears only about its own names, in its own words. */
  window.addEventListener("storage", (e) => {
    if (!e.key || !e.isTrusted) return;
    e.stopImmediatePropagation();
    if (e.key.startsWith(mark)) window.dispatchEvent(new StorageEvent("storage", { key: e.key.slice(mark.length), oldValue: e.oldValue, newValue: e.newValue, url: e.url }));
  }, true);

  /* ---- claude.ai: what goes to the portfolio is made there again, and what comes back is made here again ----
     The two pages have their own Object, Array and Blob, and a check on one side can refuse those of the other. */
  const real = new WeakMap();
  const kindOf = (x) => Object.prototype.toString.call(x).slice(8, -1);
  const isFn = (x) => typeof x === "function";
  const simple = (x) => x === null || (typeof x !== "object" && !isFn(x));
  const plain = (x) => { const p = Object.getPrototypeOf(x); return p === null || Object.getPrototypeOf(p) === null; };
  const BUILT_IN = /^(Blob|File|Date|Map|Set|ArrayBuffer|\w+Array)$/;
  // Only data, all the way down: nothing in it can do something.
  const onlyData = (x) => simple(x) || (!isFn(x) && (Array.isArray(x) ? x.every(onlyData) : BUILT_IN.test(kindOf(x)) || (plain(x) && Object.values(x).every(onlyData))));

  function out(x) {
    if (simple(x)) return x;
    if (real.has(x)) return real.get(x);
    if (isFn(x)) {
      const f = (...a) => out(x(...a.map(into)));
      real.set(x, f);
      return f;
    }
    if (isFn(x.then)) return new host.Promise((ok, no) => x.then((v) => ok(out(v)), (e) => no(out(e))));
    const kind = kindOf(x);
    if (x.nodeType) return x;
    if (kind === "AbortSignal") {
      const c = new host.AbortController();
      if (x.aborted) c.abort(); else x.addEventListener("abort", () => c.abort(), { once: true });
      return c.signal;
    }
    if (kind === "File") return new host.File([x], x.name, { type: x.type });
    if (kind === "Blob") return new host.Blob([x], { type: x.type });
    if (kind === "Date") return new host.Date(+x);
    if (kind === "ArrayBuffer") return host.Uint8Array.from(new Uint8Array(x)).buffer;
    if (ArrayBuffer.isView(x)) return host.Uint8Array.from(new Uint8Array(x.buffer, x.byteOffset, x.byteLength));
    if (kind === "Error") return Object.assign(new host.Error(x.message), { name: x.name }, x.code === undefined ? {} : { code: x.code });
    if (Array.isArray(x)) return host.Array.from(x, out);
    const o = new host.Object();
    for (const k of Object.keys(x)) o[k] = out(x[k]);
    return o;
  }

  function into(x) {
    if (simple(x)) return x;
    if (isFn(x)) return lend((...a) => into(x(...a.map(out))), x, ["length", "name", "prototype", "arguments", "caller", "constructor"]);
    if (isFn(x.then)) return new Promise((ok, no) => x.then((v) => ok(into(v)), (e) => no(into(e))));
    if (kindOf(x) === "Error") return Object.assign(new Error(x.message), ...Object.getOwnPropertyNames(x).filter((k) => k !== "stack").map((k) => ({ [k]: into(x[k]) })));
    // For data a copy is enough. An object that can do something, such as a document of the database, is lent.
    if (onlyData(x)) try { return structuredClone(x); } catch (e) { /* it only looked like data */ }
    if (Array.isArray(x)) return Array.from(x, into);
    return lend({}, x, ["constructor"]);
  }

  /* An object here that reads and calls each part of the real one when it is used. */
  function lend(mine, x, skip) {
    for (let at = x; at && at !== host.Object.prototype && at !== host.Function.prototype; at = Object.getPrototypeOf(at)) {
      for (const k of Object.getOwnPropertyNames(at)) {
        if (skip.includes(k) || Object.hasOwn(mine, k)) continue;
        Object.defineProperty(mine, k, { configurable: true, enumerable: true, get: () => { const v = x[k]; return isFn(v) ? (k === "data" ? () => inSpanish(into(v.call(x))) : lendCall(x, v)) : into(v); } });
      }
    }
    // A part of the real object that does not say its name is still there when a project asks for it.
    const all = new Proxy(mine, { get: (t, k) => { if (typeof k !== "string" || k in t) return t[k]; const v = x[k]; return isFn(v) ? (k === "data" ? () => inSpanish(into(v.call(x))) : lendCall(x, v)) : into(v); } });
    real.set(mine, x);
    real.set(all, x);
    return all;
  }
  const lendCall = (x, v) => { const f = into(v); const call = (...a) => into(v.apply(x, a.map(out))); for (const k of Object.keys(f)) Object.defineProperty(call, k, Object.getOwnPropertyDescriptor(f, k)); real.set(call, v); return call; };

  /* The names in the database. A person's own documents move one level down, "data/users/<person>/x" to
     "data/users/<person>/<id>/own/x", so a list of them holds only this project's. A shared collection "x" is "<id>-x". */
  function place(path, me) {
    const s = String(path).split("/");
    if (s[2] === "me" && me) s[2] = me;
    return s[0] === "data" && s[1] === "users" && s.length > 2 ? [...s.slice(0, 3), store, "own", ...s.slice(3)].join("/") : store + "-" + path;
  }
  /* A document of the kit also holds the Spanish of its notes: { why: [a mark of the English text, the Spanish text] }. It is
     shown only while the mark fits, so a text that changed later is never next to an old translation (refresh/kit/portfolio.js). */
  const markOf = (x) => { const s = [].concat(x).join("\n"); return `${s.length} ${s.slice(0, 14)}`; };
  const inSpanish = (d) => {
    if (other !== "es" || !d || typeof d !== "object" || !d.es || typeof d.es !== "object") return d;
    const { es, ...now } = d;
    for (const [k, v] of Object.entries(es)) if (Array.isArray(v) && now[k] && v[0] === markOf(now[k])) now[k] = v[1];
    return now;
  };
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  /* Claude answers in the language of the page. The questions of a project stay in the language of its source. */
  const ASK = { es: "Write every text that the person will read in Spanish from Argentina, with \"vos\" and inclusive wording. Keep the keys, the ids and the fixed values of a JSON answer exactly as they are asked for." };
  const withAsk = (x) => {
    if (!ASK[other]) return x;
    if (typeof x === "string") return x + "\n\n" + ASK[other];
    if (!Array.isArray(x) || !x.length) return x;
    const last = x[x.length - 1], c = last.content;
    return [...x.slice(0, -1), { ...last, content: typeof c === "string" ? c + "\n\n" + ASK[other] : [...c, { type: "text", text: ASK[other] }] }];
  };
  const inOther = (sample) => {
    const call = (x, ...more) => sample(withAsk(x), ...more);
    for (const k of Object.keys(sample)) call[k] = k === "json" ? (x, ...more) => sample.json(withAsk(x), ...more) : sample[k];
    return call;
  };
  // claude.ai can arrive a moment after the page. The project waits for it once, for three seconds, and not at each question.
  const there = () => host.claude && isFn(host.claude.use);
  let first = null;
  const arrive = async () => { for (let i = 0; i < 12 && !there() && !host.PORTFOLIO.site; i++) await wait(250); };
  const claude = {
    use: async (name) => {
      await (first ||= arrive());
      if (!there()) return null;
      const part = await host.claude.use(name);
      if (!part) return null;
      if (name === "db") {
        // The database knows a person by their id. "me" is a short form of it that a project can use.
        const user = await host.claude.use("user"), me = user && (await Promise.resolve(user.id()).catch(() => null));
        return { doc: (path) => into(part.doc(place(path, me))), collection: (path) => into(part.collection(place(path, me))) };
      }
      if (name === "sample" && other) return inOther(into(part));
      if (name === "tts" || name === "dictation") host.PORTFOLIO.sounds.set(name, id);
      return isFn(part) ? into(part) : lend({}, part, ["constructor"]);
    },
  };
  // On claude.ai each frame gets a window.claude of its own, which nobody can define again and which gives nothing here. Its "use" can be replaced.
  const given = Object.getOwnPropertyDescriptor(window, "claude");
  if (given && !given.configurable) try { window.claude.use = claude.use; if (window.claude.use !== claude.use) throw new Error("it kept its own"); } catch (e) { console.warn("Claude is off in this project: " + e.message); }
  else Object.defineProperty(window, "claude", { configurable: true, get: () => claude, set() {} });

  /* ---- light or dark, as the page around this one shows it. The job pages in the kit follow the kit's own choice ---- */
  const root = document.documentElement, from = window.parent.document.documentElement;
  const follow = () => {
    const t = from.getAttribute("data-theme");
    if (t === root.getAttribute("data-theme")) return;
    if (t) root.setAttribute("data-theme", t); else root.removeAttribute("data-theme");
  };
  if (!window.parent.KIT_ONE) follow();
  if (!window.parent.KIT_ONE) new MutationObserver(follow).observe(from, { attributes: true, attributeFilter: ["data-theme"] });

  /* ---- the portfolio has the menu of projects, so a project's own row of links hides. ---- */
  const css = document.createElement("style");
  css.textContent = "nav.projects{display:none!important}";
  root.append(css);

  /* ---- what the person brought from an old page (bring.js): the text of the project's own file, once ---- */
  window.PORTFOLIO_BRINGS = () => host.PORTFOLIO.brought(id);
  /* ---- and the way back: all that the project saved, in the text that the view #progress takes, and that view ---- */
  window.PORTFOLIO_COPY = (live) => host.PORTFOLIO.copy(id, live);
  window.PORTFOLIO_BRING = () => host.PORTFOLIO.bring();

  /* ---- "Open in Claude": on the site, the way to this same project on claude.ai, with the mark for the way back. Elsewhere it is null.
     One piece for every project: a page calls link() with its own words, also when Claude cannot answer here. What a person typed does not
     go along, so the page says that, or offers to copy it. ---- */
  const address = host.PORTFOLIO.onClaude && host.PORTFOLIO.onClaude(id);
  window.PORTFOLIO_CLAUDE = address ? { address, link: (words, className = "") => Object.assign(document.createElement("a"), { href: address, target: "_blank", rel: "noopener", textContent: words, className }) } : null;

  /* ---- the address: the portfolio hears the name of the screen that shows, and writes it in its own address. It is what the project has after
     its own #, or the name of its page when that is another one than index.html. A screen with no name there says it with PORTFOLIO_AT, and
     "" when it closes. The first screen of a project adds nothing. Never give a name that a person typed: an address is for everyone. ---- */
  if (window.parent === host) {
    const began = location.hash, page = location.pathname.split("/").pop().replace(/\.html$/, ""), whole = page !== "" && page !== "index";
    let said = null, up = false;
    const tell = () => { if (up) host.PORTFOLIO.at(window, said && said.hash === location.hash ? said.name : whole ? page : location.hash.slice(1)); };
    window.PORTFOLIO_AT = (name) => { said = name ? { name, hash: location.hash } : null; tell(); };
    for (const kind of ["pushState", "replaceState"]) { const was = history[kind]; history[kind] = function (...a) { was.apply(this, a); tell(); }; }
    for (const kind of ["hashchange", "popstate"]) window.addEventListener(kind, tell);
    window.addEventListener("DOMContentLoaded", () => { up = true; if (began || whole) tell(); else host.PORTFOLIO.at(window, ""); });
  }

  /* ---- links: another project opens here, and a page of the web opens in a new tab. In this frame it would take the place of
     the project, or stay blank, because many sites refuse a frame. ---- */
  const linkOf = (e) => e.target.closest && e.target.closest("a[href]");
  // The old address of a project gives way to its place in the portfolio, so a copy of the link, or a new tab, leads there too.
  const renew = (e) => { const a = linkOf(e), to = a && host.PORTFOLIO.byAddress(a.href); if (to) a.href = host.PORTFOLIO.address(to.id, to.part); };
  for (const kind of ["pointerdown", "focusin", "contextmenu"]) document.addEventListener(kind, renew, true);
  document.addEventListener("click", (e) => {
    const a = linkOf(e);
    if (!a) return;
    const to = host.PORTFOLIO.byAddress(a.href);
    if (!to || to.id === id) {
      if (a.target === "" && /^https?:\/\//.test(a.getAttribute("href")) && a.origin !== location.origin) { a.target = "_blank"; a.rel = "noopener"; }
      return;
    }
    // For a person who came from the site, a project that opens there leaves this page, as a plain link.
    if (host.PORTFOLIO.leaves(to.id)) { a.href = host.PORTFOLIO.address(to.id, to.part); a.target = "_blank"; a.rel = "noopener"; return; }
    e.preventDefault();
    host.PORTFOLIO.open(to.id, to.part);
  }, true);
})();
