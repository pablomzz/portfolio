// v106: checks one goal pack (apps/kit/src/packs/<id>.json) before it goes into the page. Used by build.js and tests/unit/data-check.js.
// Returns a list of problems; empty means the pack is fine. Library ids that weeks point to are checked in data-check, where the Library is loaded.
const isStr=x=>typeof x==="string"&&x.trim().length>0;
module.exports=function check(p,name){
 const e=[],need=k=>{if(p[k]==null)e.push(name+": missing field "+k);};
 ["_var","phases","parts","comps","weeks","cards","week0","prep","close","targets","placebar","profile","kata","roles","personas","personaShort","tour0","tagline","taglineTitle","title","newsIntro","fieldExample","jobExample","dropLine","rev","atlRoute","makeYours","ownSpace","journey","mark"].forEach(need);
 if(e.length)return e;
 if(!/^[A-Z][A-Z0-9_]*$/.test(p._var))e.push(name+": _var must be an upper-case constant name");
 if(p.phases.length!==9)e.push(name+": 9 phases expected");
 if(p.parts.length!==3)e.push(name+": 3 parts expected");
 p.parts.forEach((x,i)=>["name","say","drop","tgt"].concat(i?["challenge","honest","tracks"]:[]).forEach(k=>{if(x[k]==null)e.push(name+": part "+(i+1)+" missing "+k);}));
 const ids=p.comps.map(c=>c.id);
 if(ids.join()!=="C1,C2,C3,C4,C5,C6,C7,C8")e.push(name+": skills must be C1 to C8 in order");
 p.comps.forEach(c=>{if(!isStr(c.n)||!isStr(c.l0)||!Array.isArray(c.l)||c.l.length!==4)e.push(name+": skill "+c.id+" needs a name, l0 and four levels");});
 const week=(w,where,lean)=>{["t","connect","build","field","publish"].forEach(k=>{if(!isStr(w[k]))e.push(name+": "+where+" missing "+k);});
   if(!Array.isArray(w.target)||(lean?w.target.length!==1:w.target.length<3))e.push(name+": "+where+(lean?" needs exactly 1 required target (v184: the core)":" needs at least 3 targets"));
   if(Array.isArray(w.target)&&!w.target.every(isStr))e.push(name+": "+where+" has an empty target (v184: the core was null on some weeks in v183)");
   if(lean?w.c!==0:!(w.c>=0&&w.c<8))e.push(name+": "+where+(lean?" core index must be 0 (one target a week)":" core index out of range"));
   if(w.extra!=null&&(!Array.isArray(w.extra)||w.extra.length>5))e.push(name+": "+where+" extra must be a list of at most 5");
   if(!Array.isArray(w.learn)||!w.learn.every(x=>Array.isArray(x)&&isStr(x[0])))e.push(name+": "+where+" learn must be [[id,note?]]");};
 if(p.weeks.length!==36)e.push(name+": 36 weeks expected");
 p.weeks.forEach((w,i)=>{if(w.n!==i+1)e.push(name+": week "+(i+1)+" is numbered "+w.n);week(w,"week "+w.n,true);});
 week(p.week0,"week 0");week(p.prep["2"],"prep 2");week(p.prep["3"],"prep 3");week(p.close,"closing week");
 if(p.week0.n!==0||p.prep["2"].n!==37||p.prep["3"].n!==38||p.close.n!==39)e.push(name+": extra weeks must be numbered 0, 37, 38, 39");
 if(p.cards.length<30)e.push(name+": at least 30 recall cards expected");
 const seen=new Set();p.cards.forEach(c=>{if(!Array.isArray(c)||c.length!==5)return e.push(name+": card shape [id,skill,q,a,url]");
   if(seen.has(c[0]))e.push(name+": duplicate card "+c[0]);seen.add(c[0]);
   if(!ids.includes(c[1]))e.push(name+": card "+c[0]+" has unknown skill "+c[1]);
   if(c[4]!==""&&!/^https:\/\//.test(c[4]))e.push(name+": card "+c[0]+" source must be https or empty");});
 ["2","3"].forEach(k=>{const t=p.targets[k];if(!t||!ids.every(i=>t[i]>=0&&t[i]<=4))e.push(name+": targets for part "+k+" need C1-C8 levels 0-4");});
 (p.library||[]).forEach(r=>{if(!/^[A-Z]{3}-\d+$/.test(r.id)||!/^https:\/\//.test(r.u)||!isStr(r.why)||!isStr(r.a)||!isStr(r.w))e.push(name+": library item "+r.id+" needs id, https url, why, a and w");});
 return e;
};
