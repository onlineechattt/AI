const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
const D=__dirname, HI='/tmp/claude-0/s/653399381486/scratchpad/hi';
const V={1:['crop',440],2:['fit',520],3:['fit',490],4:['fit',450],5:['fit',640],6:['fit',600],7:['fit',590],8:['crop',690],9:['fit',670],10:['crop',560],11:['fit',520],12:['crop',640],13:['full',640],14:['full',640],15:['fit',600],16:['fit',720],17:['crop',690],18:['fit',480],19:['crop',640],20:['crop',450],21:['crop',470],22:['fit',700]};
const SUB={1:'บางเรื่อง ยังฝากไว้',2:'มารับงานซ่อมประตู',3:'ยายมีอะไรอยากฝากไหมครับ',4:'อยากให้หลานสบาย แม่รู้ว่าช่วยอะไรได้',5:'ขอช่วยจัดของให้น้องนะครับ',6:'ตอนอาบน้ำ ให้หลานสบายๆ',7:'แม่เคยทำแบบนี้ให้หนูเหมือนกัน',9:'อยากให้รู้ตรงกัน',10:'ให้ทุกคนช่วยกันดูแล',11:'ลองให้ทุกคนช่วยกัน',12:'ไม่รู้จะเริ่มยังไง',13:'ช่วยกันดูแล เริ่มจากรู้ตรงกัน',14:'อบอุ่นดีนะ',16:'ดูแลเรื่องเล็กๆ ไว้ด้วย',18:'ขอบใจนะ',19:'ไปดีนะครับยาย',21:'วันนี้อบอุ่นเป็นพิเศษ'};
const nn=n=>String(n).padStart(2,'0');
(async()=>{const b=await chromium.launch();
 for(const d of ['youtube/sub','youtube/clean','tiktok/sub','tiktok/clean']) fs.mkdirSync(path.join(D,'frames',d),{recursive:true});
 fs.mkdirSync(HI,{recursive:true});
 const load=async(dsf)=>{const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:dsf});p.on('pageerror',e=>console.log('ERR',e.message));
   await p.goto('file://'+path.join(D,'story.html'));await p.evaluate(()=>Promise.all(['400 20px Kanit','500 20px Kanit','700 20px Kanit'].map(f=>document.fonts.load(f,'ก'))));return p;};
 const list=process.argv.slice(2).map(Number); const L=list.length?list:[...Array(22)].map((_,i)=>i+1);
 const yt=await load(1.5), hi=await load(3);
 for(const n of L){
   for(const [d,ns] of [['sub',false],['clean',true]]){await yt.evaluate(([k,ns])=>render(k,ns),[n+'b',ns]);await yt.screenshot({path:path.join(D,'frames/youtube',d,`sc${nn(n)}.png`)});}
   await hi.evaluate(k=>render(k,true),n+'b');await hi.screenshot({path:path.join(HI,`sc${nn(n)}.jpg`),type:'jpeg',quality:95});
 }
 const v=await b.newPage({viewport:{width:1080,height:1920}});await v.goto('file://'+path.join(D,'vert.html'));await v.evaluate(()=>document.fonts.load('700 60px Kanit','ก'));
 for(const n of L){const [m,cx]=V[n];
   for(const [d,s] of [['sub',SUB[n]||''],['clean','']]){await v.evaluate(([a,m,cx,s,n])=>setV(a,m,cx,s,n),['file://'+path.join(HI,`sc${nn(n)}.jpg`),m,cx,s,n]);await v.screenshot({path:path.join(D,'frames/tiktok',d,`sc${nn(n)}.png`)});}}
 await b.close();console.log('done',L.length);})();
