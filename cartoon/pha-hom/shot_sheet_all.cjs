const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1900,height:1000},deviceScaleFactor:1});
await p.goto('file://'+path.resolve(__dirname,'sheet_all.html'));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.screenshot({path:path.resolve(__dirname,'storyboard_all_23.png'),fullPage:true});await b.close();})();
