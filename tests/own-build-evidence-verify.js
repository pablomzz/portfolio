/* v138 · backlog 33 (bring your own build) and 34 (a private evidence path). Each result is checked by what the page
   shows or stores (learnings practice 28). Clock pinned to Friday 16 Oct 2026. Hooks go into a copy of the page, not the page. */
const fs=require("fs");const {chromium}=require("playwright");let ok=0,bad=0;
const check=(n,c,d)=>{if(c){ok++;console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,400));}};
const ANCHOR="initGuide();initDb();initUser();";
const HOOKS='window.__p={M:()=>M(),G:()=>S.growth.data,curWeek:()=>curWeek(),curPart:()=>curPart(),ownBarHolds:()=>ownBarHolds(),evidencePack:()=>evidencePack(),flags:()=>proofFlags().map(f=>f[0]),save:()=>{S.main.save();S.growth.save();renderAll();}};';
const src=fs.readFileSync("reinvention-kit.html","utf8");if(src.split(ANCHOR).length!==2)throw new Error("anchor");
fs.writeFileSync("reinvention-kit.v138bv.html",src.replace(ANCHOR,HOOKS+ANCHOR));
const url="file://"+process.cwd()+"/reinvention-kit.v138bv.html",T=new Date("2026-10-16T12:00:00");
(async()=>{const b=await chromium.launch();
async function page(width){const c=await b.newContext({viewport:{width:width||1200,height:900}});
  const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));await p.clock.install({time:T});
  await p.addInitScript(()=>{if(sessionStorage.getItem("v138init"))return;sessionStorage.setItem("v138init","1");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.wl1","1");localStorage.setItem("rs2.welcome","1");localStorage.setItem("rs2.tour","1");});
  await p.goto(url);await p.waitForTimeout(1300);return p;}
const go=async(p,t)=>{await p.evaluate(s=>{const e=document.querySelector(s);if(e)e.click();},'[data-tab="'+t+'"]');await p.waitForTimeout(400);};
const ev=(p,f,a)=>p.evaluate(f,a);
(async()=>{
  const p=await page(1200);await go(p,"today");
  const wk=await ev(p,()=>{const i=document.querySelector("#sec-today [data-own-build]");return i?+i.dataset.ownBuild:-1;});
  const d0=await ev(p,n=>({own:document.querySelectorAll("#sec-today details.own-build").length,input:!!document.querySelector('[data-own-build="'+n+'"]'),
    build:(document.querySelector('[data-check="'+n+':build"]')||{}).disabled,week:n}),wk);
  check("Today shows the own-build option on a regular week", d0.own>=1&&d0.input===true&&d0.week>=1, d0);
  check("with no own build named, the Build checkbox is not locked", d0.build===false, d0);

  /* name a tool, with no evidence yet: the box is locked and the line says so */
  await ev(p,n=>{const i=document.querySelector('[data-own-build="'+n+'"]');i.value="Release notes checker";i.dispatchEvent(new Event("change",{bubbles:true}));},wk);
  await p.waitForTimeout(400);
  const d1=await ev(p,n=>{const boxes=[...document.querySelectorAll('[data-check="'+n+':build"]')];return{stored:window.__p.M().ownBuild[String(n)],count:boxes.length,
    labels:boxes.map(b=>b.closest("label").textContent.replace(/\s+/g," ").slice(0,60)),locked:boxes.map(b=>b.disabled),bar:window.__p.ownBarHolds(),text:(document.querySelector('#sec-today details.own-build')||{}).textContent||""};},wk);
  check("the tool name is stored under the week", d1.stored==="Release notes checker", d1);
  check("the Build lines show the tool name (Today and the focus card)", d1.count===2&&d1.labels.every(x=>/Your own build: Release notes checker/.test(x)), d1);
  check("without evidence every Build checkbox is locked", d1.count===2&&d1.locked.every(x=>x===true)&&d1.bar===false, d1);
  check("the option says the bar does not hold yet", /does not hold yet/.test(d1.text), d1.text.slice(0,300));

  /* evidence 34a: a public row with no link does not hold the bar */
  const part=await ev(p,()=>String(window.__p.curPart()));
  await ev(p,q=>{const G=window.__p.G();G.ledger.push({title:"Sprint triage bot",url:"",used:"Two engineers",rv:"Dana",comp:"C1",date:"2026-10-12",team:"",so:"",sod:"",sos:"",sou:"",part:q,see:"Public link",replies:""});window.__p.save();},part);
  await p.waitForTimeout(300);
  check("a public row with no link does not hold the bar", (await ev(p,()=>window.__p.ownBarHolds()))===false);

  /* 34b: a cohort-only row needs its link too */
  await ev(p,q=>{const G=window.__p.G();G.ledger[0].see="Cohort only";window.__p.save();},part);
  check("a cohort-only row with no link does not hold the bar", (await ev(p,()=>window.__p.ownBarHolds()))===false);

  /* 34c: three people, privately, with no replies yet: still does not hold */
  await ev(p,q=>{const G=window.__p.G();G.ledger[0].see="Three people, privately";window.__p.save();},part);
  check("three people privately with no replies does not hold the bar", (await ev(p,()=>window.__p.ownBarHolds()))===false);

  /* 34d: the same row with replies holds the bar, and the pack names no one and no link */
  await ev(p,q=>{const G=window.__p.G();G.ledger[0].replies="Two replied: the triage is faster; one asked for a Slack version";window.__p.save();},part);
  await p.waitForTimeout(300);
  const d2=await ev(p,n=>({bar:window.__p.ownBarHolds(),pack:window.__p.evidencePack(),locked:[...document.querySelectorAll('[data-check="'+n+':build"]')].map(b=>b.disabled)}),wk);
  check("three people privately with replies holds the bar", d2.bar===true, d2.bar);
  check("the Build checkboxes unlock when the bar holds", d2.locked.length===2&&d2.locked.every(x=>x===false), d2.locked);
  check("the pack says it was shared privately with three people", /shared privately with three people/.test(d2.pack), d2.pack.slice(0,200));
  check("the pack keeps the replies out", !/faster; one asked/.test(d2.pack)&&!/Two replied/.test(d2.pack));
  check("the pack keeps the private row's link out", !/Sprint triage bot — https/.test(d2.pack));

  /* the ledger shows the new options under More */
  await go(p,"field");
  const f0=await ev(p,()=>({see:!!document.querySelector('[data-le="growth|ledger|0|see"]'),rep:!!document.querySelector('[data-le="growth|ledger|0|replies"]'),
    more:(document.querySelector('[data-le="growth|ledger|0|see"]')||{}).closest("details")?(document.querySelector('[data-le="growth|ledger|0|see"]').closest("details").tagName):""}));
  check("Field has Who can see it and the replies field under More", f0.see&&f0.rep&&f0.more==="DETAILS", f0);

  /* a phone width: Today keeps its width */
  const q=await page(320);await go(q,"today");
  const w=await ev(q,()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));
  check("at 320 px Today does not scroll sideways", w.sw<=w.cw+1, w);
  check("no page errors", p.errs.length===0&&q.errs.length===0, p.errs.concat(q.errs));
  console.log("DONE ok="+ok+" bad="+bad);
  await b.close();process.exit(bad?1:0);
})().catch(async e=>{console.log("SCRIPT ERROR "+e);await b.close();process.exit(1);});
})();
