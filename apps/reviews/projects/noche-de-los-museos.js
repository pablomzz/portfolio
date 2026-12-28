/* Where the ratings box goes in Noche de los Museos: one closed line at the end of the tab "Más". The page writes the tab again when it opens. */
/* global Reviews */
Reviews.ready.then(() => {
  const es = /^es/.test(document.documentElement.lang), view = document.getElementById("view");
  const place = () => {
    const open = document.getElementById("tab-google-maps").getAttribute("aria-selected") === "true", detail = view.querySelector(".detail");
    if (open && detail && !view.querySelector(".reviews")) Reviews.about("mapa", es ? "este mapa" : "this map", (box) => detail.append(box));
  };
  new MutationObserver(place).observe(view, { childList: true });
  place();
});
