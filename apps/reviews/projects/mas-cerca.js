/* Where the ratings box goes in Vaivén. The source of Vaivén does not know about ratings, so this file watches its screens.
   - The first screen of a tool gets one closed line at its end, "Reseñas".
   - After a tool ends, the first screen of the kit asks once for stars, in one row that a person can ignore.
   - Ocho minutos and Hace mucho never ask: a person may have just talked about something that hurts.
   - "Más herramientas" lists the reviews of all twelve, so the 36 questions have a place too. */
/* global Reviews */
Reviews.ready.then(() => {
  const QUIET = ["ocho", "hace"];
  const stage = document.getElementById("stage");
  const at = () => location.hash.slice(1);
  const KEPT = `reviews-names-${document.documentElement.lang}`;
  let names = {};   // the names as the page shows them, in its language. A reload can start on a screen that has only some of them.
  try { names = JSON.parse(sessionStorage.getItem(KEPT)) || {}; } catch (e) { /* the browser keeps nothing */ }
  let from = at(), pressed = "";   // the screen before this one, and the tool whose last button was just pressed

  const learn = () => {
    for (const b of stage.querySelectorAll("[data-open] b")) names[b.closest("[data-open]").dataset.open] = b.textContent;
    try { sessionStorage.setItem(KEPT, JSON.stringify(names)); } catch (e) { /* the same */ }
  };
  // The 36 questions forget the place only when a pair closes them at the end.
  const ended36 = () => { try { const o = JSON.parse(localStorage.getItem("mas-cerca-36")); return o.p === 0 && !o.r; } catch (e) { return false; } };

  function place() {
    const view = at();
    learn();
    if (!view) {
      const done = from === "preguntas" && ended36() ? "preguntas" : pressed;
      if (done && names[done] && !QUIET.includes(done)) Reviews.ask(done, names[done], (box) => stage.querySelector("h1").after(box));
    } else if (view === "mas") Reviews.list(names, (box) => stage.append(box));
    else if (stage.querySelector("details") && !stage.querySelector(".breath")) {
      const name = document.getElementById("where").textContent;
      names[view] = name;
      Reviews.about(view, name, (box) => stage.append(box));
    }
    from = view; pressed = "";
  }

  // The button at the foot leads to the first screen only when a tool ends. Any other screen after it clears the mark.
  document.getElementById("next").addEventListener("click", () => { pressed = at(); }, true);
  // The 36 questions run in a frame, and the screen behind it does not change.
  addEventListener("hashchange", () => { if (at() === "preguntas") from = "preguntas"; });
  new MutationObserver((list) => {
    if (list.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && !n.classList.contains("reviews")))) place();
  }).observe(stage, { childList: true });
  place();
});
