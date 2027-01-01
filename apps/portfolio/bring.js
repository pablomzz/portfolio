/* The view #progress of the portfolio. It takes in what an old page made (moved/page.html) or what copy() made at the other
   address, and nothing else (SAVED.unpack).
   - What is here already is never lost: before a replace, the page keeps a copy of it, and a button brings it back.
   - All of a project's names change together, or none does.
   - An open project is closed first, because it would save its own copy over the new one. */
/* global SAVED */
function takesProgress({ $, language, nameOf, close }) {
  const t = (en, es) => (language() === "es" ? es : en), BEFORE = "portfolio/before/";
  const names = (id) => nameOf(id), soon = (p, ms) => Promise.race([p, new Promise((ok, no) => setTimeout(() => no(new Error("slow")), ms))]);
  let last = () => "", waiting = null, brought = new Map();
  const say = (en, es) => { last = () => t(en(), es()); $("#bring-say").textContent = last(); };
  const says = (id, store) => SAVED.says(id, store, language()).join(", ");

  const at = (id) => SAVED.storeOf(id) + "/";   // where the browser has it
  function stored(id) {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(at(id))) out[k.slice(at(id).length)] = localStorage.getItem(k); }
    return out;
  }
  // What the portfolio has of a project: in this browser, and in the person's own part of claude.ai when that is newer.
  async function here(id) {
    const store = stored(id);
    if (!SAVED.LIST[id].account || !window.claude?.use) return store;
    // No database, or no account, is an answer. An error is none: then the view changes nothing (look).
    const db = await soon(window.claude.use("db"), 8000), user = db && await soon(window.claude.use("user"), 8000), me = user && await soon(user.id(), 8000);
    if (!me) return store;
    const list = await soon(db.collection(`data/users/${me}/${SAVED.storeOf(id)}/own`).get(), 12000);
    for (const d of list.docs) {
      const k = SAVED.inAccount(id, d.id), data = d.data();
      if (!k || !data) continue;
      let when = 0; try { when = JSON.parse(store[k] || "{}").at || 0; } catch (e) { /* a damaged copy is older */ }
      if (store[k + ".dirty"] !== "1" && when <= (data.at || 0)) store[k] = JSON.stringify(data);
    }
    return store;
  }
  // The new names go in and the old ones leave, or everything is as it was. It says if it worked.
  function swap(id, store) {
    const was = stored(id), fill = (o) => { Object.keys(stored(id)).forEach((k) => localStorage.removeItem(at(id) + k)); for (const [k, v] of Object.entries(o)) localStorage.setItem(at(id) + k, v); };
    // A name that the project does not list, such as the language that a person chose here, stays.
    const stays = Object.fromEntries(Object.entries(was).filter(([k]) => !(k in SAVED.own(id, was)) && !k.endsWith(".dirty")));
    try { fill({ ...stays, ...store }); return true; } catch (e) { try { fill(was); } catch (x) { /* it fitted before */ } return false; }
  }
  async function put(parts) {
    for (const id of Object.keys(parts)) close(id);
    await new Promise((ok) => setTimeout(ok, 300));
    const done = [], full = [];
    for (const [id, part] of Object.entries(parts)) {
      if (part.file) { brought.set(id, part.file); done.push(id); continue; }
      const now = SAVED.own(id, part.here);
      let kept = true;
      if (SAVED.says(id, now).length) try { localStorage.setItem(BEFORE + SAVED.storeOf(id), JSON.stringify(now)); } catch (e) { kept = false; }
      if (kept && swap(id, SAVED.fresh(id, part.only ? { ...now, ...part.store } : part.store))) done.push(id); else full.push(id);
    }
    $("#bring-text").value = "";
    const of = (list) => list.map(names).join(", ");
    if (full.length) say(() => `This browser has no room for ${of(full)}. Nothing changed there, and the other page still has it.`, () => `En este navegador no hay lugar para ${of(full)}. Ahí no cambió nada, y la otra página todavía lo tiene.`);
    else if (brought.size && done.includes("job-funnel")) say(() => `Open ${names("job-funnel")} from here, and it loads your board.${done.length > 1 ? ` The rest is here: ${of(done.filter((x) => x !== "job-funnel"))}.` : ""}`, () => `Abrí ${names("job-funnel")} desde acá, y carga tu tablero.${done.length > 1 ? ` Lo demás ya está acá: ${of(done.filter((x) => x !== "job-funnel"))}.` : ""}`);
    else say(() => `It is here: ${of(done)}. Open it and go on.`, () => `Ya está acá: ${of(done)}. Abrilo y seguí.`);
    links(done);
    undo();
  }
  function links(ids) {
    $("#bring-open").replaceChildren(...ids.map((id) => { const a = document.createElement("a"); a.href = "#" + id; a.textContent = `${t("Open", "Abrir")} ${names(id)}`; return a; }));
  }
  // One button for each project that had something before. A second press brings the new one back.
  function undo() {
    const ids = Object.keys(SAVED.LIST).filter((id) => { try { return localStorage.getItem(BEFORE + SAVED.storeOf(id)) !== null; } catch (e) { return false; } });
    $("#bring-undo").replaceChildren(...ids.map((id) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = t(`Bring back what ${names(id)} had before`, `Recuperar lo que había antes en ${names(id)}`);
      b.onclick = async () => { let store = null; try { store = JSON.parse(localStorage.getItem(BEFORE + SAVED.storeOf(id))); } catch (e) { /* damaged: it stays where it is */ } if (store) await look({ [id]: { store } }, true); };
      return b;
    }));
  }
  const ask = (on) => { $("#bring-ask").hidden = !on; if (on) $("#bring-no").focus(); };
  async function look(parts, sure) {
    waiting = null; ask(false); links([]);
    say(() => "Looking at what is here…", () => "Mirando lo que hay acá…");
    try { for (const [id, part] of Object.entries(parts)) if (!part.file) part.here = await here(id); } catch (e) {
      return say(() => "Your account did not answer, so nothing changed. Try again.", () => "Tu cuenta no contestó, así que no cambió nada. Probá otra vez.");
    }
    const both = Object.entries(parts).filter(([id, p]) => !p.file && SAVED.says(id, p.here).length);
    if (!both.length || sure) return put(parts);
    waiting = parts;
    say(() => `${both.map(([id, p]) => `${names(id)} already has something here: ${says(id, p.here)}.`).join(" ")} Do you want to put the other one in its place? A copy of this one stays, and you can bring it back.`,
      () => `${both.map(([id, p]) => `${names(id)} ya tiene algo acá: ${says(id, p.here)}.`).join(" ")} ¿Querés poner lo otro en su lugar? Queda una copia de lo que hay, y la podés recuperar.`);
    ask(true);
  }
  function take(text) {
    if (!text.trim()) { links([]); ask(false); say(() => "The box is empty. Copy your work on the other page first.", () => "El cuadro está vacío. Primero copiá lo tuyo en la otra página."); return $("#bring-text").focus(); }
    const parts = SAVED.unpack(text);
    if (!parts) { links([]); ask(false); return say(() => "This is not a whole copy, so nothing changed. Copy it again, from the start to the end.", () => "Esto no es una copia entera, así que no cambió nada. Copialo otra vez, de principio a fin."); }
    return look(parts, false);
  }
  $("#bring-take").onclick = () => take($("#bring-text").value);
  $("#bring-file").onchange = async (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) take(f.size <= 2e7 ? await f.text() : "too long"); };
  $("#bring-yes").onclick = () => { const parts = waiting; waiting = null; ask(false); if (parts) put(parts); };
  $("#bring-no").onclick = () => { waiting = null; ask(false); say(() => "Nothing changed. The other page still has your work.", () => "No cambió nada. La otra página todavía tiene lo tuyo."); $("#bring-text").focus(); };
  return {
    // After a change of language, and each time the view opens.
    show() { $("#bring-say").textContent = last(); undo(); },
    // A project that reads its own file asks for it once, when it starts (inside.js).
    give(id) { const text = brought.get(id) || null; brought.delete(id); return text; },
    // All that a project saved, in this browser and in the account, in the text that take() takes. It fails when the account does not answer, because a copy with a hole looks whole.
    async copy(id) { return SAVED.pack({ [id]: SAVED.own(id, await here(id)) }, new Date().toISOString().slice(0, 10)); },
  };
}
if (typeof module !== "undefined") module.exports = takesProgress;
