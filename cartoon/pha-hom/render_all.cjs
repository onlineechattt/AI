const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
await p.goto('file://'+path.resolve(__dirname,'story.html'));
await p.evaluate(()=>Promise.all(['400 20px Kanit','500 20px Kanit','700 20px Kanit'].map(f=>document.fonts.load(f,'ก'))));
const only=process.argv.slice(2).map(Number);const list=only.length?only:[...Array(23)].map((_,i)=>i+1);
for(const d of ['sub','clean']) fs.mkdirSync(path.resolve(__dirname,'frames',d),{recursive:true});
for(const n of list){for(const [d,ns] of [['sub',false],['clean',true]]){
  try{await p.evaluate(([k,ns])=>render(k,ns),[n+'b',ns]);}catch(e){console.log('FAIL',n,e.message);continue;}
  await p.screenshot({path:path.resolve(__dirname,'frames',d,`sc${String(n).padStart(2,'0')}.png`)});}}
await b.close();console.log('done',list.join(','));})();
