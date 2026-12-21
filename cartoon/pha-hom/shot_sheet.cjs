const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1700,height:1000},deviceScaleFactor:1});
await p.goto('file://'+path.resolve(__dirname,'sheet.html'));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.screenshot({path:path.resolve(__dirname,'storyboard_sc04-09_v2.png'),fullPage:true});await b.close();})();
