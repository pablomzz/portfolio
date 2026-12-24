// Fast data checks (step 7), no browser: node unit/data-check.js [srcdir]
// Loads apps/kit/src/data/*.js once per goal in a sandbox and checks the content the page relies on.
const fs=require("fs"),path=require("path"),vm=require("vm");
const src=process.argv[2]||path.join(__dirname,"..","..","apps","kit","src");
// v106: packs are JSON (apps/kit/src/packs/*.json), joined into the data scripts the same way build.js does.
const packCheck=require(path.join(__dirname,"..","..","tools","pack-check.js"));
const pdir=path.join(src,"packs"),virt={};
(fs.existsSync(pdir)?fs.readdirSync(pdir).filter(f=>f.endsWith(".json")):[]).forEach(f=>{const p=JSON.parse(fs.readFileSync(path.join(pdir,f),"utf8"));
 const probs=packCheck(p,f);console.log((probs.length?"  FAIL ":"  ok ")+f+" passes the pack check "+probs.slice(0,5).join("; "));if(probs.length)process.exitCode=1;
 /* v184 (lean core): one required target a week (the core, index 0); \"extra\" holds at most five. */
 const badW=p.weeks.filter(w=>w.target.length!==1||w.c!==0||(w.extra&&w.extra.length>5));
 console.log((badW.length?"  FAIL ":"  ok ")+f+" week targets: exactly 1 required (the core, index 0), at most 5 extra"+(badW.length?" (weeks "+badW.map(w=>w.n).join(",")+")":""));if(badW.length)process.exitCode=1;
 const {_var,...body}=p;virt["05-pack-"+f.replace(/\.json$/,"")+".js"]="const "+_var+"="+JSON.stringify(body)+";";});
const files=fs.readdirSync(path.join(src,"data")).filter(f=>f.endsWith(".js")).concat(Object.keys(virt)).sort();
const code=files.map(f=>virt[f]||fs.readFileSync(path.join(src,"data",f),"utf8")).join("\n")+"\n;({RESOURCES,WEEKS,CARDS,COMPETENCIES,PARTS,PHASES,PACK,WEEK0,PREP_WEEKS,CLOSE_WEEK})";
let bad=0;const ok=(c,m)=>{console.log((c?"  ok ":"  FAIL ")+m);if(!c)bad++;};

for(const goal of ["ai","atl","fdpm","safety","aen"]){
 const store={"rs2.goal":goal};
 const ctx={localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},
   location:{hash:"",search:""},navigator:{language:"en"},document:{documentElement:{lang:"en"}},window:{},console};
 ctx.window=ctx;let d;
 try{d=vm.runInNewContext(code,ctx,{timeout:5000});}catch(e){ok(false,goal+": data loads ("+e.message+")");continue;}
 const ids=new Set(d.RESOURCES.map(r=>r.id));
 ok(d.WEEKS.length===36&&d.WEEKS.every((w,i)=>w.n===i+1),goal+": 36 weeks numbered 1-36");
 ok(d.PARTS.length===3&&d.PHASES.length===9,goal+": 3 parts, 9 phases");
 ok(d.COMPETENCIES.length===8,goal+": 8 skills");
 const extra=[d.WEEK0,d.PREP_WEEKS&&d.PREP_WEEKS[2],d.PREP_WEEKS&&d.PREP_WEEKS[3],d.CLOSE_WEEK].filter(Boolean);
 const miss=[];for(const w of d.WEEKS.concat(extra)){if(w.cr&&!ids.has(w.cr))miss.push(w.n+":"+w.cr);(w.learn||[]).forEach(x=>{const i=Array.isArray(x)?x[0]:x;if(!ids.has(i))miss.push(w.n+":"+i);});}
 ok(miss.length===0,goal+": every week's Library ids exist "+miss.slice(0,5).join(" "));
 ok(d.WEEKS.every(w=>w.c===0&&w.target.length===1),goal+": every week has one required target, the core (index 0)");
 const comp=new Set(d.COMPETENCIES.map(c=>c.id));
 if(goal!=="ai"){
  ok(d.CARDS.length===(goal==="aen"?30:61),goal+": "+(goal==="aen"?30:61)+" recall cards");
  ok(d.PREP_WEEKS[2]===d.PACK.prep["2"]&&d.PREP_WEEKS[3]===d.PACK.prep["3"]&&d.CLOSE_WEEK===d.PACK.close&&d.WEEK0===d.PACK.week0,goal+": prepare, closing and Week 0 come from its own pack");
  ok(d.CARDS.every(c=>c.length===5&&comp.has(c[1])&&/^https:\/\//.test(c[4])),goal+": each card has a skill and an https source");
  ok(new Set(d.CARDS.map(c=>c[0])).size===d.CARDS.length,goal+": card ids unique");
 } else ok(d.CARDS.length===33&&d.PREP_WEEKS[2]===d.PACK.prep["2"],"ai: 33 recall cards, its own pack");
 ok(ids.size===d.RESOURCES.length,goal+": Library ids unique");
 /* 261025 (coach panel rerun): an extra week's core index points at one of its targets, so only that target is the core */
 ok(extra.every(w=>Number.isInteger(w.c)&&w.c>=0&&w.c<w.target.length),goal+": Week 0, the prep weeks and the closing week each have one core target",extra.filter(w=>!(w.c<w.target.length)).map(w=>w.n));
 /* v185 (Version C): a core read over 30 minutes names the part to read (crs: {sec, m}); no core read asks for more than 30 minutes. */
 {const mins={},cert={};d.RESOURCES.forEach(r=>{mins[r.id]=r.m;if(r.f==="cert")cert[r.id]=1;});const badC=[];
  /* v185: these weeks keep their whole core read until its source is read (Pablin, 2026-10-19). Remove a week from this list when its crs is written. */
  const UNCHECKED={atl:[3,4,5,28],fdpm:[4,5,7,9,14,20,26,30],aen:[5,6,15,28]};
  /* 261025: a test (format cert) is not a read and cannot be sliced, so its length is not checked; a crs on it still is. */
  d.WEEKS.forEach(w=>{if(!w.cr||(UNCHECKED[goal]||[]).includes(w.n))return;const c=w.crs;
   if(c!==undefined&&(!c||typeof c.sec!=="string"||!c.sec.trim()||!Number.isInteger(c.m)||c.m<1||c.m>30))badC.push(w.n+" (crs)");
   if(!cert[w.cr]&&(mins[w.cr]||0)>30&&(!c||c.m>30))badC.push(w.n+" "+w.cr+" "+(mins[w.cr]||0)+"m");});
  ok(badC.length===0,goal+": every core read is at most 30 minutes (a longer item names its part in crs)"+(badC.length?" (weeks "+badC.join(", ")+")":""));}
 ok(d.RESOURCES.length===327,goal+": the Library is the same 327 items in every reinvention (290 + 12 from cards 2 and 3 + 25 from card 4)");
}
// v105: app code reads goal differences from PACK or FEAT, never from GOAL (store names are the one exception).
{const app=fs.readdirSync(path.join(src,"app")).filter(f=>f.endsWith(".js"));const hits=[];
 app.forEach(f=>fs.readFileSync(path.join(src,"app",f),"utf8").split("\n").forEach((l,i)=>{if(/GOAL\s*[!=]==/.test(l)&&!/name=GOAL\+/.test(l))hits.push(f+":"+(i+1));}));
 ok(hits.length===0,"app files never test GOAL directly "+hits.join(" "));}
if(process.exitCode)bad++;
console.log(bad?"=== DATA-CHECK: "+bad+" FAILURE(S) ===":"=== DATA-CHECK SUMMARY: ALL PASS ===");process.exit(bad?1:0);
