/* Where the ratings box goes in Tanteo: the end of a game asks once, and the first screen has one closed line at its end.
   The page writes its whole screen again after each press, so the box comes back with it. */
/* global Reviews */
Reviews.ready.then(() => {
  const app = document.getElementById("app");
  function place() {
    if (app.querySelector(".reviews")) return;
    const screen = document.body.dataset.screen;
    if (screen === "recap") Reviews.ask("tanteo", "Tanteo", (box) => app.querySelector(".bye").before(box));
    if (screen === "welcome") Reviews.about("tanteo", "Tanteo", (box) => app.append(box));
  }
  new MutationObserver(place).observe(app, { childList: true });
  place();
});
