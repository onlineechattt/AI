const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.resolve(__dirname,'story.html'));
await p.evaluate(()=>Promise.all(['400 20px Kanit','500 20px Kanit','700 20px Kanit'].map(f=>document.fonts.load(f,'ก'))));
for(const n of (process.argv.slice(2).length?process.argv.slice(2):[4,5,6,7,8,9])){await p.evaluate(n=>render(isNaN(+n)?n:+n),n);await p.screenshot({path:path.resolve(__dirname,`story/sc${String(n).padStart(2,'0')}.png`)});}
await b.close();})();
