/* Where the ratings box goes in the survival guide: only at the end of "About this guide". Nothing asks, and no line shows on a page that a
   person may open in an emergency. It takes stars and no comment, because a wrong tip about a wound or a gas leak can hurt someone. */
/* global Reviews */
Reviews.ready.then(() => {
  const es = /^es/.test(document.documentElement.lang);
  Reviews.about("guia", es ? "la guía" : "the guide", (box) => document.querySelector("#sobre .aboutIn").append(box));
});
