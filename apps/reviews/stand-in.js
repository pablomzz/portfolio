/* A stand-in for the database, for a preview and for tests: the rules of setup.sql in the browser, saved only there. It is no protection
   and never goes to the site. test.js asks this file and the real rules the same questions, so the two cannot drift apart. */
(function (root) {
  const TOOLS = {
    "mas-cerca": ["ocho", "hace", "cancion", "cuatro", "preguntas", "mano", "buendia", "repreguntar", "mesa", "silencio", "juntar", "martes"],
    "lo-justo": ["cuenta"],
    "ai-native-sdlc": ["tanteo"],
    "survival-kit": ["guia"],
    "noche-de-los-museos": ["mapa"],
    "ai-signals": [],   // its tools are the stories, by the shape of their id
    "augenloop-toolkit": ["adoption-index", "baseline-diff", "budget-case", "current-condition", "devex-radar", "dot-vote", "first-90-days", "focus-ledger", "friction-hunter", "future-retro", "guardrail-auditor", "jargon-decoder", "kata-board", "kata-copilot", "metrics-catalog", "one-pager", "roi-readout", "skilling-planner", "target-condition", "team-designer"],
  };
  const CONTACT = /https?:|www\.|(?<![\p{L}\p{N}_-])[\p{L}\p{N}-]+\.(com|net|org|ar|io|ru|cn|xyz|top|info|shop|site|online|link|ly)(?![\p{L}\p{N}_])|[\p{L}\p{N}]@[\p{L}\p{N}]|(\d[ ().+-]*){9,}/iu;
  // A story of the news page: n, a day that exists as yymmdd, a hyphen and one digit. Words go to the id with "c", and only there.
  const STORY = /^n(\d{2}(?:(?:0[13578]|1[02])(?:0[1-9]|[12]\d|3[01])|(?:0[469]|11)(?:0[1-9]|[12]\d|30)|02(?:0[1-9]|1\d|2\d)))-[1-9](c?)$/;
  const story = (project, tool, words) => { const m = project === "ai-signals" && STORY.exec(tool || ""); return Boolean(m) && m[1] >= "261101" && m[1] <= new Date(Date.now() + 864e5).toISOString().slice(2, 10).replace(/-/g, "") && Boolean(m[2]) === Boolean(words); };
  const NAME = "reviews-stand-in";
  function database(box) {
    const read = () => { try { return JSON.parse(box.getItem(NAME)) || []; } catch (e) { return []; } };
    const write = (rows) => box.setItem(NAME, JSON.stringify(rows));
    const same = (a) => (r) => r.project === a.p_project && r.tool === a.p_tool && r.owner === a.p_key;
    const today = () => new Date().toISOString().slice(0, 10);
    const calls = {
      leave_review(a) {
        if (String(a.p_comment ?? "").length > 2000) return { ok: false, why: "long" };
        const words = String(a.p_comment ?? "").replace(/\s+/g, " ").trim() || null;
        if (!(TOOLS[a.p_project]?.includes(a.p_tool) || story(a.p_project, a.p_tool, words)) || !Number.isInteger(a.p_stars) || a.p_stars < 1 || a.p_stars > 5 || !["es", "en"].includes(a.p_lang) || !(a.p_key?.length >= 32 && a.p_key.length <= 64)) return { ok: false, why: "wrong" };
        if (words && [...words].length > 500) return { ok: false, why: "long" };
        if (words && CONTACT.test(words)) return { ok: false, why: "contact" };
        let rows = read();
        rows = rows.filter((r) => !(same(a)(r) && r.shown !== false && r.comment !== words));   // a changed comment is a new row
        const old = rows.find(same(a)), row = old || { id: Math.max(0, ...read().map((r) => r.id)) + 1, project: a.p_project, tool: a.p_tool, owner: a.p_key, shown: null, comment: null };
        Object.assign(row, { stars: a.p_stars, comment: words, lang: a.p_lang, day: today() });
        if (!old) rows.push(row);
        write(rows);
        return { ok: true, state: row.shown === false ? "hidden" : words === null ? "stars" : row.shown ? "shown" : "waits" };
      },
      read_reviews(a) {
        const out = {};
        for (const r of read().filter((x) => x.project === a.p_project && x.shown !== false)) (out[r.tool] ||= []).push(r);
        return Object.fromEntries(Object.entries(out).map(([tool, rows]) => [tool, {
          n: rows.length, average: rows.length >= 5 ? Math.round(rows.reduce((s, r) => s + r.stars, 0) / rows.length * 10) / 10 : null,
          waiting: rows.filter((r) => r.comment && r.shown === null).length,
          comments: rows.filter((r) => r.shown && r.comment).sort((x, y) => y.id - x.id).slice(0, 20).map((r) => ({ text: r.comment, lang: r.lang, month: r.day.slice(0, 7) })),
        }]));
      },
      take_back_review(a) { write(read().filter((r) => !same(a)(r))); return { ok: true }; },
    };
    return { read, write, call: async (name, args) => calls[name](args) };
  }
  if (typeof module !== "undefined") module.exports = { database, TOOLS };
  else { root.ReviewsDatabase = database; root.ReviewsStandIn = database(localStorage); root.REVIEWS_SEND = root.ReviewsStandIn.call; }
})(globalThis);
