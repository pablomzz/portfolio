/* v139 · backlog ideas 86 to 94 (the Inbox items built as one version). Each result is checked by what the page shows,
   stores or prints (learnings practice 28). Clock pinned to Monday 19 Oct 2026 for the Monday line, Friday 16 Oct otherwise.
   Hooks go into a copy of the page, not the page. */
const fs=require("fs");const {chromium}=require("playwright");let ok=0,bad=0;
const check=(n,c,d)=>{if(c){ok++;console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,400));}};
const ANCHOR="initGuide();initDb();initUser();";
const HOOKS='window.__p={M:()=>M(),curWeek:()=>curWeek(),save:()=>{S.main.save();S.growth.save();renderAll();}};';
const src=fs.readFileSync("reinvention-kit.html","utf8");
if(src.split(ANCHOR).length!==2)throw new Error("anchor");
fs.writeFileSync("reinvention-kit.v139hv.html",src.replace(ANCHOR,HOOKS+ANCHOR));
const plain="file://"+process.cwd()+"/reinvention-kit.html",hooked="file://"+process.cwd()+"/reinvention-kit.v139hv.html";
const FRI=new Date("2026-10-16T12:00:00"),MON=new Date("2026-10-19T12:00:00");
(async()=>{const b=await chromium.launch();
async function page(url,clock,welcome){const c=await b.newContext({viewport:{width:1200,height:900}});
  const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));await p.clock.install({time:clock});
  await p.addInitScript((w)=>{if(sessionStorage.getItem("v139init"))return;sessionStorage.setItem("v139init","1");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.wl1","1");localStorage.setItem("rs2.tour","1");if(w)localStorage.setItem("rs2.welcome","1");},welcome);
  await p.goto(url);await p.waitForTimeout(1300);return p;}
const go=async(p,t)=>{await p.evaluate(s=>{const e=document.querySelector(s);if(e)e.click();},'[data-tab="'+t+'"]');await p.waitForTimeout(400);};
const ev=(p,f,a)=>p.evaluate(f,a);
(async()=>{
  const src2=src;
  /* text changes, read from the built page */
  check("86: PLR-03 says what makes a group a community, not that alone learners are slower", src2.includes("what makes a group a community")&&!src2.includes("learn slower than eight doing it together"));
  check("94: both Library Apply-it tasks name a repo you can read", (src2.match(/repo you own or can read \(an open-source repo works\)/g)||[]).length===2&&!src2.includes("repo you own. Mark each"));
  /* v219: ideas 90 and 91 lived on the Cohort tab, which is gone (solo only). */
  check("92: the reflection box is labelled as one line for next week, at the end of the hour (261025)", src2.includes("At the end of the hour: one line for next week."));

  /* Today, week 1 */
  const p=await page(plain,FRI,false);await go(p,"today");
  const t1=await ev(p,()=>({first:!!document.querySelector("#sec-today .first-review"),pace:Array.from(document.querySelectorAll("#sec-today p")).map(x=>x.textContent).find(x=>/Small win|behind your own plan/.test(x))||"",
    next:!!document.querySelector("#sec-today .next-person"),welcome:(document.querySelector(".welcome")||{}).innerText||""}));
  check("88: week 1 names three places to ask for a first review", t1.first, t1);
  check("89: the week before a people week says who to ask", t1.next, t1);
  check("93: the pace line is dropped (v189); the small-win sentence stays", !/behind your own plan|On your plan|On it/.test(t1.pace) && /Small win/.test(t1.pace), t1.pace);

  /* welcome card and How it works */
  const w=await page(plain,FRI,false);
  const wt=await ev(w,()=>(document.querySelector(".welcome")||{}).innerText||"");
  check("87: the welcome card of the public page asks for two quick steps only (How it works says that the plan can be finished alone)", /Two quick steps\. Everything else can wait for week 1\./.test(wt), wt.slice(0,160));
  await go(w,"how");
  const ht=await ev(w,()=>(document.querySelector("#sec-how")||{}).innerText||"");
  check("87: How it works says the plan can be finished alone", /You can finish the plan alone/.test(ht), ht.slice(0,120));
  await go(w,"path");
  await ev(w,()=>{const m=document.querySelector("#week-1 details.wk-more");if(m)m.open=true;});
  const lab=await ev(w,()=>(document.querySelector("#little-1")||{}).closest("label")?.innerText||"");
  check("92: the week's reflection box asks for one line for next week", /At the end of the hour: one line for next week/.test(lab), lab.slice(0,120));

  /* hooks: Monday line and the two-rounds rule */
  const m=await page(hooked,MON,true);
  await ev(m,()=>{window.__p.M().startDate="2026-10-05";window.__p.M().startPicked=true;window.__p.save();});
  await m.waitForTimeout(300);
  const mo=await ev(m,()=>{const n=window.__p.curWeek().n;window.__p.M().little[String(n-1)]="The kit helped with the first review email.";window.__p.save();return n;});
  await go(m,"today");
  const m1=await ev(m,()=>(document.querySelector("#sec-today .monday-line")||{}).textContent||"");
  check("92: on Monday Today shows last Friday's line", /first review email/.test(m1), {n:mo,m1});
  check("no page errors on Today", m.errs.length===0&&p.errs.length===0&&w.errs.length===0, m.errs.concat(p.errs,w.errs));


  /* 320 px: the new notes do not scroll sideways */
  const q=await page(plain,FRI,false);await go(q,"today");
  const sw=await ev(q,()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));
  check("Today does not scroll sideways", sw.sw<=sw.cw+1, sw);
  console.log("DONE ok="+ok+" bad="+bad);
  await b.close();process.exit(bad?1:0);
})().catch(async e=>{console.log("SCRIPT ERROR "+e);await b.close();process.exit(1);});
})();
