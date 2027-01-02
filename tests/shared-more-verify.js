// v111 (kept in v115): everything under More is the same whichever reinvention is open. Change notes, the kata, job statements
// and Side Quests ticks are one shared set; Library and News are the same lists; How it works and Version history
// read the same. Also: a store subscription that fails once is tried again (listen()).
const { chromium } = require("playwright"),path=require("path");
const url="file://"+path.resolve(__dirname,"reinvention-kit.html");
(async()=>{const b=await chromium.launch();let fail=0;const ok=(c,m)=>{console.log((c?"  ok ":"  FAIL ")+m);if(!c)fail++;};
 const ctx=await b.newContext({viewport:{width:1200,height:900}});const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 const open=async g=>{await p.evaluate(g=>localStorage.setItem("rs2.goal",g),g);await p.reload();await p.waitForTimeout(1200);};
 const go=async t=>{await p.evaluate(t=>{document.querySelector('[data-tab="'+t+'"]').click();if(t==="change"){const s=document.querySelector('#sec-change [data-goto="tools"]');if(s)s.click();}},t);await p.waitForTimeout(400);};
 const text=async t=>{await go(t);return p.evaluate(t=>document.querySelector("#sec-"+t).innerText,t);};
 const same=x=>x.slice(x.indexOf("Three parts")).replace(" and one commit already pushed","");   // above it each plan says its own goal, and only the first plan pushes code in Week 0
 await p.goto(url);await p.waitForTimeout(800);await open("ai");
 // write shared things in card 1
 await go("change");
 await p.evaluate(()=>{const el=document.querySelector('[data-kata="challenge"]');el.value="Shared challenge from card one";el.dispatchEvent(new Event("input",{bubbles:true}));});
 await p.evaluate(()=>{const el=document.querySelector("[data-jobst]");if(el){el.value="Shared job statement";el.dispatchEvent(new Event("input",{bubbles:true}));}});
 await p.$('[data-ch="ik_love"],#ik-love,[data-ik="ik_love"]');
 await go("side");const sq=await p.evaluate(()=>{const c=document.querySelector("#sec-side input[data-sq]");if(!c)return"";c.checked=true;c.dispatchEvent(new Event("change",{bubbles:true}));return c.dataset.sq;});
 ok(!!sq,"a Side Quests step was ticked in card 1 ("+sq+")");
 // The Library opens on what the plan of the card needs, so the lists are compared with all the tiers on.
 const items=async()=>{await go("library");await p.selectOption("#f-tier","3");await p.waitForTimeout(400);return p.evaluate(()=>[...document.querySelectorAll("#cards .card")].map(c=>c.dataset.card+" "+c.querySelector("h3").textContent).sort().join("\n"));};
 const snap={};for(const t of ["news","how","notes","side","change"])snap[t]=await text(t);snap.how=same(snap.how);snap.library=await items();ok(snap.library.split("\n").length>300,"card 1: the Library lists all its items");
 await p.evaluate(()=>document.querySelector('.subtabs [data-goto="library"] .n, [data-goto="library"] .n')?.textContent||"");
 for(const g of ["atl","fdpm"]){await open(g);
  const ch=await text("change");ok(ch.includes("Shared job statement")||(await p.evaluate(()=>[...document.querySelectorAll("#sec-change textarea,#sec-change input")].some(x=>x.value==="Shared job statement"))),g+": the job statement from card 1 is in Change");
  ok(await p.evaluate(()=>{const el=document.querySelector('[data-kata="challenge"]');return !!el&&el.value==="Shared challenge from card one";}),g+": the kata challenge from card 1 is in Change");
  await go("side");ok(await p.evaluate(sq=>{const c=document.querySelector('#sec-side input[data-sq="'+sq+'"]');return !!c&&c.checked;},sq),g+": the Side Quests tick from card 1 is there");
  ok((await items())===snap.library,g+": Library holds the same items as in card 1");
  ok((await text("news"))===snap.news,g+": News reads the same as in card 1");
  ok(same(await text("how"))===snap.how,g+": How it works reads the same as in card 1, below the goal of the plan");
  ok((await text("notes"))===snap.notes,g+": Version history reads the same as in card 1");}
 // the tick is still there when card 1 comes back
 await open("ai");await go("side");ok(await p.evaluate(sq=>{const c=document.querySelector('#sec-side input[data-sq="'+sq+'"]');return !!c&&c.checked;},sq),"card 1 still has the Side Quests tick");
 // the per-card plan is still per card
 await open("ai");await go("path");const p1=await p.evaluate(()=>document.querySelector("#sec-path").innerText);
 ok(/Shared challenge from card one/.test(p1),"card 1 Path shows the shared kata challenge");
 ok(errs.length===0,"no page errors "+errs.slice(0,2).join(" | "));
 // listen(): a subscription that fails once is tried again
 const retried=await p.evaluate(async()=>{let calls=0,got=null;const ref={onSnapshot(ok,bad){calls++;if(calls===1)setTimeout(()=>bad(new Error("Invalid subscription id")),10);else setTimeout(()=>ok("data"),10);}};
   return await new Promise(r=>{try{window.__listen?window.__listen(ref,d=>r({calls,d}),()=>r({calls,d:null})):r(null);}catch(e){r(null);}setTimeout(()=>r({calls,d:got}),4000);});});
 ok(!!retried&&(retried.d==="data"&&retried.calls===2),"a failed subscription is tried again ("+JSON.stringify(retried)+")");
 await b.close();console.log(fail?"=== SHARED-MORE FAIL":"=== SHARED-MORE SUMMARY: ALL PASS ===");process.exit(fail?1:0);})();
