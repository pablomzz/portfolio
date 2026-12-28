/* Where the ratings box goes in the AugenLoop Toolkit: one closed line above the foot of each tool, and the list of all of them on the menu.
   Nothing asks, because a person works in a tool with a team, and no moment says that it is done. */
/* global Reviews */
Reviews.ready.then(() => {
  const foot = document.querySelector("footer"), tool = location.pathname.match(/\/tools\/([\w-]+)\.html$/)?.[1];
  if (tool) return Reviews.about(tool, document.querySelector("h1").textContent.trim(), (box) => foot.before(box));
  const names = {};
  for (const a of document.querySelectorAll('#map a[href^="tools/"]')) names[a.getAttribute("href").match(/([\w-]+)\.html/)[1]] = a.firstChild.textContent.replace("→", "").trim();
  return Reviews.list(names, (box) => foot.before(box));
});
