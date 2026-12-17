import fs from "node:fs";
const urls=fs.readFileSync("u.txt","utf8").split("\n").filter(Boolean);
const model=u=>{const m=u.match(/(a\d{3})|fullface-asama-\d+|xe-dap|tre-em|kinh-mu/);return m?m[0]:"x"};
// ưu tiên: mỗi model 1 trang trước
const seen=new Set(),first=[],rest=[];
for(const u of urls){const k=model(u);if(!seen.has(k)){seen.add(k);first.push(u)}else rest.push(u)}
const order=[...first,...rest];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,fail=0;
for(const u of order){
  const slug=u.replace(/^https:\/\/asamahelmet\.vn\//,"").replace(/\/$/,"");
  const f=`pages/${slug}.txt`;
  if(fs.existsSync(f)&&fs.statSync(f).size>500)continue;
  for(let t=0;t<4;t++){
    try{
      const r=await fetch("https://r.jina.ai/"+u,{headers:{Accept:"text/plain"},signal:AbortSignal.timeout(60000)});
      const txt=await r.text();
      if(r.status===429||/rate limit/i.test(txt.slice(0,300))){await sleep(20000);continue}
      if(r.ok&&txt.length>500){fs.writeFileSync(f,txt);ok++;break}
    }catch(e){await sleep(5000)}
    if(t===3)fail++;
  }
  console.log(new Date().toISOString().slice(11,19),ok,fail,slug);
  await sleep(3200);
}
console.log("DONE",ok,fail);
