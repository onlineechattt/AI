const {createCanvas,GlobalFonts}=require('@napi-rs/canvas'),fs=require('fs')
GlobalFonts.registerFromPath('noto-thai.ttf','Thai')
const cards=require('./cards.json'),W=810,H=1440,X=W/2,ink='#182540',paper='#fffbed',red='#cf3836',mint='#7de6c4',gold='#ffcd59'
const frame=createCanvas(W,H),base=createCanvas(W,H);let c
function box(x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function txt(t,x,y,s,col=ink,width=625,font='Thai, Arial, Heiti SC'){
 c.textAlign='center';c.textBaseline='middle'; c.fillStyle=col
 do{c.font='bold '+s--+'px '+font}while(c.measureText(t).width>width&&s>15)
 c.fillText(t,x,y)
}
const lang=process.env.LANG_TITLE||'จีนกลาง',target=process.env.TARGET_FONT||'Heiti SC'
function draw(i){
 c=base.getContext('2d')
 let [n,h,p,t,f]=cards[i],quiz=i===cards.length-3,accent=quiz?gold:i<12?mint:i<20?gold:'#ff9c8d'
 box(0,0,W,H,0,ink)
 for(let y=0;y<H;y+=36)for(let x=9;x<W;x+=36)dot(x,y,1.6,'#33405c')
 txt('นับเลข  /  '+lang,237,112,42,paper,385);txt(process.env.WATERMARK||'',624,111,32,mint,215,'Arial')
 for(let k=0;k<4;k++){box(60+k*175,171,164,9,4,k<=(i<12?0:i<20?1:i<27?2:3)?accent:'#45526d')}
 box(63,273,684,790,52,accent);box(53,258,696,789,52,paper)
 box(95,311,345,77,38,ink);txt(t,267,351,39,paper,310)
 txt(n,400,550,n.length<=2?252:165,ink,615,'Arial')
 for(let x=105;x<700;x+=24)box(x,702,12,4,2,'#dacfb6')
 txt(h,400,827,/[\u0E00-\u0E7F]/.test(h)?69:148,red,602,/[\u0E00-\u0E7F]/.test(h)?'Thai':target)
 txt(p,400,963,60,ink,605,/[\u0E00-\u0E7F]/.test(p)?'Thai':'Arial')
 if(i>=21&&i<=24){
 for(let j=0;j<4;j++){let x=186+j*144;box(x-60,1094,120,97,21,i===21+j?accent:'#374665');txt(cards[20][0].replace(/[^0-9]/g,'')[j],x,1143,63,i===21+j?ink:paper,100,'Arial')}
 }else if(i>=2&&i<12){
 for(let j=0;j<10;j++){let x=108+j*65;dot(x,1142,29,j===i-2?accent:'#374665');txt(String(j),x,1143,34,j===i-2?ink:paper,49,'Arial')}
 }else txt(quiz?'?   ?   ?':i<2?'ฟัง   •   พูด   •   ลองเอง':i<20?'สิบ   ร้อย   พัน   หมื่น   แสน   ล้าน':'พัน    ร้อย    สิบ    หน่วย',400,1144,38,accent)
 txt(f,400,1243,45,paper)
}
function paint(i,a,q){
 c=frame.getContext('2d');c.drawImage(base,0,0)
 c.save();c.translate(611,300+5*Math.sin(a*4)-20*Math.exp(-a*8))
 for(let j of [-1,1])dot(j*57,-43,33,'#0c1427')
 dot(0,0,78,ink);dot(0,0,72,'white')
 for(let j of [-1,1]){dot(j*32,-8,20,ink);dot(j*31,-13,6,'white');dot(j*51,20,9,'#ffabaa')}
 dot(0,9,8,ink);c.beginPath();c.arc(0,18,13,0,Math.PI);c.strokeStyle=ink;c.lineWidth=5;c.stroke()
 for(let j of [-1,1])box(j*77-11,-19,22,51,10,gold)
 c.restore()
 box(112,1307,580,10,5,'#445271');box(112,1307,Math.max(10,580*(i===cards.length-3?1-q:q)),10,5,gold)
}
if(process.argv[2]==='preview'){cards.forEach((_,i)=>{draw(i);paint(i,1,.5);fs.writeFileSync('card'+i+'.png',frame.toBuffer('image/png'))})}
else{
const cuts=require('./cuts.json');if(cuts[0]!==0||cuts.at(-1)<60||cuts.at(-1)>120||cuts.some((x,i)=>i&&x<=cuts[i-1]))throw Error('timing');if(cuts.length!==cards.length+1)throw Error('cuts')
for(let i=0;i<cards.length;i++){draw(i);for(let k=Math.round(cuts[i]*30);k<Math.round(cuts[i+1]*30);k++){let a=k/30-cuts[i];paint(i,a,a/(cuts[i+1]-cuts[i]));let b=frame.data(),off=0;while(off<b.length)off+=fs.writeSync(1,b,off,b.length-off)}}
}
