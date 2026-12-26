/* Serves one built page over http://127.0.0.1 for a suite that reloads it. A reload of a file:// page in Chromium
   sometimes loses the newest localStorage write, so such a suite can fail while the page saves correctly.
   Usage: const url = await require("./serve")("reinvention-kit.html"); */
const http=require("http"),fs=require("fs"),path=require("path");
module.exports=name=>new Promise((done,fail)=>{
  const page=fs.readFileSync(path.join(__dirname,name));
  const server=http.createServer((req,res)=>{
    if(req.url!=="/"+name){res.writeHead(404);res.end();return;}
    res.writeHead(200,{"content-type":"text/html; charset=utf-8"});res.end(page);});
  server.on("error",fail);
  server.listen(0,"127.0.0.1",()=>{server.unref();done("http://127.0.0.1:"+server.address().port+"/"+name);});
});
