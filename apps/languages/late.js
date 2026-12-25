/* Words that the scripts of this page also use as names. They change on the screen only, never in a field that a person fills in. */
{
  const texts = {/*texts*/};
  const skip = "script,style,textarea,input,[contenteditable],[data-own],#paperwrap";
  const starts = Object.keys(texts).filter((t) => t.endsWith("*")).map((t) => [t.slice(0, -1), texts[t].slice(0, -1)]);
  const find = (t) => { if (Object.hasOwn(texts, t)) return texts[t]; const s = starts.find(([a]) => t.length > a.length && t.startsWith(a)); if (s) return s[1] + t.slice(s[0].length); const y = t.match(/^(\d+\+ )(.+)$/); if (y && Object.hasOwn(texts, y[2])) return y[1] + texts[y[2]]; const n = t.match(/^(.+)( \(\d+\))$/); return n && Object.hasOwn(texts, n[1]) ? texts[n[1]] + n[2] : undefined; };
  // "Training, Python": each word by itself, in the two places that list the words of a job.
  const list = (t) => t.split(/(, | · ?)/).map((p) => find(p) ?? p).join("");
  const one = (n) => {
    if (n.nodeType === 3) { const t = n.data.trim(), p = n.parentElement, to = t && p && (find(t) || (p.matches(".why,.kv,[data-list]") && list(t))); if (to && to !== t && !p.closest(skip)) n.data = n.data.replace(t, () => to); return; }
    if (n.nodeType !== 1 || n.matches(skip)) return;
    if (n.matches("datalist>option") && find(n.value)) n.label = find(n.value);
    for (const a of ["aria-label", "title", "placeholder"]) { const t = n.getAttribute(a), to = t && find(t); if (to) n.setAttribute(a, to); }
    n.childNodes.forEach(one);
  };
  if (Object.keys(texts).length) {
    new MutationObserver((all) => all.forEach((m) => (m.type === "childList" ? m.addedNodes.forEach(one) : one(m.target))))
      .observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["aria-label", "title", "placeholder"] });
  }
}
