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
function remote(x,y,z,r,on){group(x,y,z,r,()=>{
 rect(-63,-159,126,318,cream,25);rect(-14,-170,28,13,on?R:K,6);dot(-26,-117,15,R,K);dot(0,-40,42,M,K);dot(0,-40,18,W,K);for(let j=0;j<9;j++)dot(-32+32*(j%3),38+37*Math.floor(j/3),9,j<3?Y:W,K,3)
 if(on)for(let j=0;j<3;j++)arc(0,-171,29+22*j+(t*53)%22,-2.12,-1.02,R,5)
})}
function phone(x,y,on){group(x,y,1,0,()=>{rect(-117,-201,234,402,W,29);rect(-101,-163,202,312,'#d8efe8',8);line([-23,-183,23,-183]);dot(0,175,12,W,K);remote(0,53,.53,0,false);if(on){dot(0,-40,24+10*Math.sin(t*8),'#b875f988');dot(0,-40,11,V,K);spark(45,-82,.8)}})}
function desk(){
 if(i===7){
 if(s===0){rect(187,346,388,242,K);rect(201,360,360,204,u>.3?M:W);line([380,590,380,622,307,622,454,622],K,8);if(u>.3)line([352,414,352,506,431,460,352,414],K,4,W);remote(213,758,.87,.77,false);tx('?',536,739+9*b,136,R)}
 else if(s===3){remote(146,701,.88,1.08,true);rect(528,346,104,241,W);dot(580,464,40,L,K);dot(580,464,24,K);for(let j=0;j<6;j++){let h=(j/6+u*3)%1;dot(307+205*h,617-139*h,7,R)}label('ภาพจำลองสัญญาณ',368,861,344)}
 else{remote(175,666,.95,-.13,false);phone(489,569,s===2||s===5&&u>.47);if(s===4){line([369,412,609,698],R,8);label('ตัวกรองแสง',485,830,259,Y)}else tx(s===5?'ลองเทียบ':s===1?'กดปุ่ม':'ตาเปล่า',179,856,34)}
 }else if(i===8){
 if(s===3){rect(93,430,490,114,L,4);rect(87,404,508,32,W,4);rect(87,537,508,32,W,4);for(let j=0;j<42;j++){let h=(j/42+t*.21)%1;dot(112+481*h,486+38*Math.sin(j*57),h>.75?8:3,W)}for(let j=0;j<14;j++)dot(575+42*Math.sin(56*j),588+((j*43+t*111)%225),10,W,K,2);arrow(141,345,506,345);tx('แรงดันลดลง',315,714,46)}
 else{let q=s===0?.22*u:s===1?.31*u:s===5?1:u
 let x=360;line([170,381,220,854,500,854,550,381],K,6,'#e1f4fa');line([191,518,225,845,495,845,529,518],null,0,'#99d9ed')
 dot(x,381,190,null,K,5,35);dot(x,518,169,'#bce8f5',K,4,26)
 for(let j=0;j<440;j++){let h=((j*43.31)%312)-q*328;if(h>0){let X=(((Math.sin(j*83.13)*43758.5)%1)*.97)*(150-h*.07);dot(x+X,529+h,4+j%8,'#ffffffcf','#b1deee',1)}}
 if(s===1||s===2)arrow(65,810-230*q,195,810-230*q)
 if(s===4){for(let k=0;k<3;k++)arrow(582,798-k*112+9*b,582,732-k*112+9*b,L)}
 if(s===0){line([119,307,355,307,355,365],K,48);line([119,307,355,307,355,365],W,39);if(u<.44)line([355,394,355,508],L,28)}
 if(s===5)tx('?',360,688,146,K)
 }}else{
 let hole=[0,4,5].includes(s),sealed=s===5&&u>.29,high=s===3?1:s===2?Math.min(1,1.6*u):sealed?Math.min(1,(u-.29)*2):hole?.08:.0
 line([136,532,175,878,520,878,558,532],K,6,W);line([157,644,181,870,514,870,537,644],null,0,L);line([157,644,537,644],K,3)
 line([355,815,355,358,486,322],K,54);line([355,815,355,358,486,322],cream,44)
 line([355,816,355,645-high*281],G,39);if(high===1)line([355,364,355+126*Math.min(1,u*3),364-39*Math.min(1,u*3)],G,39)
 if(hole){dot(379,468,11,R,K,3);if(!sealed){for(let j=0;j<5;j++){let p=(t*1.4+j/5)%1;dot(517-p*125,468+4*Math.sin(j*3),6,R)}arrow(538,439,415,439);tx('รูรั่ว',539,386,37,R)}else{rect(378,437,195,62,P,31);rect(387,449,53,37,'#ffe5d0',15)}}
 if(s===2||s===3){for(let x of [206,477])arrow(x,495+13*b,x,604+9*b);arrow(278,779,278,678,G);tx('อากาศ',166,416,37)}
 if(s===1){line([106,644,592,644],R,3);tx('ระดับเดียวกัน',176,430,37,K,254)}
 if(s===0)tx('?',187,421,99,R)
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
 group(360,620+24*(1-m),.96+.04*m+.013*Math.sin(u*3.14),0,()=>{c.translate(-360,-620);desk()})
 let p=data.p[s],v=+(u>.50)
 if(g!==3)rect(49,980,622,165,g===2?W:cream,36,K,3)
 tx(p[0],360,1032,41,v?K:G,571);tx(p[1],360,1099,42,v?R:K,571)
 if(g===3)line([175,1143,175+370*Math.min(1,u*1.6),1146],R,5)
}
if(process.argv[3]){for(let j=0;j<6;j++){paint(Math.round(F*(cuts[j]*.37+cuts[j+1]*.63)));fs.writeFileSync(d+j+'.png',B.toBuffer('image/png'))}}
else for(let k=0;k<Math.ceil(F*cuts.at(-1));k++){paint(k);let buf=B.data(),off=0;while(off<buf.length)off+=fs.writeSync(1,buf,off,buf.length-off)}
