/* Where the boxes go in AI Adoption Signals: a like and a comment in each story. */
/* global Reviews */
Reviews.ready.then(() => {
  Reviews.kept((box) => document.getElementById("list").before(box));
  for (const slot of document.querySelectorAll("[data-story]")) Reviews.story(slot.dataset.story, slot.dataset.name, (box) => slot.append(box));
});
