/* What each project saves in a browser, under which names. Two pages read this list: an old page that sends people here
   (moved/), and the view #progress of the portfolio, which takes in what they bring. It runs in a browser and in Node.
   - keys: every name that the project uses. A name that is not here is never read, sent or written.
   - skip: names that belong to one visit or one screen. They stay behind.
   - json: names whose text is a list of names and values. A damaged one counts as not there: no page can read it.
   - work: what a person made, in words. Settings alone, such as a colour, are no reason to stop anyone.
   - fresh: what to change so that an older copy in the account does not win over what the person just brought.
   - account: the name in the browser of a document that the project keeps in the person's own part of claude.ai. */
const SAVED = (() => {
  // A project that got a new id keeps the place of its data, in the browser and in the account, under the id that it had. So a new name loses nothing.
  const STORE = { "ai-coach-kit": "reinvention-kit" };
  const storeOf = (id) => (Object.hasOwn(STORE, id) ? STORE[id] : id);
  // The id of today for a name that an old address or an old copy has.
  const idOf = (name) => Object.keys(STORE).find((id) => STORE[id] === name) || name;
  const again = (text, more) => { try { const o = JSON.parse(text); return o && typeof o === "object" ? JSON.stringify({ ...o, ...more }) : text; } catch (e) { return text; } };
  const KIT = /^rs2\.(?:(?:atl|fdpm|safety|aen)-)?(?:main|growth|change|recall|coach|first90)$/;
  const LIST = {
    "augenloop-toolkit": { keys: /^(?:augenloop[.-]|augen_|al[-_])[\w.-]+$/, skip: /^al-open$/, work: [[/^(?!.*_sample$)/, "what you wrote in the tools", "lo que escribiste en las herramientas"]] },
    "ai-coach-kit": {
      keys: /^rs2\.[\w.-]+$/, json: KIT, skip: /\.dirty$|^rs2\.(?:demo|demoKind|jump|focus|jfleft)$/,
      work: [[/(?:main|change)$/, "your plan and its ticks", "tu plan y sus tildes"], [/growth$/, "your skills and your proof", "tus habilidades y tus evidencias"], [/(?:recall|coach|first90)$/, "your notes and cards", "tus notas y tarjetas"]],
      // A part with this mark goes to the account at the next visit, and is not replaced by the copy there.
      fresh: (store) => ({ ...store, ...Object.fromEntries(Object.keys(store).filter((k) => KIT.test(k)).map((k) => [k + ".dirty", "1"])) }),
      account: (name) => (KIT.test("rs2." + name) ? "rs2." + name : null),
    },
    "ai-native-sdlc": null,   // the game keeps nothing after it closes
    "survival-kit": { keys: /^(?:prepCba_\w+|fanHint)$/, work: [[/^prepCba_(?!frase$|rfs$|tab$|vis$|zona$|libC$|cvSel$)/, "your family plan, your lists and your ticks", "tu plan familiar, tus listas y tus tildes"]] },
    "job-funnel": {
      keys: /^jf-[\w-]+$/, skip: /^jf-(?:offer|board-base|back)$/,
      work: [[/^jf-(?:stage|star|notes|next)$/, "your board, stars and notes", "tu tablero, tus estrellas y tus notas"], [/^jf-(?:cv|cvrec)$/, "your CV", "tu CV"], [/^jf-(?:coach|compass|grow)$/, "your stories, Compass and Grow", "tus historias, Compass y Grow"]],
    },
    "roleplay-academy": { keys: /^rpa-\w+$/, skip: /^rpa-lang$/, work: [[/^rpa-(?:v2|done)$/, "your progress as a player", "tu progreso en el juego"]] },
    "mas-cerca": { keys: /^(mas-cerca-36|vaiven-(cuatro|cancion))$/, work: [[/./, "the two names and your place", "los dos nombres y el lugar donde quedaron"]] },
    "coreuta": { keys: /^coreuta\.state$/, json: /./, work: [[/./, "your range and your practice", "tu rango y tu práctica"]], fresh: (store) => ({ ...store, ...("coreuta.state" in store ? { "coreuta.state": again(store["coreuta.state"], { at: Date.now() }) } : {}) }), account: (name) => (name === "state" ? "coreuta.state" : null) },
    "movie-picks": { keys: /^moviepicks\.(board|view)$/, work: [[/board$/, "your picks and your watchlist", "tus recomendadas y tu lista"]] },
    "lo-justo": { keys: /^lojusto\.v1(?:\.draft)?$/, work: [[/^lojusto\.v1$/, "your bill", "tu cuenta"]] },
    "cordoba-cultural": { keys: /^cordoba-cultural\.plan$/, work: [[/./, "your route", "tu recorrido"]] },
    "ai-signals": null,   // the page keeps nothing of its own in the browser
    "cena-resuelta": { keys: /^cena-resuelta\.v1$/, work: [[/./, "your dinners", "tus cenas"]] },
    "noche-de-los-museos": { keys: /^ndlm2026-[\w-]+$/, work: [[/^ndlm2026-(?:plan|saved)/, "your walk", "tu recorrido"]] },
  };
  // One old page can hold the work of a second project: the kit had the job board for a while.
  const ALSO = { "ai-coach-kit": ["job-funnel"] };
  const MOST = 5e6;
  // Nothing is in it, or only the example that the page starts with.
  const empty = (v) => !v || /^(?:null|false|0|\{\}|\[\]|"")$/.test(v) || /^\{.*"sample":true/.test(v);
  const isMap = (o) => Boolean(o) && typeof o === "object" && !Array.isArray(o);
  const reads = (text) => { try { return isMap(JSON.parse(text)); } catch (e) { return false; } };

  // The part of a store that belongs to a project. A store is { name: text }.
  function own(id, store) {
    const p = LIST[id];
    return p ? Object.fromEntries(Object.entries(store).filter(([k, v]) => typeof v === "string" && p.keys.test(k) && !p.skip?.test(k) && (!p.json?.test(k) || reads(v)))) : {};
  }
  // The work in it, in words. An empty list means that nothing is lost when it stays behind.
  const says = (id, store, lang) => (LIST[id]?.work || []).filter(([sign]) => Object.entries(own(id, store)).some(([k, v]) => sign.test(k) && !empty(v))).map(([, en, es]) => (lang === "es" ? es : en));
  // What an old page takes along: { id: store } for each project with some work in it.
  const collect = (id, store) => Object.fromEntries([id, ...(ALSO[id] || [])].filter((x) => says(x, store).length).map((x) => [x, own(x, store)]));
  const pack = (saved, day) => JSON.stringify({ app: "portfolio-progress", v: 1, day, saved });
  // What a person brings, or null when any part of it is not what an old page made. The Job Funnel's own file counts too.
  function unpack(text) {
    let f = null;
    try { f = String(text).length <= MOST ? JSON.parse(String(text).trim()) : null; } catch (e) { return null; }
    // An older backup of the kit has one plan. The other plans here stay.
    if (isMap(f) && f.kit === "ai-coach-kit-backup" && isMap(f.stores) && /^(?:ai|atl|fdpm|safety|aen)$/.test(f.goal)) {
      const names = Object.keys(f.stores).map((k) => [`rs2.${f.goal === "ai" || /^(?:change|first90)$/.test(k) ? "" : f.goal + "-"}${k}`, f.stores[k]]);
      return names.length && names.every(([k, v]) => KIT.test(k) && isMap(v)) ? { "ai-coach-kit": { store: { "rs2.goal": f.goal, ...Object.fromEntries(names.map(([k, v]) => [k, JSON.stringify(v)])) }, only: true } } : null;
    }
    if (isMap(f) && f.app === "job-funnel" && isMap(f.store)) return { "job-funnel": { file: String(text).trim() } };
    if (!isMap(f) || f.app !== "portfolio-progress" || f.v !== 1 || !isMap(f.saved)) return null;
    f.saved = Object.fromEntries(Object.entries(f.saved).map(([id, store]) => [idOf(id), store]));
    const ids = Object.keys(f.saved);
    if (!ids.length || ids.some((id) => !Object.hasOwn(LIST, id) || !LIST[id] || !isMap(f.saved[id]) || !Object.keys(f.saved[id]).length)) return null;
    if (ids.some((id) => Object.keys(own(id, f.saved[id])).length !== Object.keys(f.saved[id]).length)) return null;
    // The Job Funnel reads its own kind of file, which also knows how to meet a copy in the account.
    return Object.fromEntries(ids.map((id) => [id, id === "job-funnel" ? { file: JSON.stringify({ app: "job-funnel", v: 1, at: String(f.day || ""), store: f.saved[id], docs: {} }) } : { store: f.saved[id] }]));
  }
  const fresh = (id, store) => (LIST[id].fresh || ((s) => s))(store);
  const inAccount = (id, name) => LIST[id]?.account?.(name) || null;
  return { LIST, storeOf, idOf, own, says, collect, pack, unpack, fresh, inAccount };
})();
if (typeof module !== "undefined") module.exports = SAVED;
