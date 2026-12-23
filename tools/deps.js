// v110: who needs whom in the app code, by name (scope-aware).
//   node tools/deps.js name...                    direct needs of each name
//   node tools/deps.js --edges                    every read from a later file, grouped by file pair
//   node tools/deps.js --closure <file> name...   what those names need, transitively, that lives in <file> or later
const A=require("./app-scope.js")();const {defs,vars,idx}=A;
const deps={};for(const n in vars){const v=vars[n],d=v.defs[0].node,set=new Set();
 const lo=(v.defs[0].type==="Variable"?v.defs[0].parent:d).range,within=p=>p>=lo[0]&&p<lo[1];
 A.refs.forEach(r=>{if(r.name!==n&&within(r.at))set.add(r.name);});deps[n]=set;}
const mode=process.argv[2];
if(mode==="--edges"){const E={};A.refs.forEach(r=>{const g=defs[r.name];if(idx(g)>idx(r.from)){const k=r.from+" -> "+g;(E[k]=E[k]||new Set()).add(r.name);}});for(const k in E)console.log(k+": "+[...E[k]].join(" "));}
else if(mode==="--closure"){const lim=process.argv[3],ns=process.argv.slice(4),seen=new Set(ns),q=[...ns];
 while(q.length){const x=q.pop();for(const y of deps[x]||[]){if(idx(defs[y])>=idx(lim)&&!seen.has(y)){seen.add(y);q.push(y);}}}
 const by={};[...seen].forEach(n=>{(by[defs[n]]=by[defs[n]]||[]).push(n);});for(const f in by)console.log(f+": "+by[f].join(" "));}
else for(const n of process.argv.slice(2))console.log(n+"@"+defs[n],"needs:",[...(deps[n]||[])].map(y=>y+"@"+defs[y].slice(0,3)).join(" "));
module.exports={deps};
