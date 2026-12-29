const {createCanvas,GlobalFonts}=require('@napi-rs/canvas'),fs=require('fs')
GlobalFonts.registerFromPath('noto-thai.ttf','Thai')
let i=+process.argv[2],d='0'+i+'/',data=JSON.parse(fs.readFileSync(d+'plan.json')),cuts=data.cuts,F=24,B=createCanvas(720,1280),c=B.getContext('2d'),g=Math.ceil(i/3),t,s,u,a,b,m
const K=['','#283959','#203956','#283d43'][g],W='#ffffff',R=['','#e55c56','#d84934','#e56235'][g],G='#148777',Y='#ffca54',L='#87cbee',M='#87dfc4',P='#ffc8aa',V='#9d94e8',D='#f8e8c3',cream='#fffbed'
function group(x,y,z,r,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);fn();c.restore()}
function shape(f,o,w){if(f){c.fillStyle=f;c.fill()}if(o){c.strokeStyle=o;c.lineWidth=w;c.stroke()}}
function rect(x,y,w,h,f,r=12,o=K,l=4){c.beginPath();c.roundRect(x,y,w,h,r);shape(f,o,l)}
function dot(x,y,r,f,o=null,l=4,ry=r){c.beginPath();c.ellipse(x,y,r,ry,0,0,7);shape(f,o,l)}
function line(q,o=K,w=4,f=null){c.beginPath();for(let j=0;j<q.length;j+=2)c.lineTo(q[j],q[j+1]);shape(f,o,w)}
function arc(x,y,r,start,end,o=K,w=4){c.beginPath();c.arc(x,y,r,start,end);shape(null,o,w)}
function tx(v,x,y,size,col=K,width=640){c.textBaseline='middle';c.textAlign='center';c.fillStyle=col;do{c.font='bold '+size--+'px Thai, Arial'}while(c.measureText(v).width>width&&size>14);c.fillText(v,x,y)}
function label(v,x,y,w,f=W,sz=32){rect(x-w/2,y-32,w,64,f,28,K,3);tx(v,x,y+3,sz,K,w-22)}
function arrow(x,y,X,Z,o=R){line([x,y,X,Z],o,6);group(X,Z,1,Math.atan2(Z-y,X-x),()=>line([-17,-10,0,0,-17,10],o,6))}
function spark(x,y,z=1){group(x,y,z,.14*Math.sin(t*3),()=>{line([-14,0,14,0],R,6);line([0,-14,0,14],R,6)})}
function book(x,y,z,f,open=true){group(x,y,z,0,()=>{if(!open){rect(-93,-61,186,130,f);rect(-82,43,171,20,W,6);tx('?',0,-3,70);return}
for(let j of [-1,1]){c.save();c.scale(j,1);rect(0,-60,112,135,f);line([1,-48,26,-62,97,-68,97,49,30,54,1,68,1,-48],K,4,cream);for(let k=0;k<4;k++)line([19,-26+19*k,79,-34+19*k],'#a2afae',5);c.restore()}})}
function kid(x,y,z,f,dad=false,talk=false){group(x,y,z,0,()=>{
 dot(0,126,110,'#28395919',null,0,13);rect(-76,33,152,89,f,38);dot(-87,0,17,P,K);dot(87,0,17,P,K)
 dot(0,-18,91,K);dot(0,-1,85,P,K,4,75)
 for(let j=-2;j<=2;j++)dot(j*30,-62-Math.abs(j)*2,31,K)
 for(let j of [-1,1]){dot(j*32,0,7,K,null,0,Math.sin(t*2.3)>.986?1:11);dot(j*53,22,14,'#f29278',null,0,7);if(dad)dot(j*33,1,28,null,K)}
 if(dad)line([-5,0,5,0])
 if(talk)dot(0,30,12,K,null,0,9+6*Math.sin(t*16));else arc(0,19,15,.25,2.9)
 for(let j of [-1,1]){let h=90+j*9*Math.sin(t*3);line([j*59,83,j*97,h],K,25);line([j*59,83,j*97,h],f,17);dot(j*97,h,16,P,K)}
})}
function animal(x,y,z,duck,leaf){group(x,y+4*Math.sin(t*4),z,0,()=>{
 if(!duck)for(let j of [-1,1]){dot(j*26,-63,17,W,K,4,52);dot(j*26,-67,7,P,null,0,31)}
 dot(-7,49,65,duck?Y:W,K,4,41);dot(10,0,53,duck?Y:W,K)
 dot(31,-8,6,K);dot(56,10,duck?26:7,duck?R:P,K,3,duck?9:6);dot(14,12,10,P)
 for(let j of [-1,1])line([j*21,90,j*25+11*Math.sin(6*t)*j,103,j*25+12+11*Math.sin(6*t)*j,103],R,7)
 if(leaf){line([-42,46,-67,-142],G,8);dot(-9,-135,115,M,K,4,29);line([-105,-135,89,-135],G)}
})}
function rain(x,y,w){for(let k=0;k<20;k++){let h=(k*63+t*163)%222;line([x+(k*53)%w,y+h,x+(k*53)%w-5,y+h+12],'#6daacd',4)}}
function family(){
let dual=s===0||s===4&&i===2
if(dual){
for(let j=0;j<2;j++){
 let x=204+312*j;rect(x-145,366,290,505,j?'#fff0cf':'#dbf1ff',36,K,3)
 kid(x,608+5*b,.98,j?Y:M,i===3&&!j,j&&i===3)
 if(i===2){tx(j?'5 + 5 + 5':'15',x,437,58);for(let n=0;n<3;n++)rect(x-112+n*77,767,68,35,n<Math.ceil(3*u)?j?R:G:W,9)}
 else {book(x,745,.84,j?Y:M,i===3||!j);tx(i===1?j?'?':'…':j?'ลูก':'พ่อ',x,439,52)}
 label(i===1?j?'ลองนึก':'อ่านซ้ำ':i===2?j?'แบ่ง 3 วัน':'วันเดียว':j?'ลูกเล่า':'พ่อเล่า',x,882,220,j?Y:M)
}return}
if(i===1){
 if(s===1||s===3||s===4){rain(182,365,357);let z=s===3?Math.max(0,Math.min(1,(u-.43)*8)):0;c.save();c.globalAlpha=1-z;book(360,763,2.05,M,true);animal(320+78*u,554,1.21,false,s===4);c.globalAlpha=z;book(360,763,2.05,M,false);tx('จำได้ไหม?',360,508,67,G);c.restore();if(s===4)label('ใบไม้ = ร่ม',360,897,314,Y)}
 else {kid(360,559,1.63,M,false,s===5);book(360,790,1.45,Y,false);label(s===2?'ใช้อะไรบังฝน?':'จำอะไรได้บ้าง?',360,352,386,W);spark(565,475)}
}else if(i===2){
 if(s===1||s===2){for(let j=0;j<3;j++){let x=165+j*195;rect(x-86,414,172,230,W,17);rect(x-86,414,172,60,j===0||s===2?Y:D,16);tx('วันที่ '+(j+1),x,449,31);tx(s===1&&j?'–':s===1?'15':'5',x,545,75);tx('นาที',x,606,28);if(s===2||!j)arc(x,554,67,-1.57,-1.57+6.27*Math.min(1,3*u/(s===2?j+1:1)),G,6)}
 label(s===1?'15 นาทีในวันเดียว':'5 + 5 + 5 = 15 นาที',360,775,460,M,40)}
 else{kid(235,686,1.17,M);group(477,552,1,.08*b,()=>{rect(-130,-167,260,334,W,22);tx('SUN',0,-85,55);if(u>.54){dot(0,16,53,Y,K);tx('ดวงอาทิตย์',0,115,37)}else tx('?',0,40,108,R)});label(u>.54?'เปิดดูคำตอบ':'ลองนึกก่อน',360,886,330,Y)}
}else{
 if(s===1||s===5){book(360,717,2.32,R);rain(178,332,380);animal(240+240*u,535,1.2,true,false);if(s===5)tx("?",504,486,105,R)}else{rain(267,342,211);animal(356+26*b,493,1,true,false);kid(194,725,s===2?1.4:1.06,M,true,s!==4);kid(517,728,s===4?1.34:.94,Y,false,s===3||s===4);book(346,852,1.15,R)}
 label(['','วิ่งหนีฝน','หนีอะไรนะ?',u<.4?'ฝน':'ลูกเป็ดวิ่งหนีฝน','คราวนี้หนูเล่าเอง','แล้วต่อไปล่ะ?'][s],360,326,406,W)
}}
function paint(k){
 t=k/F;s=cuts.slice(1,-1).filter(n=>n<=t).length;u=(t-cuts[s])/(cuts[s+1]-cuts[s]);a=t-cuts[s];b=Math.sin(t*2.4);m=Math.min(1,a*3)
 c.lineJoin=c.lineCap='round'
 let grad=c.createLinearGradient(0,0,560,1250);grad.addColorStop(0,['','#fff9e6','#edfaff','#fff9e6'][g]);grad.addColorStop(1,['','#daefe6','#eae8ff','#f7edd7'][g]);rect(0,0,720,1280,grad,0,null)
 if(g===2){for(let x=0;x<=720;x+=36)line([x,0,x,1280],'#cdddea77',1);for(let y=0;y<1280;y+=36)line([0,y,720,y],'#cdddea77',1)}
 if(g===1){dot(18,194,89,'#ffe8bc');dot(715,900,96,'#bde8d9');spark(65,340,.7);spark(667,758,.65)}
 if(g===3){for(let j=0;j<2600;j++)dot((j*274.27)%720,(j*j*23.56)%1280,.9,'#8c642620');line([65,908,228,905,488,909,654,905],K,2)}
 tx(['','บ้านนี้ลองดู','แกะรหัสใกล้ตัว','สงสัยข้างโต๊ะ'][g],184,102,31,K,280);if(process.env.WATERMARK)tx(process.env.WATERMARK,561,100,27,K,190)
 for(let j=0;j<6;j++)rect(54+j*103,143,94,7,j<s?G:'#29334028',3,null)
 rect(54+s*103,143,Math.max(4,u*94),7,R,3,null)
 tx(data.h[s],360,225+10*(1-m),52,K,610)
 group(360,620+24*(1-m),.96+.04*m+.013*Math.sin(u*3.14),0,()=>{c.translate(-360,-620);family()})
 let p=data.p[s],v=+(u>.50)
 if(g!==3)rect(49,980,622,165,g===2?W:cream,36,K,3)
 tx(p[0],360,1032,41,v?K:G,571);tx(p[1],360,1099,42,v?R:K,571)
 if(g===3)line([175,1143,175+370*Math.min(1,u*1.6),1146],R,5)
}
if(process.argv[3]){for(let j=0;j<6;j++){paint(Math.round(F*(cuts[j]*.37+cuts[j+1]*.63)));fs.writeFileSync(d+j+'.png',B.toBuffer('image/png'))}}
else for(let k=0;k<Math.ceil(F*cuts.at(-1));k++){paint(k);let buf=B.data(),off=0;while(off<buf.length)off+=fs.writeSync(1,buf,off,buf.length-off)}
