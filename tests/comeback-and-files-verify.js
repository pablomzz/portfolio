/* v136: the medium batch from the 1,000-cohort review. Each check clicks the control and reads its result
   (learnings practice 28): the clipboard, the file text, the restored data. The clock is pinned to 16 Oct 2026. */
const {chromium}=require("playwright");let bad=0;
const check=(n,c,d)=>{if(c){console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,400));}};
const url="file://"+process.cwd()+"/reinvention-kit.html",T=new Date("2026-10-16T12:00:00");
const MAIN={v:2,startDate:"2026-09-07",startPicked:true,checks2:{"1":{"t0":true}},hours:{"1":{"build":2}}};
(async()=>{const b=await chromium.launch();
async function page(init,vw){const c=await b.newContext({viewport:vw||{width:1200,height:900}});await c.grantPermissions(["clipboard-read","clipboard-write"]);
  const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));await p.clock.install({time:T});
  await p.addInitScript(i=>{if(sessionStorage.getItem("v136init"))return;sessionStorage.setItem("v136init","1");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.solo","0");localStorage.setItem("rs2.wl1","1");localStorage.setItem("rs2.how","1");Object.keys(i).forEach(k=>localStorage.setItem(k,i[k]));},init||{});
  await p.goto(url);await p.waitForTimeout(1200);return p;}
const tab=async(p,t)=>{await p.evaluate(t=>{const x=[...document.querySelectorAll('.tab[data-tab="'+t+'"]')].find(e=>e.offsetParent)||document.querySelector('#kit-foot [data-goto="'+t+'"], .tab[data-tab="'+t+'"]');x.click();/* the public menu leaves out How it works and Change */},t);await p.waitForTimeout(500);};
const clip=p=>p.evaluate(()=>navigator.clipboard.readText());

/* 1. coming back after a long break */
let p=await page({"rs2.main":JSON.stringify(MAIN)});
const bk=await p.evaluate(()=>{const e=document.querySelector("#sec-today .back-q");return e?e.innerText:"";});
check("after three quiet weeks Today says welcome back and names the last active week",/Welcome back/.test(bk)&&/week 1 of Part 1, 4 weeks ago/.test(bk),bk.slice(0,200));
check("the welcome back block offers a re-plan with the board",await p.locator('#sec-today .back-q [data-ask="back"]').count()===1);
await p.locator('#sec-today .back-q [data-copy-msg="b1"]').click();await p.waitForTimeout(200);
check("Copy puts the partner message on the clipboard",/^Hi \[name\], I am back on my plan/.test(await clip(p)),await clip(p));
check("the two-quiet-weeks question is not shown at the same time",await p.locator("#sec-today .fire-q").count()===0);
/* 2. report a problem */
/* v188: the copy-a-note line sits in the closed More this week block, so open it first */
await p.evaluate(()=>{const d=document.querySelector("#sec-today details.today-more");if(d)d.open=true;});
await p.locator("#sec-today [data-copy-week]").click();await p.waitForTimeout(200);const note=await clip(p);
check("the problem note names the version, the week and its title",/^AI Coach Kit 2\d{5}\.\d+ · .+ · Part 1, week 6: .+\nWhat is wrong or out of date: $/.test(note),note);
/* 3. Your files is gone from Settings (owner request, 261026): no backup, calendar or restore controls there */
const openSet=async()=>{await p.evaluate(()=>{const s=document.querySelector("#set-pop");if(s.hidden)document.querySelector("#set-tg").click();});await p.waitForTimeout(200);};
await openSet();
const setTxt=await p.evaluate(()=>document.querySelector("#set-pop").innerText);
check("Settings has no Your files section and no restore input",!/Your files/.test(setTxt)&&await p.locator("#set-pop [data-file]").count()===0&&await p.locator("#restore-file").count()===0,setTxt.slice(0,200));
check("no page errors (1)",!p.errs.length,p.errs);
/* 4. a checkpoint week shows the recording option */
const M8=Object.assign({},MAIN,{startDate:"2026-09-21",checks2:{"3":{"t0":true}}});
let q=await page({"rs2.main":JSON.stringify(M8)});
check("a checkpoint week offers the recorded review option",/No reviewer free to watch live\?/.test(await q.evaluate(()=>document.querySelector("#sec-today .cp").innerText)));
check("a week without three quiet weeks shows no welcome back",await q.locator("#sec-today .back-q").count()===0);
/* 5. How it works shelf and the cohort cold start */
await tab(q,"how");const gs=await q.evaluate(()=>[...document.querySelectorAll(".good-shelf details summary")].map(s=>s.textContent));
check("How it works has twelve invented examples (six since v136, six more in v138), labelled as invented",gs.length===12&&await q.evaluate(()=>document.querySelectorAll(".good-shelf details").length===document.querySelectorAll(".good-shelf .small.muted").length),gs);
await tab(q,"change");await q.evaluate(()=>{const x=[...document.querySelectorAll('#sec-change [data-goto="cohort"]')].find(e=>e.offsetParent);if(x)x.click();});await q.waitForTimeout(500);
const bo1=await q.evaluate(()=>{const e=document.querySelector("#sec-cohort .bring-one");return e?e.innerText:"";});
check("v216: solo only, so no cohort and no Bring one person",!/Bring one person/.test(bo1),bo1.slice(0,100));
if(bo1){await q.locator('#sec-cohort [data-copy-msg="i1"]').click();await q.waitForTimeout(200);check("Copy puts the invitation on the clipboard",/^Hi \[name\], I am working through a 36-week plan/.test(await clip(q)),await clip(q));}
check("no page errors (2)",!q.errs.length,q.errs);
/* 6. phone width */
let r=await page({"rs2.main":JSON.stringify(MAIN)},{width:320,height:800});
check("no sideways scroll at 320 px with the welcome back block",await r.evaluate(()=>document.documentElement.scrollWidth<=320),await r.evaluate(()=>document.documentElement.scrollWidth));
await b.close();console.log("=== V136-VERIFY SUMMARY: "+(bad?bad+" FAILURE(S)":"ALL PASS")+" ===");process.exit(bad?1:0);})();
