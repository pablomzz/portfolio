// v110: one reader of the app code for the code tools. Parses apps/kit/src/app as the one shared scope it runs in and resolves
// every name properly (a local variable or parameter with the same name as a top-level one is not a use of it).
const fs=require("fs"),path=require("path"),{use}=require("./packages"),acorn=use("acorn"),escope=use("eslint-scope");
module.exports=function read(dir){
 dir=dir||process.env.APPDIR||path.join(__dirname,"..","apps","kit","src","app");
 const files=fs.readdirSync(dir).filter(f=>f.endsWith(".js")).sort(),text=files.map(f=>fs.readFileSync(path.join(dir,f),"utf8"));
 const src=text.join("");const ast=acorn.parse(src,{ecmaVersion:2022,sourceType:"script",ranges:true});
 const starts=[];let o=0;files.forEach((f,i)=>{starts.push([o,f]);o+=text[i].length;});
 const fileAt=p=>{let f=starts[0][1];for(const [s,n] of starts){if(s<=p)f=n;else break;}return f;};
 let fn=null;for(const st of ast.body){const e=st.expression;if(st.type==="ExpressionStatement"&&e&&e.type==="CallExpression"&&/Function/.test(e.callee.type)){fn=e.callee;break;}}
 if(!fn)throw new Error("could not find the app IIFE");
 const sm=escope.analyze(ast,{ecmaVersion:2022,sourceType:"script"});const scope=sm.acquire(fn);
 const defs={},dup=[],vars={};
 for(const v of scope.variables){if(v.name==="arguments"||!v.defs.length)continue;const fs2=[...new Set(v.defs.map(d=>fileAt(d.name.range[0])))];if(fs2.length>1)dup.push(v.name+" in "+fs2.join(" and "));defs[v.name]=fs2[0];vars[v.name]=v;}
 const refs=[];for(const n in vars)for(const r of vars[n].references)refs.push({name:n,from:fileAt(r.identifier.range[0]),at:r.identifier.range[0],ref:r});
 return {files,src,ast,body:fn.body.body,fileAt,defs,dup,vars,refs,idx:f=>files.indexOf(f)};
};
