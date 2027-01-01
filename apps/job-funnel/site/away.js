/* On the site of the portfolio Claude does not answer. There each button that needs Claude leads to this project on claude.ai, and its
   name says it. PORTFOLIO_CLAUDE is that way (apps/portfolio/inside.js), and it is null everywhere else. The views draw their buttons
   again after each change, so this looks again each time. */
(function(){
'use strict';
const AWAY=window.PORTFOLIO_CLAUDE;if(!AWAY)return;
const NEEDS='[data-act="start"],[data-act="draft"],[data-act="redo"],[data-act="rescore"],[data-act="pracs"],[data-act="pracn"],#askB,#mapB,#tailB,#pracB,[data-act="mgr"],[data-act="dm"],[data-act="ref"],[data-act="cover"],[data-act="prep"],[data-act="tr"],[data-act="sugprof"],[data-act="ai"]:not(.chip)';
const SIGN=' ↗',TITLE='Claude answers on claude.ai. This opens the Job Funnel there.';
function mark(){const all=document.querySelectorAll(NEEDS);
  all.forEach(b=>{if(b.disabled)b.disabled=false;if(b.title!==TITLE)b.title=TITLE;if(!b.textContent.endsWith(SIGN))b.append(SIGN)});
  const top=document.querySelector('header.top');
  if(!all.length||!top||document.getElementById('away'))return;
  const p=document.createElement('p');p.id='away';p.className='hint';Object.assign(p.style,{margin:'8px 16px',maxWidth:'none'});p.textContent='The jobs here are made up. The buttons with ↗ need Claude, so they open the Job Funnel on claude.ai. All the rest works here, and stays in this browser.';top.after(p)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest(NEEDS);if(!b)return;e.preventDefault();e.stopImmediatePropagation();
  const a=AWAY.link('');document.body.append(a);a.click();a.remove()},true);
new MutationObserver(mark).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','title']});
mark();
})();
