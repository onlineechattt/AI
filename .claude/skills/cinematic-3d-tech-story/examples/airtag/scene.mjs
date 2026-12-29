import * as T from './assets/three.module.min.js';
import {buildTag,buildPhone,buildKeys,materials,mesh} from './models.mjs';
const $=(name)=>document.getElementById(name);
const canvas=$('gl');
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
renderer.setSize(1080,1920,false);
renderer.setPixelRatio(1);
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.36;
const scene=new T.Scene();
const camera=new T.OrthographicCamera(-4.15,4.15,7.377,-7.377,.01,110);
camera.position.set(0,0,20);
camera.lookAt(0,0,0);
camera.updateMatrixWorld();

const amb=new T.HemisphereLight(0xd5eeff,0x2a4b5d,2.02);
scene.add(amb);
function light(color,intensity,x,y,z){
  const l=new T.DirectionalLight(color,intensity);
  l.position.set(x,y,z);scene.add(l);
}
light(0xc6e9ff,3.4,-3,5,8);
light(0x5cffe6,2.1,5,2,-3);
light(0xffc48e,1.7,-3,-4,4);
const pmrem=new T.PMREMGenerator(renderer);
const studio=new T.Scene();studio.background=new T.Color(0x243243);
const softColor=(n)=>new T.MeshBasicMaterial({color:new T.Color().setScalar(n)});
for(const [x,y,z,w,h,b] of [[0,6,4,9,4,2.4],[-6,1,3,2,7,1.9],[5,1,-4,4,6,1.4],[0,-5,4,8,2,.52]]){
  const soft=mesh('diffuser',new T.PlaneGeometry(w,h),softColor(b),x,y,z);
  soft.lookAt(0,0,0);studio.add(soft);
}
scene.environment=pmrem.fromScene(studio,.12).texture;
function clamp(x){return Math.max(0,Math.min(1,x));}
function smooth(x){const f=clamp(x);return f*f*(3-2*f);}
const rows=[
 {topic:'ของหาย / เบื้องหลังเทคโนโลยี',head:'AirTag ไม่มี GPS<br>แล้วหาเจอได้ยังไง?',read:'กุญแจหายไปจากสายตา<br>แต่ <strong>AirTag</strong> ยังทิ้งร่องรอยให้เราตามหา',note:'อธิบายการทำงานของเครือข่าย Find My'},
 {topic:'ชิ้นส่วนภายใน',head:'สัญญาณเริ่ม<br>จากจุดเล็ก ๆ',read:'ถ่านกระดุมจ่ายไฟให้วงจร<br>AirTag ส่ง <strong>Bluetooth</strong> ในระยะใกล้',note:'ภาพแยกชิ้นส่วนจำลอง · ตำแหน่งชิ้นส่วนเป็นภาพเพื่ออธิบาย'},
 {topic:'เมื่อมีอุปกรณ์ในเครือข่ายผ่านใกล้',head:'สัญญาณสั้น ๆ<br>เดินทางต่อได้',read:'อุปกรณ์ใกล้เคียงรับสัญญาณ<br>แล้วส่งตำแหน่งที่ตรวจพบ <strong>แบบเข้ารหัส</strong>',note:'Apple Platform Security · Find My network'},
 {topic:'ตามหาจากแผนที่',head:'ตำแหน่งมาถึง<br>เครื่องของเรา',read:'เปิด Find My ดูจุดที่ตรวจพบล่าสุด<br><strong>พิกัดอาจยังไม่อัปเดต</strong> หากไม่มีเครื่องในเครือข่ายผ่านใกล้',note:'แผนที่จำลอง · ตำแหน่งขึ้นกับการตรวจพบในเครือข่าย'},
 {topic:'ตามหาเมื่ออยู่ใกล้',head:'อีกไม่ไกล<br>ก็เจอกุญแจแล้ว',read:'บน iPhone ที่รองรับ <strong>Ultra Wideband</strong><br>การค้นหาแบบแม่นยำจะแสดงทิศและระยะ',note:'Apple Support · Precision Finding ต้องใช้อุปกรณ์ที่รองรับ'},
];
const sets=rows.map(()=>{const g=new T.Group();scene.add(g);return g;});
const hero=buildTag().tag, heroKeys=buildKeys();
hero.scale.setScalar(1.67);heroKeys.scale.setScalar(1.55);
sets[0].add(hero,heroKeys);
const split=buildTag();
split.tag.scale.setScalar(.94);
sets[1].add(split.tag);
const small=buildTag().tag;small.scale.setScalar(.82);sets[2].add(small);
const gateway=buildPhone(); gateway.scale.setScalar(.52);gateway.position.set(.2,.05,0);
sets[2].add(gateway);
const server=new T.Group();server.position.set(2.55,1.9,0);sets[2].add(server);
for(let i=0;i<4;i++){
  server.add(mesh('cloud relay tier',new T.BoxGeometry(1.40,.31,.78),materials.black,0, i*.37-.52,0));
  for(let j=0;j<4;j++)server.add(mesh('status indicator',new T.SphereGeometry(.035,12,8),materials.mint,-.39+j*.15,i*.37-.52,.403));
}
const signalMat=new T.MeshBasicMaterial({color:0x77ffe0,transparent:true,opacity:.8});
const swapMat=new T.MeshBasicMaterial({color:0x79bdff,transparent:true,opacity:.9});
const ringParts=[];
for(let i=0;i<3;i++){
  const mat=signalMat.clone();
  const m=mesh('short-range radio wave',new T.TorusGeometry(1,.016,10,80),mat);
  ringParts.push(m);sets[2].add(m);
}
const route=new T.CatmullRomCurve3([new T.Vector3(.7,1.45,.05),new T.Vector3(1.3,2.55,.1),new T.Vector3(2.5,2.42,.15)]);
sets[2].add(mesh('encrypted route',new T.TubeGeometry(route,32,.025,9,false),swapMat));
const intake=new T.CatmullRomCurve3([new T.Vector3(-2.11,-.28,1),new T.Vector3(-1.58,.56,.86),new T.Vector3(-.27,.48,.56)]);
sets[2].add(mesh('local radio path',new T.TubeGeometry(intake,26,.016,8,false),signalMat.clone()));
const nearbyPulse=mesh('detection pulse',new T.SphereGeometry(.068,14,8),new T.MeshBasicMaterial({color:0xb8ffed}));
sets[2].add(nearbyPulse);
const dots=Array.from({length:4},()=>{const m=mesh('relay pulse',new T.SphereGeometry(.063,14,8),new T.MeshBasicMaterial({color:0xc0e0ff}));sets[2].add(m);return m;});

function drawMap(){
  const c=document.createElement('canvas');c.width=540;c.height=1125;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#17302e';ctx.fillRect(0,0,540,1125);
  for(let i=0;i<38;i++){
    const x=(i*119)%540,y=(i*211)%1125;
    ctx.fillStyle=i%4===0?'#295144':'#254338';ctx.fillRect(x,y,37+i%7*9,68+i%6*12);
  }
  ctx.strokeStyle='#448078';ctx.lineWidth=75;ctx.beginPath();ctx.moveTo(-50,963);ctx.bezierCurveTo(455,751,139,460,632,265);ctx.stroke();
  ctx.strokeStyle='#88a99b';ctx.lineWidth=6;
  for(let i=0;i<11;i++){ctx.beginPath();ctx.moveTo(-90,i*106);ctx.lineTo(620,i*106+105);ctx.stroke();}
  for(let i=0;i<7;i++){ctx.beginPath();ctx.moveTo(i*102-115,0);ctx.lineTo(i*102+60,1150);ctx.stroke();}
  ctx.strokeStyle='#d3c39a';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(-60,89);ctx.bezierCurveTo(70,562,378,587,513,1127);ctx.stroke();
  ctx.fillStyle='#62e2c948';ctx.beginPath();ctx.arc(290,520,91,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#78f2d7';ctx.beginPath();ctx.arc(290,520,28,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#143938';ctx.beginPath();ctx.arc(290,520,10,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#0c1b28';ctx.fillRect(39,837,462,109);
  ctx.fillStyle='#8cf4d7';ctx.fillRect(65,872,123,10);
  ctx.fillStyle='#6e8d91';ctx.fillRect(65,900,263,7);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
const mapPhone=buildPhone(new T.MeshBasicMaterial({map:drawMap()}));
mapPhone.scale.setScalar(1.29);mapPhone.position.set(0,.43,0);sets[3].add(mapPhone);
const mapPin=mesh('last detected location',new T.TorusGeometry(.48,.025,12,60),signalMat.clone(),0,.58,.26);
sets[3].add(mapPin);
const nearPhone=buildPhone();
const nearKeys=buildKeys();const nearTag=buildTag().tag;
nearPhone.scale.setScalar(.75);nearPhone.position.set(-1.21,.7,.3);
nearTag.scale.setScalar(.6);nearTag.rotation.x=1.2;nearTag.position.set(1.69,-.09,.7);
nearKeys.scale.setScalar(.59);nearKeys.position.set(1.86,-1.21,.24);
const arrow=new T.Group();arrow.add(mesh('arrow shaft',new T.CylinderGeometry(.035,.035,.72,14),signalMat,0,-.1,0));
arrow.add(mesh('arrow tip',new T.ConeGeometry(.16,.27,22),signalMat,0,.35,0));arrow.rotation.z=-1.0;
arrow.position.set(-1.12,.55,.44); sets[4].add(nearPhone,nearTag,nearKeys,arrow);
const nearRing=mesh('finding wave',new T.TorusGeometry(.82,.018,10,70),signalMat.clone(),1.69,-.09,.82);sets[4].add(nearRing);

const labelsByScene=[
 [],[
  ['ฝาโลหะ',746,529,4],['ถ่าน CR2032',247,661,3],['แผงวงจร Bluetooth',783,844,1],
  ['ตัวเรือน',297,988,0],
 ],[
  ['AirTag',219,1140],['อุปกรณ์ที่ผ่านใกล้',567,1130],['ส่งข้อมูลเข้ารหัส',819,558],
 ],[['จุดที่ตรวจพบล่าสุด',794,857]],[['ทิศทางเมื่ออยู่ใกล้',418,1177]]
];
const vector=new T.Vector3();
function project(o){
  const v=o.getWorldPosition(vector).project(camera);
  return [(v.x*.5+.5)*1080,(.5-v.y*.5)*1920];
}
let previous=-1;
const progress=$('progress');
rows.forEach(()=>progress.appendChild(document.createElement('div')));
$('wm').textContent=window.storyTiming.watermark||'';
function overlay(index,local){
  if(index!==previous){
    const row=rows[index];
    $('kicker').textContent=row.topic;$('headline').innerHTML=row.head;
    $('reading').innerHTML=row.read;$('note').textContent=row.note;
    [...progress.children].forEach((el,i)=>el.classList.toggle('on',i<=index));
    $('badges').replaceChildren(...labelsByScene[index].map(([name,x,y])=>{
      const el=document.createElement('div');el.className='badge';el.textContent=name;el.style.left=x+'px';el.style.top=y+'px';return el;
    }));
    previous=index;
  }
  $('photoBand').style.opacity=index===1?smooth((local-1.25)/.55):0;
  const badges=smooth((local-.45)/.6);
  $('badges').style.opacity=badges;
  $('lines').style.opacity=badges;
  const anchors=index===1?split.parts:index===2?[small,gateway,server]:index===3?[mapPin]:index===4?[arrow]:[];
  $('lines').innerHTML=labelsByScene[index].map(([,x,y,i],j)=>{
    const [tx,ty]=project(anchors[i??j]);
    const mx=x+(tx>x?46:-46);
    return '<path d="M'+x+' '+y+' L'+mx+' '+y+' L'+tx+' '+ty+'" fill="none" stroke="#8ce9d1" stroke-width="1.8" opacity=".74"/><circle cx="'+tx+'" cy="'+ty+'" r="5" fill="#a0f4df"/>';
  }).join('');
}
function renderAt(t){
  const {starts}=window.storyTiming;
  const i=starts.reduce((best,cut,index)=>t>=cut?index:best,0);
  const l=t-starts[i], swing=Math.sin(l*.7);
  sets.forEach((set,k)=>set.visible=k===i);
  if(i===0){
    hero.rotation.set(1.14+swing*.19,-.45+l*.30,-.19);
    hero.position.set(.48,1.03+.18*swing,0);
    heroKeys.rotation.set(.48,.2+swing*.21,.41);
    heroKeys.position.set(-1.20,-.87+.17*Math.cos(l*.6),-.54);
  }else if(i===1){
    const a=smooth(l/1.65);
    split.tag.position.set(-.06,1.52+.12*a,0);
    split.tag.rotation.set(.12,.16+.18*swing,0);
    split.parts.forEach((p,j)=>{
      p.position.y=(1-a)*split.joined[j]+a*((j-2)*.76);
      p.position.z=a*j*.035;
      p.rotation.z=a*(j%2?.07:-.035);
    });
  }else if(i===2){
    small.position.set(-2.47,-.45,0);small.rotation.set(1.17,.25,-.22);
    gateway.rotation.y=-.22+.20*smooth(l/3);
    server.rotation.y=-.28;
    ringParts.forEach((p,j)=>{
      const a=(l*.61+j*.33)%1;
      p.position.set(-2.46,-.46,-.24-j*.12);p.scale.setScalar(.65+a*1.51);p.rotation.y=-.14;
      p.material.opacity=(1-a)*.64*smooth(l/.4);
    });
    nearbyPulse.position.copy(intake.getPoint((l*.67)%1));
    dots.forEach((p,j)=>p.position.copy(route.getPoint((l*.65+j*.25)%1)));
  }else if(i===3){
    mapPhone.rotation.y=-.26+.34*smooth(l/2.3);
    mapPhone.rotation.x=.06+swing*.045;
    mapPin.position.set(.04,.61,.85);
    mapPin.scale.setScalar(.75+((l*.67)%1)*1.45);
    mapPin.material.opacity=.79*(1-((l*.67)%1));
  }else{
    nearPhone.rotation.y=.21;
    arrow.rotation.z=-1.00+.18*swing;
    nearRing.scale.setScalar(.63+((l*.75)%1)*1.59);
    nearRing.material.opacity=.8*(1-((l*.75)%1));
    nearTag.position.y=-.09+.1*swing;
    nearKeys.rotation.z=-.39+swing*.065;
  }
  scene.updateMatrixWorld(true);overlay(i,l);
  renderer.render(scene,camera);
}
window.__timelines=window.__timelines||{};
const clock={t:0};
const tl=gsap.timeline({paused:true});
tl.to(clock,{t:window.storyTiming.duration,duration:window.storyTiming.duration,ease:'none',onUpdate:()=>renderAt(clock.t)},0);
window.__timelines.clip=tl;
window.renderStoryAt=renderAt;
renderAt(0);
