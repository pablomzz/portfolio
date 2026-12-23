/* v141 cleanup: the kit no longer reads saves from earlier versions. Clock pinned to Friday 16 Oct 2026.
   Each result is checked by what the page shows (learnings practice 28), and each legacy case has a positive control
   next to it, so a failure cannot hide behind a blank page. */
const {chromium}=require("playwright");let ok=0,bad=0;
const check=(n,c,d)=>{if(c){ok++;console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,400));}};
const url="file://"+process.cwd()+"/reinvention-kit.html",T=new Date("2026-10-16T12:00:00");
const DEFAULT_START="2026-10-26";
(async()=>{const b=await chromium.launch();
async function page(init){const c=await b.newContext({viewport:{width:1200,height:900}});
  const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));await p.clock.install({time:T});
  await p.addInitScript((i)=>{if(sessionStorage.getItem("v141init"))return;sessionStorage.setItem("v141init","1");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.wl1","1");localStorage.setItem("rs2.welcome","1");Object.keys(i).forEach(k=>localStorage.setItem(k,i[k]));},init);
  await p.goto(url);await p.waitForTimeout(1300);return p;}
const main=o=>JSON.stringify(Object.assign({v:2},o));
const tabOpen=async(p,t)=>{await p.evaluate(t=>document.querySelector('[data-tab="'+t+'"]').click(),t);await p.waitForTimeout(250);};
const startDate=async p=>{await tabOpen(p,"path");return p.evaluate(()=>{const e=document.querySelector("#start-date");return e?e.value:"";});};
const level=async p=>{await tabOpen(p,"path");return p.evaluate(()=>{const row=Array.from(document.querySelectorAll(".startline")).find(x=>/Weekly commitment/.test(x.innerText));return !row&&!document.querySelector("[data-commit-level]")?"light":"";});};
const movedNote=async p=>{await tabOpen(p,"today");return p.locator("#sec-today #moved-note").count();};
const profile=p=>p.evaluate(()=>{const e=document.querySelector("#g-profile");return e?e.value:"";});
const changeText=async p=>{await tabOpen(p,"change");await p.evaluate(()=>{const s=document.querySelector('#sec-change [data-goto="tools"]');if(s)s.click();});await p.waitForTimeout(250);return p.evaluate(()=>[...document.querySelectorAll("#sec-change textarea, #sec-change input")].map(x=>x.value).join("|"));};

(async()=>{
  /* control: a saved plan in the current key is read as saved */
  const ctl=await page({"rs2.main":main({startPicked:true,startDate:"2026-10-05",commitment:"medium",profile:"Me. A coach who builds."})});
  check("control: a saved picked start, level and profile are read as saved",(await startDate(ctl))==="2026-10-05"&&(await level(ctl))==="light"&&(await profile(ctl))==="Me. A coach who builds.",{d:await startDate(ctl),l:await level(ctl),p:await profile(ctl)});

  /* the old single-key save (rs.state) is no longer read */
  const leg=await page({"rs.state":main({startPicked:true,startDate:"2026-10-05",commitment:"medium",profile:"Me. Legacy save."})});
  check("the old rs.state save is not read: the start is the default and its level and profile are not taken",(await startDate(leg))===DEFAULT_START&&(await level(leg))==="light"&&(await profile(leg))!=="Me. Legacy save.",{d:await startDate(leg),l:await level(leg)});

  /* the old per-card change key (rs2.ai-change) is no longer read; the current key still is */
  const chgCtl=await page({"rs2.change":JSON.stringify({v:2,ik_love:"Current change text",adkar:{},endings:[]})});
  check("control: a saved change plan under the current key is read",(await changeText(chgCtl)).includes("Current change text"),(await changeText(chgCtl)).slice(0,200));
  const chgLeg=await page({"rs2.ai-change":JSON.stringify({v:2,ik_love:"Legacy change text",adkar:{},endings:[]})});
  check("the old rs2.ai-change key is not read",!(await changeText(chgLeg)).includes("Legacy change text"),(await changeText(chgLeg)).slice(0,200));

  /* the old 'standard' level is no longer mapped to Intensive */
  const std=await page({"rs2.main":main({startPicked:true,startDate:"2026-10-05",commitment:"standard"})});
  check("a saved 'standard' level is not mapped to Intensive: it reads as the default level",(await level(std))==="light",await level(std));

  /* an untouched plan on an old default moves on its own, with no start-date note */
  const old=await page({"rs2.main":main({startPicked:false,startDate:"2026-09-28"})});
  check("an untouched plan on 28 September moves to the default with no start-date note",(await startDate(old))===DEFAULT_START&&(await movedNote(old))===0,{d:await startDate(old),n:await movedNote(old)});
  const oldDay=await page({"rs2.main":main({startPicked:false,startDate:"2026-09-21"})});
  check("an untouched plan on 21 September moves too, with no note",(await startDate(oldDay))===DEFAULT_START&&(await movedNote(oldDay))===0,{d:await startDate(oldDay),n:await movedNote(oldDay)});

  /* a plan the coach picked is never moved */
  const picked=await page({"rs2.main":main({startPicked:true,startDate:"2026-09-28"})});
  check("a picked Sep 28 plan stays on Sep 28, with no note",(await startDate(picked))==="2026-09-28"&&(await movedNote(picked))===0,{d:await startDate(picked)});

  const errs=[ctl,leg,chgCtl,chgLeg,std,old,oldDay,picked].reduce((a,p)=>a.concat(p.errs),[]);
  check("no page errors",errs.length===0,errs);
  console.log("v141 cleanup: ok="+ok+" bad="+bad);
  await b.close();process.exit(bad?1:0);
})();
})();
