/* v137: the second batch from the 32,000-cohort review. Clock pinned to Friday 16 Oct 2026. Each control is checked
   by its result (learnings practice 28), with real mouse clicks (practice 30). */
const {chromium}=require("playwright");let bad=0;
const check=(n,c,d)=>{if(c){console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,400));}};
const url="file://"+process.cwd()+"/reinvention-kit.html",T=new Date("2026-10-16T12:00:00");
(async()=>{const b=await chromium.launch();
async function page(init,goal,vw){const c=await b.newContext({viewport:vw||{width:1200,height:900}});await c.grantPermissions(["clipboard-read","clipboard-write"]);
  const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));await p.clock.install({time:T});
  await p.addInitScript(([i,g])=>{if(sessionStorage.getItem("v137init"))return;sessionStorage.setItem("v137init","1");localStorage.setItem("rs2.goal",g||"ai");localStorage.setItem("rs2.how","1");Object.keys(i).forEach(k=>localStorage.setItem(k,i[k]));},[init||{},goal||"ai"]);
  await p.goto(url);await p.waitForTimeout(1300);return p;}
const tab=async(p,t)=>{await p.evaluate(t=>{const x=[...document.querySelectorAll('.tab[data-tab="'+t+'"]')].find(e=>e.offsetParent);if(x)x.click();},t);await p.waitForTimeout(500);};
const clip=p=>p.evaluate(()=>navigator.clipboard.readText());
const txt=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);return e?e.innerText:"";},sel);
const main=(o)=>JSON.stringify(Object.assign({v:2,startPicked:true,startDate:"2026-09-07"},o));

/* 1. a brand-new coach on 16 October */
let p=await page({});
const wl=await txt(p,".welcome");
check("a new coach's week 1 starts on Monday 26 October, a week after the coming Week 0 (idea 39)",/Week 1 is set for Oct 26 – 30/.test(wl)&&/Keep Oct 26/.test(wl),wl.slice(0,400));
check("no quiet-weeks question or welcome back for a coach who has not started",await p.locator("#sec-today .fire-q, #sec-today .back-q").count()===0);
check("the welcome card of the public page asks no why question, and no other block asks it",await p.locator(".welcome").count()===1&&await p.locator("[data-why]").count()===0&&await p.locator("#sec-today .why-now").count()===0);
check("the experiments tile says nothing logged this week, with a link to log one (v160)",/0 this week/.test(await txt(p,"#sec-today .sumstrip"))&&/Log one/.test(await txt(p,"#sec-today .sumstrip")),await txt(p,"#sec-today .sumstrip"));
check("outside Claude Today says the progress stays in this browser, with a backup button (idea 47)",/kept in this browser only/.test(await txt(p,"#sec-today .offline-note"))&&await p.locator("#sec-today .offline-note [data-file=backup]").count()===1);
await p.locator("#sec-today .offline-note [data-file=backup]").click();await p.waitForTimeout(500);
check("the Today backup button opens Settings with the backup to copy",/ai-coach-kit-backup/.test(await p.evaluate(()=>{const t=document.querySelector("#set-pop .set-copy");return t&&!document.querySelector("#set-pop").hidden?t.value:"";})));
await p.keyboard.press("Escape");await p.waitForTimeout(200);
check("Week 0 says it comes before week 1 and is not counted in it (idea 44)",/Before week 1: one session of about one hour/.test(await p.evaluate(()=>document.body.innerText)));
const pb=p.locator('#sec-today [data-ask-week]');check("outside Claude the board buttons stay usable (idea 68)",await pb.count()===1&&await pb.isEnabled());
await pb.click();await p.waitForTimeout(150);await pb.click();await p.waitForTimeout(300);const pr=await clip(p);  /* v190: the first click only arms the button (two clicks to send) */
check("the plan button copies its prompt with the week as context",/^I am following a 36-week plan called the AI Coach Kit/.test(pr)&&/Plan /.test(pr),pr.slice(0,200));
/* v188: the explain line sits in the closed More this week block, so open it first */
await p.evaluate(()=>{const d=document.querySelector('#sec-today details.today-more');if(d)d.open=true;});
await p.locator('#sec-today [data-copy-explain]').click();await p.waitForTimeout(200);const ex=await clip(p);
check("the explain prompt names the week and asks for my language (idea 72)",/^Explain this week of my learning plan in \[my language\]/.test(ex)&&/Core target: /.test(ex),ex.slice(0,200));
check("Finished week 1 link on the welcome card (idea 46)",await p.locator(".welcome [data-demo-week1]").count()===1);
await p.locator(".welcome [data-demo-week1]").click();await p.waitForTimeout(600);
check("it opens the demo on the week 1 sample",await p.evaluate(()=>localStorage.getItem("rs2.demo")==="1"&&localStorage.getItem("rs2.demoKind")==="start"));
check("no page errors (1)",!p.errs.length,p.errs);

/* 2. a coach who picked a date keeps it; an unpicked coach who already ticked keeps theirs */
let q=await page({"rs2.main":main({}),"rs2.wl1":"1","rs2.welcome":"1"});
check("a coach who picked Monday 7 September keeps it",await q.evaluate(()=>JSON.parse(localStorage.getItem("rs2.main")||"{}").startDate)==="2026-09-07"||/Part 1 of 3 · this week/.test(await txt(q,"#sec-today .eyebrow")),await txt(q,"#sec-today .eyebrow"));
let q2=await page({"rs2.main":JSON.stringify({v:2,startPicked:false,startDate:"2026-10-05",checks2:{"1":{"t0":true}}}),"rs2.wl1":"1","rs2.welcome":"1"});
check("an unpicked coach who already ticked something keeps 5 October",/Part 1 of 3 · this week · Oct 12 – 16/.test(await txt(q2,"#sec-today .eyebrow")),await txt(q2,"#sec-today .eyebrow"));
check("the three things come before the counters on Today (idea 45)",await q2.evaluate(()=>{const f=document.querySelector("#sec-today .focus3"),s=document.querySelector("#sec-today .sumstrip");return !!f&&!!s&&!!(f.compareDocumentPosition(s)&Node.DOCUMENT_POSITION_FOLLOWING);}));

/* 3. week 6 at Intensive with little time logged: the dip check and the level hint */
let r=await page({"rs2.main":main({commitment:"medium",hours:{"3":{"practice":1},"4":{"practice":1.5},"5":{"practice":1}},checks2:{"5":{"t0":true}}}),"rs2.wl1":"1","rs2.welcome":"1"});
check("week 6 of Part 1 shows the three ways to keep going (idea 60)",/Behind\? Three ways to keep going/.test(await txt(r,"#sec-today .dip-check")));
const lh=await txt(r,"#sec-today .level-hint");check("v167: one time level, so no level hint is shown (idea 54 is retired)",lh==="",lh);
check("v167: there is no switch button, because there is one level",(await r.locator("#sec-today [data-level-set]").count())===0);
/* 4. a checkpoint week at Minimum */
let s=await page({"rs2.main":main({startDate:"2026-08-24",commitment:"minimum",checks2:{"7":{"t0":true}}}),"rs2.wl1":"1","rs2.welcome":"1"});
check("a checkpoint week says how long it really is (idea 52; 40 minutes since 261025)",/The checkpoint takes about 40 minutes and is this week's build/.test(await txt(s,"#sec-today .cp-hours")),await txt(s,"#sec-today .eyebrow"));
check("v167: there is no Minimum level, so no Minimum fold (idea 53 is retired)",await s.locator("#sec-today details.min-more").count()===0);
/* 5. week 13: ask for the Part 3 team */
let u=await page({"rs2.main":main({startDate:"2026-07-13",starts:{"2":"2026-10-12"},checks2:{"12":{"t0":true}}}),"rs2.wl1":"1","rs2.welcome":"1"});
check("v217: solo only, so the first week of Part 2 no longer asks for a Part 3 team",!/Ask for your Part 3 team now/.test(await txt(u,"#sec-today")),await txt(u,"#sec-today .eyebrow"));
/* 6. the end of a part suggests the next start without waiting for the answer above */
let v=await page({"rs2.main":main({startDate:"2026-06-01"}),"rs2.wl1":"1","rs2.welcome":"1"});
check("between parts, Today offers a start date for the next part right away (idea 61)",await v.locator("#sec-today [data-part-suggest]").count()===1,await txt(v,"#sec-today"));
/* 7. Field message variants, Library sites, the calendar check-ins */
await tab(q2,"field");await q2.evaluate(()=>document.querySelectorAll("details.fmsgs").forEach(d=>d.open=true));
await q2.locator('[data-copy-msg="u5"]:not([data-v])').click();await q2.waitForTimeout(200);
check("a five-minute session message (idea 63)",/^Hi \[name\], can I watch you use/.test(await clip(q2)),await clip(q2));
await q2.locator('[data-copy-msg="u3"][data-v="es"]').click();await q2.waitForTimeout(200);
check("the Spanish version copies Spanish (idea 66)",/^Hola \[nombre\], gracias por probar/.test(await clip(q2)),await clip(q2));
await q2.locator('[data-copy-msg="rt"][data-v="short"]').click();await q2.waitForTimeout(200);
check("a short thank-you for reviewers (idea 65)",/^Thank you for the reviews/.test(await clip(q2)),await clip(q2));
await q2.evaluate(()=>{const b=document.createElement("button");b.dataset.goto="library";document.body.appendChild(b);b.click();b.remove();});await q2.waitForTimeout(600);check("each Library card shows its site (idea 71)",await q2.evaluate(()=>[...document.querySelectorAll("#sec-library .by .site")].length>50&&/· docs\.github\.com/.test(document.querySelector("#sec-library").innerText)));
check("no page errors (2)",![...q2.errs,...r.errs,...s.errs,...u.errs,...v.errs].length,[...q2.errs,...r.errs,...s.errs,...u.errs,...v.errs]);
/* 8. phone width */
let w=await page({},"ai",{width:320,height:800});
check("no sideways scroll at 320 px for a new coach",await w.evaluate(()=>document.documentElement.scrollWidth<=320),await w.evaluate(()=>document.documentElement.scrollWidth));
await b.close();console.log("=== V137-VERIFY SUMMARY: "+(bad?bad+" FAILURE(S)":"ALL PASS")+" ===");process.exit(bad?1:0);})();
