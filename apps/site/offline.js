/* In the survival guide on the site. It asks the worker (offline-worker.js) to keep the guide in the language that shows, and says so in "About
   this guide" only after the worker found each file, with the same text as this page. A browser with no worker, or with no space, shows nothing.
   When this page is the copy itself, the worker writes its day into the address of this script, and each view of the guide says it. */
(function () {
  const sw = navigator.serviceWorker, es = /^es/.test(document.documentElement.lang), { src, dataset: { guide } } = document.currentScript, from = new URL("sw.js", src);
  const copy = new URL(src).searchParams.get("copy"), instead = new URL(location.href).searchParams.get("instead");

  if (copy !== null || instead) {
    const at = new Date(copy || NaN), day = isNaN(at) ? "" : at.toLocaleDateString(es ? "es-AR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
    const said = [];
    if (copy !== null) said.push(es
      ? `Esta es la copia que este navegador guardó${day && ` el ${day}`}, porque el sitio no respondió. Le puede faltar una corrección. Cuando haya conexión, volvé a cargar la página.`
      : `This is the copy that this browser saved${day && ` on ${day}`}, because the site did not answer. It can lack a correction. When there is a connection, load the page again.`);
    // The person asked for the other language, so the last sentence is in that one.
    if (instead) said.push(es ? "La versión en inglés no está guardada." : "The Spanish version is not saved.");
    const last = instead && Object.assign(document.createElement("span"), es ? { lang: "en", textContent: "The English version is not saved in this browser." } : { lang: "es", textContent: "La versión en español no está guardada en este navegador." });
    const line = (gap) => {
      const p = document.createElement("p");
      p.className = "copied";
      p.style.cssText = `margin:${gap};padding:10px 14px;max-width:70ch;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);font-size:15px;line-height:1.45;text-align:left`;
      p.append(said.join(" "), ...(last ? [" ", last.cloneNode(true)] : []));
      return p;
    };
    // In the flow of each view, after the emergency button, and at the foot of the emergency panel. So it covers nothing, and neither of them moves.
    document.querySelector("#home .hrow")?.after(line("12px 0 0"));
    document.querySelector("#vhead .wrap")?.append(line("14px 0 0"));
    document.querySelector("#libM .libMbar")?.after(line("10px 12px"));
    document.querySelector("#sos .wrap")?.append(line("22px 0 0"));
  }

  if (!sw) return;
  const kept = document.createElement("li");
  kept.id = "kept";
  kept.textContent = es
    ? "La guía quedó guardada en este navegador: se abre en esta misma dirección aunque no haya conexión. El navegador puede borrarla si pasás mucho tiempo sin abrirla."
    : "The guide is saved in this browser: it opens at this same address without a connection. The browser can delete it if you do not open it for a long time.";
  let last = 0;
  async function ask() {
    const mine = ++last, { active } = await sw.ready, { port1, port2 } = new MessageChannel();
    port1.onmessage = ({ data }) => { if (mine !== last) return; if (data === true) document.querySelector("#sobre .aboutIn ul").append(kept); else kept.remove(); };
    active.postMessage({ keep: es ? "es" : "en", shows: guide }, [port2]);
  }
  const start = () => sw.register(from).then(ask).catch(() => { /* the browser allows none here */ });
  sw.addEventListener("controllerchange", ask);   // a new publish has its own copy
  // The guide itself comes first.
  if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
})();
