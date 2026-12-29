const {createCanvas,GlobalFonts}=require('@napi-rs/canvas'),fs=require('fs')
GlobalFonts.registerFromPath('noto-thai.ttf','Thai')
let i=+process.argv[2],d='0'+i+'/',data=JSON.parse(fs.readFileSync(d+'plan.json')),cuts=data.cuts,F=24,B=createCanvas(720,1280),c=B.getContext('2d'),g=(i-1)%3+1,t,s,u,a,b,m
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
function kid(x,y,z,f,dad=false,talk=false){group(x,y,z,0,()=>{
 dot(0,126,110,'#28395919',null,0,13);rect(-76,33,152,89,f,38);dot(-87,0,17,P,K);dot(87,0,17,P,K)
 dot(0,-18,91,K);dot(0,-1,85,P,K,4,75)
 for(let j=-2;j<=2;j++)dot(j*30,-62-Math.abs(j)*2,31,K)
 for(let j of [-1,1]){dot(j*32,0,7,K,null,0,Math.sin(t*2.3)>.986?1:11);dot(j*53,22,14,'#f29278',null,0,7);if(dad)dot(j*33,1,28,null,K)}
 if(dad)line([-5,0,5,0])
 if(talk)dot(0,30,12,K,null,0,9+6*Math.sin(t*16));else arc(0,19,15,.25,2.9)
 for(let j of [-1,1]){let h=90+j*9*Math.sin(t*3);line([j*59,83,j*97,h],K,25);line([j*59,83,j*97,h],f,17);dot(j*97,h,16,P,K)}
})}
const bg=['','#fff5e0','#e7f8fc','#dce9fc','#ffe7ca','#fff8e9','#e0f7ef','#bde7ec'][i]
c.lineCap='round';c.lineJoin='round'
function paint(k){
 t=k/F;s=cuts.slice(1).findIndex(v=>v>t);u=(t-cuts[s])/(cuts[s+1]-cuts[s]);m=1-(1-Math.min(u*5,1))**3;a=Math.sin(t*3);b=Math.cos(t*2)
 let h=c.createLinearGradient(0,0,650,1280);h.addColorStop(0,bg);h.addColorStop(1,i===7?'#77bdc9':cream);rect(0,0,720,1280,h,0,null)
 if([3,6,5].includes(i))for(let j=0;j<1280;j+=40){line([0,j,720,j],'#38558714',1);if(i!==5)line([j,0,j,1280],'#38558714',1)}
 if(i===5)line([65,0,65,1280],'#e4929288',2)
 label(data.name,205,113,300,i===4?Y:W,29)
 if(process.env.WATERMARK)tx(process.env.WATERMARK,548,114,29,K,205)
 tx(data.h[s],360,238+14*(1-m),55,K,610)
 scene()
 if(i!==7){rect(69,985,590,170,K,34,null);rect(61,977,590,170,i===3||i===2?K:W,34,K,3)}
 let dark=i===2||i===3
 tx(data.p[s][0],356,1030,37,dark?W:K,550)
 if(u>.31||i===2)tx(data.p[s][1],356,1099,45,dark?Y:i===7?K:'#af3d2a',550)
 for(let j=0;j<6;j++)dot(280+j*32,1193,j===s?9:5,j===s?R:K)
}
function scene(){
rect(-4,777,730,503,'#ebbc8f',0,null)
for(let j=0;j<8;j++)line([j*130,778,j*160-120,1280],'#ca9f74',3)
rect(71,344,244,282,W);rect(87,360,212,250,L)
dot(155,438,39,Y);line([190,360,190,609]);line([87,493,298,493])
rect(406,498,250,19,K);for(let j=0;j<6;j++)rect(421+j*36,496-72-(j%3)*23,31,72+j%3*23,[R,M,Y][j%3],4)
function bag(x,y,z,j){group(x,y,z,-.04*a,()=>{
 arc(0,-60,49,3.14,6.29,K,11)
 line([-86,-68,86,-68,104,74,-104,74,-86,-68],K,5,[M,Y,V][j])
 dot(0,2,34,W);tx(String(j+1),0,5,41)})}
if(s===0||s>=4){
 dot(207,543,58,K)
 kid(202,647,1.06,R,true,s===4);kid(516,664,.95,M,false,s!==4)
 label(['ไม่ต้องซื้ออะไรมา','','','','ใส่ของกลับมาด้วยนะ','รับทราบ...'][s],360,379,423,W,32)
 for(let j=0;j<3;j++)bag(185+j*175,867+Math.max(0,1-u*5+j*.7)*100,.75,j)
}else{
 kid(150,689,.78,R,true,true);bag(431,839,1.15,s-1)
 let y=640-m*47+a*4
 if(s===1)for(let j=0;j<3;j++){let x=340+j*106,h=y+(j%2)*71;dot(x,h,75,W,K,4,50);dot(x,h,58,[Y,R,cream][j],null,0,34);for(let k=0;k<7;k++)dot(x+38*Math.cos(k),h+19*Math.sin(k),6,j===2?P:G)}
 if(s===2)for(let j=0;j<2;j++){let x=361+j*185;dot(x,y,88,G,K,5,100);for(let k=-2;k<=2;k++)arc(x-k*12,y,80,1.26,1.88,M,10);for(let k=-1;k<2;k++)line([x+k*29,y-80,x+k*49,y,x+k*29,y+78],M,8)}
 if(s===3)for(let j=0;j<4;j++){rect(322,643-j*65-15*m,234,62,W);rect(312,633-j*65-15*m,254,22,V)}
 label(['','นิดเดียวเอง','สองลูกถ้วน','เอาไปให้หมด'][s],229,389,302,W)
}
}
if(process.argv[3]){for(let j=0;j<6;j++){paint(Math.round(F*(cuts[j]*.37+cuts[j+1]*.63)));fs.writeFileSync(d+j+'.png',B.toBuffer('image/png'))}}
else for(let k=0;k<Math.ceil(F*cuts.at(-1));k++){paint(k);let buf=B.data(),off=0;while(off<buf.length)off+=fs.writeSync(1,buf,off,buf.length-off)}
