/* In the survival guide on the site: asks the worker (offline-worker.js) to keep the guide in the language that shows, and says so in "About this
   guide" only after the worker found each file. A browser with no worker, or with no space, shows nothing, and the guide works as before. */
(function () {
  const sw = navigator.serviceWorker, es = /^es/.test(document.documentElement.lang), from = new URL("sw.js", document.currentScript.src);
  if (!sw) return;
  const line = document.createElement("li");
  line.id = "kept";
  line.textContent = es
    ? "La guía quedó guardada en este navegador: se abre en esta misma dirección aunque no haya conexión. El navegador puede borrarla si pasás mucho tiempo sin abrirla."
    : "The guide is saved in this browser: it opens at this same address without a connection. The browser can delete it if you do not open it for a long time.";
  let last = 0;
  async function ask() {
    const mine = ++last, { active } = await sw.ready, { port1, port2 } = new MessageChannel();
    port1.onmessage = ({ data }) => { if (mine !== last) return; if (data === true) document.querySelector("#sobre .aboutIn ul").append(line); else line.remove(); };
    active.postMessage({ keep: es ? "es" : "en" }, [port2]);
  }
  const start = () => sw.register(from).then(ask).catch(() => { /* the browser allows none here */ });
  sw.addEventListener("controllerchange", ask);   // a new publish has its own copy
  // The guide itself comes first.
  if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
})();
