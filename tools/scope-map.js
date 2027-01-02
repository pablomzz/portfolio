// v107: map of the app code. All app files share one function scope (the IIFE that closes at the end of 22-boot.js),
// so any file can use any other file's top-level names. This lists, per file, what it defines and which other files it
// reads from, and fails on two definitions of one name. It is the first step to real modules: once the map is
// small enough, each "uses" line becomes an import.   node tools/scope-map.js [--md]
const walk=require("./packages").use("acorn-walk");
const A=require("./app-scope.js")();const {files,body,defs,dup}=A,fileAt=A.fileAt;
const uses={};files.forEach(f=>uses[f]=new Set());
A.refs.forEach(r=>{if(defs[r.name]!==r.from)uses[r.from].add(defs[r.name]);});
// v110: load order. Code that runs while the page loads (top-level statements, initialisers, callbacks passed to calls
// made at the top level) must not read a let/const/class declared further down: that throws before the page starts.
const declAt={};body.forEach((st,k)=>{if(st.type==="VariableDeclaration"||st.type==="ClassDeclaration"){const ids=[];if(st.type==="ClassDeclaration")ids.push(st.id.name);else st.declarations.forEach(d=>walk.fullAncestor(d.id,n=>{if(n.type==="Identifier")ids.push(n.name);}));ids.forEach(n=>{declAt[n]=k;});}});
const early=[];
function loadRefs(node,k,parent){if(!node||typeof node.type!=="string")return;
 if(node.type==="FunctionDeclaration")return;
 if(node.type==="FunctionExpression"||node.type==="ArrowFunctionExpression"){ // runs now only when called at once, or handed to an array method
  const sync=parent&&parent.type==="CallExpression"&&(parent.callee===node||(parent.callee.type==="MemberExpression"&&/^(forEach|map|filter|reduce|some|every|find|findIndex|sort|flatMap)$/.test(parent.callee.property.name||"")));
  if(!sync)return;}
 if(node.type==="Identifier"&&declAt[node.name]!=null&&declAt[node.name]>k&&!(parent&&parent.type==="MemberExpression"&&parent.property===node&&!parent.computed)&&!(parent&&parent.type==="Property"&&parent.key===node&&!parent.computed))early.push(node.name+" used in "+fileAt(node.start)+" before its declaration in "+defs[node.name]);
 for(const key in node){if(key==="type"||key==="start"||key==="end")continue;const v=node[key];if(Array.isArray(v))v.forEach(c=>loadRefs(c,k,node));else if(v&&typeof v.type==="string")loadRefs(v,k,node);}}
body.forEach((st,k)=>loadRefs(st,k,null));
const md=process.argv.includes("--md");
// reads from a LATER file are cycles: they work today only because functions are called after everything has loaded
const back=[];files.forEach((f,i)=>uses[f].forEach(g=>{if(files.indexOf(g)>i)back.push(f+" -> "+g);}));
if(md){console.log("| File | Defines | Reads from |\n|---|---|---|");files.forEach(f=>console.log("| "+f+" | "+Object.values(defs).filter(x=>x===f).length+" | "+[...uses[f]].sort().join(", ")+" |"));}
else files.forEach(f=>console.log(f.padEnd(28),"defines",String(Object.values(defs).filter(x=>x===f).length).padStart(3),"· reads from",uses[f].size,"files"));
console.log((back.length?"  FAIL ":"  ok ")+"no file reads from a later file ("+back.length+")");if(process.argv.includes("--cycles"))back.forEach(x=>console.log("   "+x));
console.log((dup.length?"  FAIL ":"  ok ")+"no name is defined in two app files "+dup.slice(0,5).join("; "));
console.log((early.length?"  FAIL ":"  ok ")+"nothing that runs at load reads a later let/const "+[...new Set(early)].slice(0,8).join("; "));
console.log(dup.length||early.length||back.length?"=== SCOPE-MAP FAIL":"=== SCOPE-MAP SUMMARY: ALL PASS ===");process.exit(dup.length||early.length||back.length?1:0);
