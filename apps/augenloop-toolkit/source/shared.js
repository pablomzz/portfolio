/* What each page of the toolkit shares. It runs first. claude.ai refuses confirm(), print() and a normal download inside a page. */
(function () {
  var root = document.documentElement, framed = window !== window.parent;
  var tool = (location.pathname.match(/\/tools\/([\w-]+\.html)$/) || [])[1];

  /* ---- buttons that print hide inside another page, where print() does nothing ---- */
  if (framed) root.classList.add("framed");

  /* ---- after a change of language the project starts at the menu: go on to the tool that was open ---- */
  try {
    var KEY = "al-open", was = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (tool) sessionStorage.setItem(KEY, JSON.stringify({ tool: tool, lang: root.lang }));
    else {
      sessionStorage.removeItem(KEY);
      if (was && was.lang !== root.lang) location.replace("tools/" + was.tool);
    }
  } catch (e) { /* the browser keeps nothing here */ }

  /* ---- confirm(): a question in the page. The first press shows it and stops. After an answer the same button is pressed
     again, and confirm() gives that answer. ---- */
  var answers = null;
  window.confirm = function (text) {
    if (answers && Object.prototype.hasOwnProperty.call(answers, text)) return answers[text];
    var event = window.event, button = event && event.target && event.target.closest && event.target.closest("button,a,label,input");
    if (!button) return false;
    var known = answers || {}, box = document.createElement("dialog"), p = document.createElement("p"), row = document.createElement("div");
    box.className = "ask"; p.id = "ask-text"; p.textContent = text; box.setAttribute("aria-labelledby", p.id); box.append(p, row);
    // The answer says what it does, with the words of the button. "Cancel" has the focus, so Enter twice deletes nothing.
    var words = (button.tagName === "BUTTON" && button.textContent.trim()) || "";
    var say = function (label, yes) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = label; if (yes) b.className = "ask-main"; else b.autofocus = true;
      b.onclick = function () { box.close(); known[text] = yes; answers = known; try { button.click(); } finally { answers = null; } };
      row.append(b);
    };
    say(/^[\wÀ-ÿ].{2,30}$/.test(words) ? words : "Yes", true); say("Cancel", false);
    box.addEventListener("close", function () { box.remove(); });
    document.body.append(box); box.showModal();
    throw new Asked();
  };
  function Asked() { this.message = "waiting for an answer"; }
  window.addEventListener("error", function (e) { if (e.error instanceof Asked) { e.preventDefault(); e.stopImmediatePropagation(); } });

  /* ---- a drawing gets smaller on a phone, and its words do not: 12 px on the screen at least. The one-pager is a sheet to print. ---- */
  var due = 0;
  function readable() {
    due = 0;
    document.querySelectorAll('svg[role="img"] text').forEach(function (t) {
      var m = t.ownerSVGElement.getScreenCTM();
      if (!m || !m.a || t.closest("#out.slide,#radar")) return;
      t.style.fontSize = "";
      var size = parseFloat(getComputedStyle(t).fontSize);
      if (size * m.a < 11.8) t.style.fontSize = Math.min(size * 2.2, 12 / m.a).toFixed(1) + "px";
    });
  }
  function soon() { if (!due) due = requestAnimationFrame(readable); }
  document.addEventListener("DOMContentLoaded", function () { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); soon(); });
  window.addEventListener("resize", soon);

  /* ---- a file goes through claude.ai's own downloads, where the page has them ---- */
  var part = null;
  function downloads() {
    if (!part) try { part = window.claude && window.claude.use ? window.claude.use("downloads") : Promise.resolve(null); } catch (e) { part = Promise.resolve(null); }
    return part;
  }
  function save(a) {
    var name = a.getAttribute("download") || "export.txt", href = a.href;
    return downloads().then(function (d) {
      if (!d) return false;
      return fetch(href).then(function (r) { return r.blob(); }).then(function (b) { return d.save({ filename: name, data: b }); })
        .then(function () { return true; }, function (e) { if (e && e.code !== "declined") console.warn("download:", e); return true; });
    });
  }
  var revoke = URL.revokeObjectURL.bind(URL), click = HTMLAnchorElement.prototype.click;
  URL.revokeObjectURL = function (u) { setTimeout(function () { revoke(u); }, 60000); };
  HTMLAnchorElement.prototype.click = function () {
    var a = this;
    if (!a.hasAttribute("download") || !a.href) return click.call(a);
    save(a).then(function (ok) { if (!ok) click.call(a); });
  };
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[download]");
    if (!a || a.passes) return;
    e.preventDefault(); e.stopPropagation();
    save(a).then(function (ok) { if (!ok) { a.passes = true; click.call(a); a.passes = false; } });
  }, true);
})();
