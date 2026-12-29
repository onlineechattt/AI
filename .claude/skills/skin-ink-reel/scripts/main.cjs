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
if(!s||s===5){
 group(360,576+7*a,1.56,.055*a,()=>{
 kid(0,0,1,M)
 arc(0,-10,116,3.04,6.39,V,17)
 for(let j of [-1,1])rect(j*109-21,-39,42,84,Y,18)
 })
 for(let j=0;j<9;j++){let z=(t*.32+j*.31)%1,x=j%2?115:601,y=788-z*385;group(x+20*Math.sin(j+t),y,.7+z*.5,.24*a,()=>{dot(0,0,12,j%3?G:R);line([10,0,10,-42,29,-34],j%3?G:R,6)})}
 for(let j=0;j<35;j++){let h=10+Math.abs(Math.sin(t*5+j*.55))*47;rect(103+j*15,870-h/2,9,h,j%2?G:R,4,null)}
}else{
 let lift=s===3?Math.min(1,u*2):s===4?.55+.44*a:.1
 rect(77,575,566,267,'#f6ae90',40);rect(77,569,566,65,P,28)
 for(let j=0;j<3;j++){
 let x=178+j*182,y=580-28*lift
 dot(x,584,38,P,null,0,24+30*lift)
 line([x,765,x,y,x-75*(1-lift),395],K,11);dot(x,762,17,K)
 line([x,735,x+70-lift*25,610],R,17+10*lift)
 for(let k=0;k<4;k++)dot(x+35*k-55,805,14,Y)
 }
 label(s===1?'ใต้ผิวหนัง':s===2?'กล้ามเนื้อ':s===3?'ขนตั้งขึ้น':'หนาว  /  ซึ้ง',360,899,310,Y)
 if(s<3){arrow(564,466,407,658);group(572,450+8*b,1,.6,()=>{rect(-14,-130,28,130,Y);line([-14,0,0,38,14,0],K,4,P)})}
}
}
if(process.argv[3]){for(let j=0;j<6;j++){paint(Math.round(F*(cuts[j]*.37+cuts[j+1]*.63)));fs.writeFileSync(d+j+'.png',B.toBuffer('image/png'))}}
else for(let k=0;k<Math.ceil(F*cuts.at(-1));k++){paint(k);let buf=B.data(),off=0;while(off<buf.length)off+=fs.writeSync(1,buf,off,buf.length-off)}
