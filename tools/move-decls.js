// v110: moves top-level declarations between app files, with the comments right above them and any statement that
// shares their last line (e.g. `const X={};LIST.forEach(...)`). Function declarations are hoisted in the shared scope,
// so moving them never changes behaviour; let/const moves are checked by `node tools/scope-map.js` (load order).
//   node tools/move-decls.js <target.js> name [name...]     appends to apps/kit/src/app/<target.js> (created if missing)
const fs=require("fs"),path=require("path"),acorn=require("./packages").use("acorn");
const dir=process.env.APPDIR||path.join(__dirname,"..","apps","kit","src","app");
const [target,...names]=process.argv.slice(2);if(!target||!names.length)throw new Error("usage: move-decls.js <target.js> name...");
const files=fs.readdirSync(dir).filter(f=>f.endsWith(".js")).sort(),text={};files.forEach(f=>text[f]=fs.readFileSync(path.join(dir,f),"utf8"));
const src=files.map(f=>text[f]).join("");const comments=[];
const ast=acorn.parse(src,{ecmaVersion:"latest",onComment:comments});
const starts=[];let o=0;files.forEach(f=>{starts.push([o,f]);o+=text[f].length;});
const fileAt=p=>{let r=starts[0];for(const s of starts){if(s[0]<=p)r=s;else break;}return r;};
let body;for(const st of ast.body){const e=st.expression;if(e&&e.type==="CallExpression"&&/Function/.test(e.callee.type)){body=e.callee.body.body;break;}}
const declNames=st=>st.type==="FunctionDeclaration"||st.type==="ClassDeclaration"?[st.id.name]:st.type==="VariableDeclaration"?st.declarations.flatMap(d=>d.id.type==="Identifier"?[d.id.name]:[]):[];
const want=new Set(names),picked=[];
body.forEach((st,k)=>{if(declNames(st).some(n=>want.has(n)))picked.push(k);});
const found=new Set(picked.flatMap(k=>declNames(body[k])));const missing=names.filter(n=>!found.has(n));if(missing.length)throw new Error("not found: "+missing.join(" "));
const lineEnd=p=>{const i=src.indexOf("\n",p);return i<0?src.length:i;};
const ranges=[];const taken=new Set();
for(const k of picked){if(taken.has(k))continue;let st=body[k];let a=st.start,b=st.end;taken.add(k);
 // statements that share the last line go along
 let j=k+1;while(j<body.length&&body[j].start<lineEnd(b)&&fileAt(body[j].start)[1]===fileAt(a)[1]){b=body[j].end;taken.add(j);j++;}
 // comments directly above (no blank line), not section banners
 const prevEnd=k>0?body[k-1].end:0;const above=comments.filter(c=>c.end<=a&&c.start>=prevEnd).sort((x,y)=>y.start-x.start);
 for(const c of above){const gap=src.slice(c.end,a);if(/\n\s*\n/.test(gap)||/={5}/.test(c.value)||/\S/.test(gap.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,"")))break;a=c.start;}
 // take the whole line(s): from line start, through the newline after
 const ls=src.lastIndexOf("\n",a-1)+1;if(!/\S/.test(src.slice(ls,a)))a=ls;const le=lineEnd(b);if(!/\S/.test(src.slice(b,le)))b=Math.min(src.length,le+1);
 ranges.push([a,b,declNames(body[k]).concat(...[...taken].filter(x=>x>k&&x<j).map(x=>declNames(body[x])))]);}
ranges.sort((x,y)=>x[0]-y[0]);
let moved="";const cut={};files.forEach(f=>cut[f]=[]);
for(const [a,b,ns] of ranges){const [fo,f]=fileAt(a);if(fileAt(b-1)[1]!==f)throw new Error("range crosses files: "+ns);if(f===target)throw new Error(ns+" already in "+target);
 moved+=src.slice(a,b);if(!moved.endsWith("\n"))moved+="\n";cut[f].push([a-fo,b-fo]);console.log("move",ns.join(","),"from",f);}
for(const f of files){let t=text[f];for(const [a,b] of cut[f].sort((x,y)=>y[0]-x[0]))t=t.slice(0,a)+t.slice(b);if(t!==text[f])fs.writeFileSync(path.join(dir,f),t);}
const tp=path.join(dir,target);const cur=fs.existsSync(tp)?fs.readFileSync(tp,"utf8"):"";
fs.writeFileSync(tp,(cur&&!cur.endsWith("\n")?cur+"\n":cur)+moved);console.log("into",target);
