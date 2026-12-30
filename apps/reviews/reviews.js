/* The ratings box of the portfolio: five stars, an optional comment, no account. Any project can load it:
     <link rel="stylesheet" href="reviews.css">
     <script defer src="reviews.js" data-project="mas-cerca" data-url="https://....supabase.co" data-key="sb_publishable_..."></script>
     <script defer src="projects/mas-cerca.js"></script>
   data-only="stars" takes the comment away, for a project where a wrong tip could hurt someone.
   The last file says where the box goes in that project. The database rules are in setup.sql: this file is only the screen, and nothing here protects anything.
   When the database does not answer, no box shows and the project works as before. The key in the page is public on purpose. */
(function () {
  const { project, url, key, only } = document.currentScript.dataset;
  const es = /^es/.test(document.documentElement.lang);
  const T = es ? {
    how: (n) => `¿Qué tal ${n}?`, star: (i) => `${i} de 5`, one: "Un toque la manda. Sin cuenta ni nombre.", no: "Ahora no",
    none: "Dejar la primera reseña", head: "Reseñas: ", few: (n) => (n === 1 ? "1 reseña" : `${n} reseñas`), some: (a, n) => `${a.toLocaleString("es-AR", { minimumFractionDigits: 1 })} de 5 (${n})`, zero: "sin reseñas",
    all: "Reseñas de cada herramienta", add: "Agregar un comentario", more: "Tu comentario", hint: "Sin nombres ni datos de nadie. Se publica después de que Pablo lo lea.",
    send: "Mandar comentario", undo: "Borrar mi reseña", gone: "Tu reseña se borró.", sending: "Mandando…", state: { stars: "Gracias, ya cuenta.", waits: "Llegó. Se va a ver cuando Pablo lo apruebe.", shown: "Gracias. Tu comentario ya se ve.", hidden: "Esta reseña no se publica." }, yours: "Tu reseña",
    like: "Me gusta", comment: "Comentar", comments: (n) => (n === 1 ? "1 comentario" : `${n} comentarios`), drop: "Borrar mi comentario", dropped: "Tu comentario se borró.",
    keepsStory: "Un me gusta o un comentario guarda lo que elegís o escribís, el idioma y el día. No se guarda quién sos: este navegador tiene una clave al azar, y con ella podés sacar lo tuyo. Para frenar el spam queda, hasta el día siguiente, una marca cifrada de la conexión.",
    kept: "Qué se guarda", keeps: (only === "stars" ? "Las estrellas, el idioma y el día." : "Las estrellas, el comentario, el idioma y el día.") + " No se guarda quién sos: este navegador tiene una clave al azar, y con ella podés cambiar o borrar tu reseña. Para frenar el spam queda, hasta el día siguiente, una marca cifrada de la conexión.",
    care: "Nadie lee esto en el momento. Si necesitás ayuda ahora, llamá al ", or: ", o al 107 o 911.",
    why: { later: "Hoy llegaron muchas. Probá mañana.", contact: "Sin links, mails ni teléfonos, por favor.", long: "Es muy largo: hasta 500 letras.", wrong: "No se pudo guardar.", net: "No sabemos si llegó. Probá otra vez: no se cuenta dos veces." },
  } : {
    how: (n) => `How was ${n}?`, star: (i) => `${i} of 5`, one: "One tap sends it. No account and no name.", no: "Not now",
    none: "Leave the first review", head: "Reviews: ", few: (n) => (n === 1 ? "1 review" : `${n} reviews`), some: (a, n) => `${a.toFixed(1)} of 5 (${n})`, zero: "no reviews",
    all: "Reviews of each tool", add: "Add a comment", more: "Your comment", hint: "No names, and nothing private about anyone. It is published after Pablo reads it.",
    send: "Send the comment", undo: "Delete my review", gone: "Your review is deleted.", sending: "Sending…", state: { stars: "Thank you, it counts.", waits: "It arrived. It shows when Pablo approves it.", shown: "Thank you. Your comment shows.", hidden: "This review is not published." }, yours: "Your review",
    like: "Like", comment: "Comment", comments: (n) => (n === 1 ? "1 comment" : `${n} comments`), drop: "Delete my comment", dropped: "Your comment is deleted.",
    keepsStory: "A like or a comment saves your choice or your words, the language and the day. Who you are is not saved: this browser holds a random key, and with it you can take yours back. To stop spam, a coded mark of the connection stays until the next day.",
    kept: "What is saved", keeps: (only === "stars" ? "The stars, the language and the day." : "The stars, the comment, the language and the day.") + " Who you are is not saved: this browser holds a random key, and with it you can change or delete your review. To stop spam, a coded mark of the connection stays until the next day.",
    care: "Nobody reads this right away. If you need help now, in Argentina call ", or: ", or 107 or 911.",
    why: { later: "Many arrived today. Please try tomorrow.", contact: "No links, emails or phone numbers, please.", long: "It is too long: up to 500 letters.", wrong: "It could not be saved.", net: "We do not know if it arrived. Please try again: it never counts twice." },
  };
  const HELP = { "mas-cerca": ["0800 999 0091", "08009990091"] };   // a project where a person may write about something hard

  /* ---- what this browser keeps: the key, its own reviews, and which tools it asked about ----
     Another tab can write too, so each change starts from what is saved at that moment. Damaged data counts as nothing. */
  const NAME = "portfolio-reviews", isMap = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
  let mem = {};
  const saved = () => {
    try { const v = JSON.parse(localStorage.getItem(NAME)); if (isMap(v)) mem = v; else if (v !== null) mem = {}; } catch (e) { /* it keeps nothing, or it is damaged: go on with what this page knows */ }
    if (!isMap(mem.own)) mem.own = {};
    if (!Array.isArray(mem.asked)) mem.asked = [];
    if (typeof mem.key !== "string" || mem.key.length < 32 || mem.key.length > 64) delete mem.key;
    return mem;
  };
  const keep = (f) => { f(saved()); try { localStorage.setItem(NAME, JSON.stringify(mem)); } catch (e) { /* the review still goes */ } };
  const random = () => (crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(18))].map((b) => b.toString(16).padStart(2, "0")).join(""));
  const myKey = () => { if (!saved().key) keep((m) => { m.key = random(); }); return mem.key; };
  const mineOf = (tool) => { const v = saved().own[id(tool)]; return isMap(v) && Number.isInteger(v.stars) ? { stars: v.stars, comment: String(v.comment || "") } : null; };
  const id = (tool) => `${project}/${tool}`;

  /* ---- the database ---- */
  const call = window.REVIEWS_SEND || (async (name, args) => {
    const r = await fetch(`${url}/rest/v1/rpc/${name}`, { method: "POST", headers: { apikey: key, "content-type": "application/json" }, body: JSON.stringify(args), signal: AbortSignal.timeout?.(10000) });
    if (!r.ok) throw new Error(`reviews ${r.status}`);
    return r.json();
  });
  let all = {}, boxes = 0;
  // A page can show one tool in two places: a closed line, and the question at the end. After a change in one, the others show it too.
  const places = {}, place = (tool, f) => (places[tool] ||= []).push(f);
  const load = async () => { all = await call("read_reviews", { p_project: project }); };
  // It never ends when the database does not answer, and then no box shows.
  const ready = new Promise((ok) => load().then(ok, () => {}));

  /* ---- the parts of the screen ---- */
  const el = (tag, props = {}, ...inside) => { const e = Object.assign(document.createElement(tag), props); e.append(...inside); return e; };
  const score = (tool) => { const r = all[tool]; return !r?.n ? "" : r.average === null ? T.few(r.n) : T.some(Number(r.average), r.n); };
  const label = (tool) => (!score(tool) ? T.none : all[tool].average === null ? score(tool) : T.head + score(tool));
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17.1 6.6 20l1.1-6.1L3.2 9.6l6.1-.8z"/></svg>';

  // The stars and, after a tap, the comment. changed() runs after the numbers changed.
  function rate(tool, name, changed = () => {}) {
    const box = el("div", { className: "rv-rate" }), told = el("p", { className: "rv-told", role: "status" });
    const n = `rv-${tool}-${++boxes}`;
    let busy = false, writing = false, next = null;
    const go = async (work, done) => {
      if (busy) { next = [work, done]; return; }   // the last tap counts
      busy = true; box.setAttribute("aria-busy", "true"); told.textContent = T.sending;
      let why, answer = null;
      try { answer = await work(); why = answer.ok ? "" : T.why[answer.why] || T.why.wrong; } catch (e) { why = T.why.net; }
      busy = false; box.removeAttribute("aria-busy");
      if (next) { const n = next; next = null; go(...n); return; }
      if (why) { told.textContent = why; return; }
      done(answer);
      try { await load(); } catch (e) { /* the numbers stay as they were */ }
      changed();
      for (const f of places[tool]) f(box);
    };
    const send = (stars, comment) => go(() => call("leave_review", { p_project: project, p_tool: tool, p_stars: stars, p_comment: comment || null, p_lang: es ? "es" : "en", p_key: myKey() }),
      (r) => { keep((m) => { m.own[id(tool)] = { stars, comment: comment || "" }; }); draw(T.state[r.state]); });
    // What had the focus has it again, by its name. A control that went away gives it to the first star.
    const named = (e, name) => { e.dataset.is = name; return e; };
    function draw(said = "") {
      const mine = mineOf(tool), had = box.contains(document.activeElement) ? document.activeElement.dataset.is : "";
      const stars = el("div", { className: "rv-stars", role: "group" });
      stars.setAttribute("aria-label", T.how(name));
      for (let i = 1; i <= 5; i++) {
        const b = named(el("button", { type: "button", innerHTML: STAR, className: mine && i <= mine.stars ? "on" : "" }), `star${i}`);
        b.dataset.star = i; b.setAttribute("aria-label", T.star(i)); b.setAttribute("aria-pressed", String(mine?.stars === i));
        b.onclick = () => send(i, mineOf(tool)?.comment);   // the comment as it is now: another place may have changed it
        stars.append(b);
      }
      const parts = [el("p", { className: "rv-q" }, mine ? `${T.yours}: ${name}` : T.how(name)), stars];
      const undo = named(el("button", { type: "button", className: "rv-quiet" }, T.undo), "undo");
      undo.onclick = () => go(() => call("take_back_review", { p_project: project, p_tool: tool, p_key: myKey() }), () => { writing = false; keep((m) => { delete m.own[id(tool)]; }); draw(T.gone); });
      if (mine && only === "stars") parts.push(el("div", { className: "rv-row" }, undo));
      else if (mine && !mine.comment && !writing) {
        const add = named(el("button", { type: "button", className: "rv-send" }, T.add), "send");
        add.onclick = () => { writing = true; draw(); box.querySelector("textarea").focus(); };
        parts.push(el("div", { className: "rv-row" }, add, undo));
      } else if (mine) {
        const text = named(el("textarea", { maxLength: 500, rows: 2, value: mine.comment, defaultValue: mine.comment, id: n }), "text");
        const lab = el("label", { htmlFor: text.id }, T.more), hint = el("p", { className: "rv-small", id: `${n}-hint` }, T.hint);
        text.setAttribute("aria-describedby", hint.id);
        const ok = named(el("button", { type: "button", className: "rv-send" }, T.send), "send");
        ok.onclick = () => (text.value.trim() || mine.comment ? send(mineOf(tool)?.stars || mine.stars, text.value.trim()) : text.focus());
        parts.push(lab, text, hint);
        if (HELP[project]) parts.push(el("p", { className: "rv-small" }, T.care, el("a", { href: `tel:${HELP[project][1]}` }, HELP[project][0]), T.or));
        parts.push(el("div", { className: "rv-row" }, ok, undo));
      } else parts.push(el("p", { className: "rv-small" }, T.one));
      // The line that says what happened stays in the page, so a screen reader hears each change of it. It stands under the stars.
      for (const e of [...box.children]) if (e !== told) e.remove();
      if (!told.isConnected) box.append(told);
      told.before(...parts.slice(0, 2)); told.after(...parts.slice(2));
      if (had) (box.querySelector(`[data-is="${had}"]`) || box.querySelector("button")).focus();
      told.textContent = said;
    }
    draw();
    // A text that a person is writing stays.
    place(tool, (from) => { const t = box.querySelector("textarea"); if (from !== box && !busy && (!t || t.value === t.defaultValue)) { writing = false; draw(); } });
    return box;
  }

  const comments = (tool) => {
    const list = only === "stars" ? [] : all[tool]?.comments || [], ul = el("ul", { className: "rv-list" });
    for (const c of list) {
      const [y, m] = String(c.month).split("-").map(Number);
      ul.append(el("li", { lang: c.lang === "es" ? "es" : "en" }, String(c.text), el("small", { lang: es ? "es" : "en" }, new Date(y, m - 1, 1).toLocaleDateString(es ? "es-AR" : "en", { month: "long", year: "numeric" }))));
    }
    ul.hidden = !list.length;
    return ul;
  };
  const of = (e) => { e.dataset.of = project; return e; };   // reviews.css gives each project its own ink
  // One closed line. Inside: the comments, the stars, and what is saved.
  function about(tool, name, title = label) {
    const sum = el("summary", {}, title(tool)), d = of(el("details", { className: "reviews" }, sum));
    let list = null;
    place(tool, () => { sum.textContent = title(tool); if (list) { const next = comments(tool); list.replaceWith(next); list = next; } });
    d.addEventListener("toggle", () => {
      if (!d.open || d.children.length > 1) return;
      list = comments(tool);
      const box = rate(tool, name);
      d.append(el("div", { className: "rv-in" }, list, box, el("details", { className: "rv-kept" }, el("summary", {}, T.kept), el("p", {}, T.keeps))));
    });
    return d;
  }

  // A like and a comment for one story. The like is the tool "<story>" and the comment the tool "<story>c", so each has its own count,
  // and taking one back leaves the other. A like counts at once, and a comment waits, as everywhere.
  function story(item, name) {
    const talk = `${item}c`, box = of(el("div", { className: "reviews rv-story" })), n = `rv-${item}`;
    const like = el("button", { type: "button", className: "rv-send rv-like" }), say = el("button", { type: "button", className: "rv-send" });
    const told = el("p", { className: "rv-told", role: "status" }), panel = el("div", { className: "rv-in", id: n, hidden: true });
    const list = el("div"), lab = el("label", { htmlFor: `${n}-text` }, T.more), text = el("textarea", { id: `${n}-text`, maxLength: 500, rows: 2 });
    const hint = el("p", { className: "rv-small", id: `${n}-hint` }, T.hint), send = el("button", { type: "button", className: "rv-send" }, T.send), drop = el("button", { type: "button", className: "rv-quiet" }, T.drop);
    let busy = false, filled = false;
    text.setAttribute("aria-describedby", hint.id);
    say.setAttribute("aria-controls", n);
    const draw = () => {
      const liked = Boolean(mineOf(item)), likes = all[item]?.n || 0, mine = mineOf(talk), shown = all[talk]?.comments?.length || 0;
      // The words of a button with two states stay the same: the heart and the frame say which one it is.
      like.textContent = `${liked ? "♥" : "♡"} ${T.like}${likes ? ` · ${likes}` : ""}`;
      like.setAttribute("aria-pressed", String(liked));
      like.setAttribute("aria-label", `${T.like}: ${name}${likes ? ` (${likes})` : ""}`);
      say.textContent = shown ? T.comments(shown) : T.comment;
      say.setAttribute("aria-label", `${say.textContent}: ${name}`);
      say.setAttribute("aria-expanded", String(!panel.hidden));
      drop.hidden = !mine;
      // Once only: a person who empties the box to write it again does not get the old words back.
      if (mine && !filled) { filled = true; if (!text.value) text.value = text.defaultValue = mine.comment; }
      list.replaceChildren(comments(talk));
    };
    // One call at a time. A tap while one is on its way does nothing, so a double tap does not take the like back.
    const go = async (work, done) => {
      if (busy) return;
      busy = true; box.setAttribute("aria-busy", "true"); told.textContent = T.sending;
      let why, answer = null;
      try { answer = await work(); why = answer.ok ? "" : T.why[answer.why] || T.why.wrong; } catch (e) { why = T.why.net; }
      busy = false; box.removeAttribute("aria-busy");
      if (why) { told.textContent = why; return; }
      told.textContent = done(answer) || "";
      try { await load(); } catch (e) { /* the numbers stay as they were */ }
      draw();
    };
    const leave = (tool, comment) => call("leave_review", { p_project: project, p_tool: tool, p_stars: 5, p_comment: comment, p_lang: es ? "es" : "en", p_key: myKey() });
    const back = (tool) => call("take_back_review", { p_project: project, p_tool: tool, p_key: myKey() });
    const forget = (tool) => keep((m) => { delete m.own[id(tool)]; });
    like.onclick = () => (mineOf(item)
      ? go(() => back(item), () => forget(item))
      : go(() => leave(item, null), () => keep((m) => { m.own[id(item)] = { stars: 5, comment: "" }; })));
    say.onclick = () => { panel.hidden = !panel.hidden; draw(); if (!panel.hidden) text.focus(); };
    send.onclick = () => {
      const words = text.value.trim();
      if (!words) return text.focus();
      return go(() => leave(talk, words), (r) => { keep((m) => { m.own[id(talk)] = { stars: 5, comment: words }; }); text.defaultValue = text.value; return T.state[r.state]; });
    };
    drop.onclick = () => go(() => back(talk), () => { forget(talk); text.value = text.defaultValue = ""; text.focus(); return T.dropped; });
    panel.append(list, lab, text, hint, el("div", { className: "rv-row" }, send, drop));
    box.append(el("div", { className: "rv-row" }, like, say), told, panel);
    draw();
    return box;
  }

  // Call these after "ready". put() receives the box and says where it goes.
  window.Reviews = {
    ready,
    about: (tool, name, put) => put(about(tool, name)),
    story: (item, name, put) => put(story(item, name)),
    // What a like and a comment save, said once for the whole page of stories.
    kept: (put) => put(of(el("details", { className: "reviews" }, el("summary", {}, T.kept), el("p", { className: "rv-small" }, T.keepsStory)))),
    // Asks once for each tool, in one row that goes away by itself with the next screen.
    ask(tool, name, put) {
      if (mineOf(tool) || mem.asked.includes(id(tool))) return;
      keep((m) => { m.asked.push(id(tool)); });
      const box = of(el("section", { className: "reviews rv-ask" })), no = el("button", { type: "button", className: "rv-quiet rv-no" }, T.no);
      box.setAttribute("aria-label", T.how(name));
      no.onclick = () => { const h = document.querySelector("h1"); box.remove(); h?.focus({ preventScroll: true }); };
      box.append(rate(tool, name, () => no.remove()), no);
      put(box);
    },
    list(names, put) {
      const d = of(el("details", { className: "reviews" }, el("summary", {}, T.all)));
      for (const [tool, name] of Object.entries(names)) d.append(about(tool, name, (t) => `${name}: ${score(t) || T.zero}`));
      put(d);
    },
  };
})();
