(function () {
  /* What each page of the toolkit shares. It runs first. claude.ai refuses confirm(), print() and a normal download inside a page. */
  var root = document.documentElement, framed = window !== window.parent;
  var tool = (location.pathname.match(/\/tools\/([\w-]+\.html)$/) || [])[1];

  /* ---- buttons that print hide inside another page, where print() does nothing ---- */
  if (framed) root.classList.add("framed");

  /* ---- a tool that stops while it opens, because what it saved here is damaged, would stop each time. It says so, and the
     person can keep a file of what was saved and start the tool again. ---- */
  var read = {}, opening = true;
  try {
    var store = window.localStorage, seen = new Proxy(store, {
      get: function (s, k) {
        if (k === "getItem") return function (name) { var v = s.getItem(name); if (opening && v !== null) read[name] = v; return v; };
        var v = Reflect.get(s, k, s); return typeof v === "function" ? v.bind(s) : v;
      },
      set: function (s, k, v) { s[k] = v; return true; }
    });
    Object.defineProperty(window, "localStorage", { configurable: true, get: function () { return seen; } });
  } catch (e) { /* the browser keeps nothing here */ }
  window.addEventListener("load", function () { setTimeout(function () { opening = false; }, 0); });
  function damaged() {
    if (document.getElementById("al-damaged") || !document.body) return;
    var box = document.createElement("div"), p = document.createElement("p"), keep = document.createElement("a"), again = document.createElement("button");
    box.id = "al-damaged"; box.className = "damaged"; box.setAttribute("role", "alert");
    p.textContent = "This tool cannot open what it saved in this browser.";
    keep.textContent = "Download what it saved"; keep.download = "saved.json"; keep.href = "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(read, null, 1));
    again.type = "button"; again.textContent = "Clear it and start again";
    again.onclick = function () { opening = false; Object.keys(read).forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { /* the same */ } }); location.reload(); };
    box.append(p, keep, again); document.body.prepend(box);
  }

  /* ---- after a change of language the project starts at the menu: go on to the tool that was open ---- */
  function goOn(was) { return was && was.lang !== root.lang && /^[\w-]+\.html$/.test(was.tool) ? "tools/" + was.tool : ""; }
  try {
    var KEY = "al-open", was = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (tool) sessionStorage.setItem(KEY, JSON.stringify({ tool: tool, lang: root.lang }));
    else {
      sessionStorage.removeItem(KEY);
      if (goOn(was)) location.replace(goOn(was));
    }
  } catch (e) { /* the browser keeps nothing here */ }

  /* ---- confirm(): a question in the page. The first press shows it and stops. After an answer the same button is pressed
     again, and confirm() gives that answer. A form waits too: its event names the form, and the button is the submitter. ---- */
  var answers = null;
  window.confirm = function (text) {
    if (answers && Object.prototype.hasOwnProperty.call(answers, text)) return answers[text];
    var event = window.event, target = event && event.target, form = event && event.type === "submit" ? target : null;
    var button = form ? event.submitter : target && target.closest && target.closest("button,a,label,input");
    if (!button && !form) throw new Error("confirm() needs a button or a form: " + text);
    if (form) event.preventDefault();
    var known = answers || {}, box = document.createElement("dialog"), p = document.createElement("p"), row = document.createElement("div");
    box.className = "ask"; p.id = "ask-text"; p.textContent = text; box.setAttribute("aria-labelledby", p.id); box.append(p, row);
    // The answer says what it does, with the words of the button. "Cancel" has the focus, so Enter twice deletes nothing.
    var words = (button && button.tagName === "BUTTON" && button.textContent.trim()) || "";
    var say = function (label, yes) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = label; if (yes) b.className = "ask-main"; else b.autofocus = true;
      b.onclick = function () { box.close(); known[text] = yes; answers = known; try { if (button) button.click(); else form.requestSubmit(); } finally { answers = null; } };
      row.append(b);
    };
    say(/^[\wÀ-ÿ].{2,30}$/.test(words) ? words : "Yes", true); say("Cancel", false);
    box.addEventListener("close", function () { box.remove(); });
    document.body.append(box); box.showModal();
    throw new Asked();
  };
  function Asked() { this.asked = true; this.message = "waiting for an answer"; }
  window.addEventListener("error", function (e) { if (e.error instanceof Asked) { e.preventDefault(); e.stopImmediatePropagation(); } else if (opening && e.error && Object.keys(read).length) damaged(); });

  /* ---- a box for a number with decimals. A browser in English drops the comma of 4,5 and gives 45, so the box takes text and
     gives the tool the number. ---- */
  function readNumber(text) {
    var t = String(text).trim().replace(/\s/g, "").replace(/[.,]$/, ""), comma = t.lastIndexOf(","), point = t.lastIndexOf(".");
    if (!t) return null;
    if (comma > -1 && point > -1) t = comma > point ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
    else if (/^-?[1-9]\d{0,2}(,\d{3}){2,}$/.test(t)) t = t.replace(/,/g, "");
    else if (!/^-?[1-9]\d{0,2},\d{3}$/.test(t)) t = t.replace(",", ".");   // 1,200 can be 1200 or 1.2
    return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? parseFloat(t) : NaN;
  }
  window.readNumber = readNumber;
  function decimals(box) {
    box.querySelectorAll('input[type="number"][step="any"],input[type="number"][step*="."]').forEach(function (i) {
      var own = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), unclear = function () { return Number.isNaN(readNumber(own.get.call(i))); };
      i.type = "text"; i.inputMode = "decimal"; i.autocomplete = "off";
      Object.defineProperty(i, "value", { configurable: true, get: function () { var n = readNumber(own.get.call(i)); return n === null || Number.isNaN(n) ? "" : String(n); }, set: function (v) { own.set.call(i, v); } });
      i.addEventListener("input", function () { i.setCustomValidity(unclear() ? "Write a number such as 4.5 or 1200." : ""); });
      i.addEventListener("change", function () { if (i.isConnected && unclear()) i.reportValidity(); });
    });
  }
  new MutationObserver(function (list) { if (list.some(function (m) { return m.addedNodes.length; })) decimals(document); }).observe(root, { childList: true, subtree: true });

  /* ---- what a person pastes stays in the browser, without the columns that name people ---- */
  var PEOPLE = /(^|_)(author|assignee|reporter|creator|committer|user|username|login|e_?mail|reviewers?|autora?|asignad[oa]|responsable|informador|creador|revisor|usuario|correo)(_(name|login|email|id))?$|_by$|^(name|full_name|nombre|owner)$/;
  window.withoutPeople = function (csv) {
    var first = (/[^\r\n]+/.exec(csv) || [""])[0], mark = [",", ";", "\t"].sort(function (a, b) { return first.split(b).length - first.split(a).length; })[0];
    var rows = [[]], cell = "", quoted = false;
    for (var n = 0; n < csv.length; n++) {
      var c = csv[n];
      // a quote mark opens a cell only at its start, so 5" stays in its own cell
      if (quoted && c === '"' && csv[n + 1] === '"') { cell += '""'; n++; continue; }
      if (c === '"' && (quoted || !cell)) quoted = !quoted;
      if (!quoted && c === mark) { rows[rows.length - 1].push(cell); cell = ""; }
      else if (!quoted && c === "\n") { rows[rows.length - 1].push(cell.replace(/\r$/, "")); cell = ""; rows.push([]); }
      else cell += c;
    }
    rows[rows.length - 1].push(cell);
    var head = rows.filter(function (r) { return r.join("").trim(); })[0] || [], out = head.map(function (h) { return PEOPLE.test(h.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")); });
    if (out.indexOf(true) < 0) return csv;
    // with a row that does not fit, nobody knows where the names are, so nothing is saved
    if (rows.some(function (r) { return r.join("").trim() && r.length !== head.length; })) return "";
    return rows.map(function (r) { return r.filter(function (_, i) { return !out[i]; }).join(mark); }).join("\n");
  };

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
