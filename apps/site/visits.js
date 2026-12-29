/* Counts a visit to the site and to each project, once a day for each connection and browser. No cookie, and nothing saved in the browser.
   The rules are in apps/reviews/visits.sql. The page works the same when nobody answers. An automated browser does not count.
   From 100 visits on, the database tells the total, and the foot of the front page shows it. */
(function () {
  const { url, key, here } = document.currentScript.dataset, mine = here.split(" "), done = new Set();
  if (navigator.webdriver) return;
  async function count(project) {
    if (done.has(project)) return;
    done.add(project);
    try {
      const r = await fetch(`${url}/rest/v1/rpc/count_visit`, { method: "POST", headers: { apikey: key, "content-type": "application/json" }, body: JSON.stringify({ p_project: project }), keepalive: true, signal: AbortSignal.timeout?.(10000) });
      const { total } = await r.json();
      if (Number.isInteger(total)) show(total);
    } catch (e) { /* no count today */ }
  }
  function show(total) {
    const foot = document.querySelector("footer .fine");
    if (!foot || foot.querySelector(".visits")) return;
    const span = Object.assign(document.createElement("span"), { className: "visits" });
    span.dataset.en = `${total.toLocaleString("en-US")} visits`; span.dataset.es = `${total.toLocaleString("es-AR", { useGrouping: "always" })} visitas`;   // the page changes its language by these two
    span.textContent = span.dataset[document.documentElement.lang.slice(0, 2)] || span.dataset.en;
    foot.append(" ", span);
  }
  // A project that opens here has its own address. One that opens on claude.ai counts when a person presses its button.
  // The page reads its address in the same way.
  const opened = () => { const id = /^#\/?((?:(?!--)[\w-])+)/.exec(location.hash)?.[1].toLowerCase(); if (mine.includes(id)) count(id); };
  const start = () => {
    if (document.visibilityState !== "visible") return;   // a page that a browser loads in advance is no visit
    document.removeEventListener("visibilitychange", start);
    count("site"); opened(); addEventListener("hashchange", opened);
  };
  document.addEventListener("visibilitychange", start); start();
  for (const kind of ["click", "auxclick"]) document.addEventListener(kind, (e) => {
    const id = e.button < 2 && e.target.closest?.('a[href^="https://claude.ai/artifact/"]')?.hash.slice(1).replace(/^site--/, "").split("--")[0];
    if (id && !mine.includes(id)) count(id);
  }, true);
})();
