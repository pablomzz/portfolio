// v110: escaping audit. Types a probe with markup into every text field on every tab, for all three goals,
// submits the forms, redraws every tab and fails if the probe ever turns into a real element or attribute.
const { chromium } = require("playwright"),path=require("path");
const url="file://"+path.resolve(__dirname,"reinvention-kit.html");
const PROBE='"><x-probe id=xp></x-probe><img src=x onerror=window.__xss=1>&\'';
(async()=>{const b=await chromium.launch();let fail=0;const ok=(c,m)=>{console.log((c?"  ok ":"  FAIL ")+m);if(!c)fail++;};
 for(const goal of ["ai","atl","fdpm","safety"]){
  const ctx=await b.newContext({viewport:{width:1200,height:900}});await ctx.addInitScript(g=>{localStorage.setItem("rs2.goal",g);},goal);
  const p=await ctx.newPage();p.on("dialog",d=>d.accept(PROBE));const errs=[];p.on("pageerror",e=>errs.push(e.message));
  await p.goto(url);await p.waitForTimeout(1200);
  const tabs=await p.evaluate(()=>[...new Set([...document.querySelectorAll("[data-tab]")].map(e=>e.dataset.tab))]);
  let typed=0;
  for(const t of tabs){await p.evaluate(t=>document.querySelector('[data-tab="'+t+'"]').click(),t);await p.waitForTimeout(250);
   // add one row to every list first, so list fields exist
   await p.evaluate(()=>document.querySelectorAll("main [data-le-add]").forEach(x=>x.click())).catch(()=>{});await p.waitForTimeout(150);
   typed+=await p.evaluate(probe=>{let n=0;document.querySelectorAll("main input[type=text],main input:not([type]),main input[type=url],main textarea").forEach(el=>{if(el.offsetParent===null&&!el.closest("details"))return;
     el.value=el.type==="url"?"https://x.test/"+encodeURIComponent(probe):probe;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));n++;});
     document.querySelectorAll("main form").forEach(f=>{try{f.requestSubmit();}catch(e){}});return n;},PROBE);
   await p.waitForTimeout(250);}
  for(const t of tabs){await p.evaluate(t=>document.querySelector('[data-tab="'+t+'"]').click(),t);await p.waitForTimeout(250);
   await p.evaluate(()=>document.querySelectorAll("details").forEach(d=>d.open=true));
   const bad=await p.evaluate(()=>!!document.querySelector("x-probe,img[src=x]")||!!window.__xss);
   ok(!bad,goal+"/"+t+": probe stays text");}
  ok(typed>20,goal+": typed the probe into "+typed+" fields");
  ok(errs.length===0,goal+": no page errors "+errs.slice(0,2).join(" | "));
  await ctx.close();}
 await b.close();console.log(fail?"=== ESCAPE-AUDIT FAIL":"=== ESCAPE-AUDIT SUMMARY: ALL PASS ===");process.exit(fail?1:0);})();
