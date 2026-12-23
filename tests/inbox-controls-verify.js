/* v135: the Inbox batch from the 1,000-cohort review. Checks the new controls work, not just that they render. */
const {chromium}=require("playwright");let bad=0;const check=(n,c,d)=>{if(c){console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,300));}};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1200,height:900}});await c.grantPermissions(["clipboard-read","clipboard-write"]);
const p=await c.newPage();const errs=[];p.on("pageerror",e=>errs.push(String(e)));const url="file://"+process.cwd()+"/reinvention-kit.html";
const q=await c.newPage();await q.setViewportSize({width:320,height:800});await q.goto(url+"#pick");await q.waitForTimeout(1200);
const pk=await q.evaluate(()=>({fits:[...document.querySelectorAll(".pick-fit")].filter(e=>e.offsetHeight>0&&/^Choose this if /.test(e.textContent)).length,w:document.documentElement.scrollWidth}));
check("each of the five cards on the first screen says who it fits, with no sideways scroll at 320 px",pk.fits===5&&pk.w<=320,pk);
await p.addInitScript(()=>{localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.wl1","1");});
await p.goto(url);await p.waitForTimeout(1500);
check("Today has a button to draft this week's post with the advisory board",await p.locator('#sec-today [data-ask="post"]').count()===1);
const txt=await p.evaluate(()=>document.body.innerText);
check("no calendar date for the AI Engineer Code Summit or AIE CODE in the weekly text",!/November 10 to 12|closes on October 11|By Friday, October 9/.test(txt));
await p.evaluate(()=>{const t=[...document.querySelectorAll('.tab[data-tab="field"]')].find(e=>e.offsetParent);t&&t.click();});await p.waitForTimeout(600);
await p.evaluate(()=>document.querySelectorAll("details.fmsgs").forEach(d=>d.open=true));
const ids=await p.evaluate(()=>[...document.querySelectorAll("#sec-field [data-copy-msg]:not([data-v])")].map(b=>b.dataset.copyMsg).join(","));
check("Field has its messages to copy: day 3, day 14, five minutes, thanks, a reviewer ask and a reviewer thanks (v137 added three)",ids==="u3,u14,u5,ut,r20,rt",ids);
for(const id of ["u3","r20"]){const want=await p.evaluate(i=>document.querySelector('[data-copy-msg="'+i+'"]:not([data-v])').closest(".fmsg").querySelector(".fmsg-t").textContent,id);
  await p.locator('[data-copy-msg="'+id+'"]:not([data-v])').click();await p.waitForTimeout(300);
  const got=await p.evaluate(()=>navigator.clipboard.readText());check("Copy puts the message itself on the clipboard ("+id+")",got===want&&/^Hi \[name\]/.test(got),got);}
const lad=await p.evaluate(()=>document.querySelector("#sec-field").innerText);
check("the reviewer ladder says a dry run is practice and does not count as evidence",/dry run is practice, not a review, and it does not count as evidence/.test(lad));
check("no page errors",!errs.length,errs);
await b.close();console.log("=== V135-VERIFY SUMMARY: "+(bad?bad+" FAILURE(S)":"ALL PASS")+" ===");process.exit(bad?1:0);})();
