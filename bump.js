// node bump.js <n> [yymmdd] : sets the version number and, if given, the publishing date.
// The label on the page is <yymmdd>.<n>, for example 261007.85. Without a date the last one is kept.
const fs=require("fs"),v=process.argv[2],given=process.argv[3];
if(!/^\d+$/.test(v||""))throw new Error("usage: node bump.js <n> [yymmdd]");
const meta=fs.readFileSync("apps/kit/src/data/00-meta.js","utf8");
const date=given||((meta.match(/KIT_DATE="(\d{6})"/)||[])[1]);
if(!/^\d{6}$/.test(date||""))throw new Error("no publishing date: give one as the second argument (yymmdd)");
const label=date+"."+v;
const ed=(f,re,rep)=>{const s=fs.readFileSync("apps/kit/src/"+f,"utf8");if(!re.test(s))throw new Error("pattern not found in "+f+": "+re);fs.writeFileSync("apps/kit/src/"+f,s.replace(re,rep));};
ed("data/00-meta.js",/const KIT_VERSION=\d+,KIT_DATE="\d{6}"/,'const KIT_VERSION='+v+',KIT_DATE="'+date+'"');
ed("shell.html",/content="Reinvention Kit [\d.]+"/,'content="Reinvention Kit '+label+'"');
ed("shell.html",/Reinvention Kit · Version [\d.]+/,"Reinvention Kit · Version "+label);
// package.json carries the same number as 0.<n>.0 for tools that expect semver (2026-10-22).
if(fs.existsSync("package.json")){const pk=JSON.parse(fs.readFileSync("package.json","utf8"));pk.version="0."+v+".0";fs.writeFileSync("package.json",JSON.stringify(pk,null,2)+"\n");}
console.log("version",label);
