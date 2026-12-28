/* Where the ratings box goes in Clarita la Cuenta: one closed line above the foot. After a person sends or copies the summary, the bill is done,
   and the page asks once, under that card. */
/* global Reviews */
Reviews.ready.then(() => {
  const NAME = "Clarita la Cuenta", foot = document.querySelector("footer"), results = document.getElementById("results");
  Reviews.about("cuenta", NAME, (box) => foot.before(box));
  results.addEventListener("click", (e) => {
    const b = e.target.closest('a[href*="wa.me"], [data-act="copy"]');
    if (!b || (b.dataset.act && !b.dataset.text.includes("\n"))) return;   // the summary has many lines, and an alias has one
    setTimeout(() => Reviews.ask("cuenta", NAME, (box) => results.after(box)), 600);   // after the page wrote its own answer
  });
});
