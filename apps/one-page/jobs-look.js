/* Runs first in each job page. Inside the kit's page it turns the kit's look on (html.one), follows the kit's light or
   dark mode, and lends the page the kit's connection to claude.ai. Anywhere else it does nothing. */
(function(){
  let host=null;
  try{if(window.parent!==window&&(window.parent.KIT_ONE||window.parent.document.documentElement.classList.contains("one")))host=window.parent;}catch(e){}
  if(!host)return;
  const root=document.documentElement,from=host.document.documentElement;
  root.classList.add("one");
  const follow=()=>{const t=from.getAttribute("data-kit-theme")||from.getAttribute("data-theme")||"light";if(root.getAttribute("data-theme")!==t)root.setAttribute("data-theme",t);};
  follow();new MutationObserver(follow).observe(from,{attributes:true,attributeFilter:["data-kit-theme","data-theme"]});
  if(host.KIT_ONE)Object.defineProperty(window,"claude",{configurable:true,get:()=>host.KIT_ONE.claude,set(){}});
  /* the kit's menu calls this view Interviews, because the kit has an AI board of coaches too */
  if(/coach\.html$/.test(location.pathname))document.addEventListener("DOMContentLoaded",()=>{document.querySelector("h1").textContent="Interviews";});
  /* the links to the plans in Grow open the plan in this page */
  document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest(".kitp a");if(!a)return;let w=window;for(let i=0;i<3&&!w.KIT_ONE;i++)w=w.parent;if(!w.KIT_ONE)return;e.preventDefault();w.KIT_ONE.plan(a.hash.slice(1));});
})();
