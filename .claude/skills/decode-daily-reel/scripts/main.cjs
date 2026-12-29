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
function barcode(x,y,z){group(x,y,z,0,()=>{rect(-152,-74,304,150,W,5);for(let j=0;j<58;j++){let v=(j*137%11);line([-137+j*4.8,-62,-137+j*4.8,20],K,1+v%4)}tx('XXX  12345  67890',0,48,28,K,275)})}
function bag(x,y,z,f,back){group(x,y,z,.05*b,()=>{rect(-135,-188,270,376,f,24);for(let j of [-1,1]){rect(-144,j*177-16,288,32,f,5);for(let k=0;k<23;k++)line([-132+k*12,j*177-8,-132+k*12,j*177+8],K,2)}
if(back){rect(-115,-133,230,230,W,10);tx('ผลิตใน',0,-83,37);tx('ประเทศ A',0,-22,40,G);tx('จัดจำหน่ายโดย',0,40,26);barcode(0,119,.47)}
else{dot(0,-65,82,cream,K);for(let j=0;j<3;j++){dot(j*33-35,-48-28*(j%2),28,Y,K);dot(j*33-43,-59-28*(j%2),7,W)}barcode(0,89,.8)}})}
function plant(x,y,z,f){group(x,y,z,0,()=>{rect(47,-116,33,113,f,3);line([-98,65,-98,-34,-35,-76,-35,-34,25,-76,25,-34,97,-34,97,65,-98,65],K,5,W);for(let j=0;j<3;j++)rect(-80+j*55,-13,35,34,f,3);for(let j=0;j<3;j++)dot(68+10*j,-134-23*j-6*b,8+j*3,W,K,2)})}
function codeScene(){
 if(i===4){
 if(s===0){bag(360,584,1.22,Y,false);label('ประเทศอะไร?',360,884,320,W);spark(590,474)}
 if(s===1||s===2){for(let j=0;j<2;j++){let x=202+j*316;bag(x,493,.86,j?M:Y,false)
 if(s===1){arrow(x,764+9*b,x,625);label('X X X',x,837,181,Y,40)}
 else{plant(x,773,.9,j?M:Y);label('ประเทศ '+(j?'B':'A'),x,903,226,W)}}}
 if(s===3){barcode(360,485,1.83);rect(104,533,122,75,'#ffb82a55',10,R,5);arrow(163,623,163,706);label('หน่วยงานที่ออกรหัส',360,771,497,Y,42);tx('ตัวอย่างรหัสสมมติ',360,877,28)}
 if(s>=4){bag(360,585,1.31,M,true);rect(213,s===4?442:603,295,s===4?157:77,null,13,R,6);label(s===4?'ผลิตใน  •  Made in':'ผู้จัดจำหน่าย',360,890,367,Y)}
 }else if(i===5){
 if(s<2){group(360,561,1,-.19+.11*b,()=>{dot(0,0,228,'#34475a',K);dot(0,0,172,'#536878',K);dot(0,0,124,W,K);for(let j=0;j<32;j++)group(0,0,1,j*Math.PI/16,()=>line([-8,-206,5,-224],'#9baeb6',6));for(let j=0;j<5;j++)group(0,0,1,j*1.257,()=>line([0,0,0,-102],'#869ab2',22));dot(0,0,36,D,K);rect(-153,113,306,60,K);tx('DOT  …  2325',0,145,42,W)})
 label(s?'DOT   •••   2325':'23  /  25  ?',360,887,418,Y,47)}
 else{let str=s>=4?'0824':'2325'
 for(let j=0;j<4;j++){let x=132+j*144+(j>=2?24:0),f=j<2?Y:M;rect(x-61,395,122,166,f,16);tx(str[j],x,483,97);if(s!==4&&(j===0||j===2&&s>=3)&&u>(j===0?.15:.38)){arrow(x+70,594,x+70,685);label(j?'20'+str.slice(2):'สัปดาห์ที่ '+Number(str.slice(0,2)),x+70,750,262,f,37)}}
 if(s===4){tx('?',360,711,142,R);for(let j=0;j<3;j++)dot(289+j*71,847,16,u*3>j?K:W,K)}
 else label(s===5?'สัปดาห์และปีผลิต':'อ่านทีละคู่',360,889,425,W)
 }
 }else{
 if(s===0||s===4||s===5){for(let j=0;j<2;j++)group(204+j*307,565+8*b*(j?1:-1),1,j?.065:-.065,()=>{let f=j&&s!==5?M:Y;rect(-124,-177,248,354,W,7);rect(-124,-189,248,350,f,7);line([-101,-182,-101,154]);tx('เกาะลับ',10,-126,39);dot(10,-15,70,W,K);line([-49,11,-5,-46,44,11],G,5,M);barcode(9,95,.59);label(j?s===5?'พิมพ์ซ้ำ':'ปกอ่อน':'ปกแข็ง',0,247,224,W)})
 if(s===4&&u>.6)label('หลักที่ 13 ตรวจเลข',360,913,410,M);if(s!==0)tx(s===5?'=':'≠',360,553,67,R,60,'Arial')
 }else{
 tx('ISBN',360,368,59);let groups=['978','0','12','345678','6'],widths=[122,62,90,227,61],x=55
 for(let j=0;j<5;j++){let w=widths[j],active=s===1?j<=u*6:s===2?j<2:j>=2&&j<4;rect(x,467,w,97,active?[L,Y,M,'#ffaf92',V][j]:W,10);tx(groups[j],x+w/2,519,47,K,w-6);tx(''+(j+1),x+w/2,607,28);x+=w+12}
 let lines=[[],['13 หลัก','แบ่งเป็น 5 ส่วน'],['1  เลขนำหน้า','2  กลุ่มจดทะเบียน'],['3  ผู้จัดพิมพ์','4  ฉบับและรูปแบบ']][s]
 lines.forEach((v,j)=>u>j*.39&&label(v,360,702+j*94,452,j?M:Y,36));tx('ตัวอย่างการแบ่งรหัส',360,901,28)
 }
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
 group(360,620+24*(1-m),.96+.04*m+.013*Math.sin(u*3.14),0,()=>{c.translate(-360,-620);codeScene()})
 let p=data.p[s],v=+(u>.50)
 if(g!==3)rect(49,980,622,165,g===2?W:cream,36,K,3)
 tx(p[0],360,1032,41,v?K:G,571);tx(p[1],360,1099,42,v?R:K,571)
 if(g===3)line([175,1143,175+370*Math.min(1,u*1.6),1146],R,5)
}
if(process.argv[3]){for(let j=0;j<6;j++){paint(Math.round(F*(cuts[j]*.37+cuts[j+1]*.63)));fs.writeFileSync(d+j+'.png',B.toBuffer('image/png'))}}
else for(let k=0;k<Math.ceil(F*cuts.at(-1));k++){paint(k);let buf=B.data(),off=0;while(off<buf.length)off+=fs.writeSync(1,buf,off,buf.length-off)}
