import * as T from './assets/three.module.min.js';

export const materials = {
  pearl: new T.MeshPhysicalMaterial({color:0xe8eef5, metalness:.10, roughness:.22, clearcoat:.8}),
  chrome: new T.MeshStandardMaterial({color:0xaebac9, metalness:.75, roughness:.22}),
  mint: new T.MeshStandardMaterial({color:0x47eac0, metalness:.28, roughness:.27, emissive:0x10574a, emissiveIntensity:.4}),
  core: new T.MeshStandardMaterial({color:0x165746, metalness:.22, roughness:.42}),
  copper: new T.MeshStandardMaterial({color:0xffb36b, metalness:.68, roughness:.32}),
  black: new T.MeshStandardMaterial({color:0x18212d, roughness:.32, metalness:.38}),
  glass: new T.MeshStandardMaterial({color:0x102d3a, emissive:0x11344d, emissiveIntensity:.55, metalness:.38,roughness:.16}),
  brass: new T.MeshStandardMaterial({color:0xf0b765, metalness:.72,roughness:.30}),
};
export function mesh(name,geometry,material,x=0,y=0,z=0){
  const item=new T.Mesh(geometry,material);
  item.name=name;
  item.position.set(x,y,z);
  return item;
}
const lathe=(shape)=>new T.LatheGeometry(shape.map(([x,y])=>new T.Vector2(x,y)),64);
export function buildTag() {
  const tag=new T.Group();
  tag.name='Original schematic tracker model';
  const shell=mesh('polymer case',lathe([[0,-.27],[.45,-.27],[.88,-.23],[1.09,-.13],[1.18,-.02],[1.13,.105],[1,.125],[0,.125]]),materials.pearl);
  const circuit=new T.Group();
  circuit.name='circuit and radio';
  circuit.add(mesh('glass fiber board',new T.CylinderGeometry(1,1,.08,64),materials.core));
  const trace=mesh('copper rim',new T.TorusGeometry(.93,.018,8,64),materials.copper,0,.048,0);
  trace.rotation.x=Math.PI/2; circuit.add(trace);
  circuit.add(mesh('radio IC',new T.BoxGeometry(.42,.105,.32),materials.black,.12,.064,-.05));
  circuit.add(mesh('controller',new T.BoxGeometry(.27,.085,.24),materials.black,-.43,.054,.22));
  for (let i=0;i<15;i++){
    const a=i/15*Math.PI*2;
    circuit.add(mesh('copper contact',new T.BoxGeometry(.07,.024,.11),materials.copper,.77*Math.cos(a),.05,.77*Math.sin(a)));
    const track=mesh('circuit trace', new T.BoxGeometry(.13+(i%4)*.07,.006,.021),materials.mint,.49*Math.cos(a),.045,.49*Math.sin(a));
    track.rotation.y=-a; circuit.add(track);
  }
  const spacer=mesh('insulation and retaining ring',new T.TorusGeometry(.82,.075,14,64),materials.black);
  spacer.rotation.x=Math.PI/2;
  const cell=new T.Group();
  cell.name='CR2032 button cell';
  cell.add(mesh('battery body',new T.CylinderGeometry(.78,.78,.18,64),materials.chrome));
  const ring=mesh('battery edge',new T.TorusGeometry(.738,.025,10,64),materials.pearl,0,.087,0);
  ring.rotation.x=Math.PI/2; cell.add(ring);
  cell.add(mesh('terminal + horizontal',new T.BoxGeometry(.28,.012,.05),materials.black,0,.096,0));
  cell.add(mesh('terminal + vertical',new T.BoxGeometry(.05,.012,.28),materials.black,0,.096,0));
  const lid=mesh('stainless cover',lathe([[0,-.06],[1.035,-.06],[1.14,-.025],[1.165,.038],[1.13,.104],[1.04,.14],[.76,.15],[0,.14]]),materials.chrome);
  const parts=[shell,circuit,spacer,cell,lid];
  const joined=[-.14,-.078,.025,.11,.27];
  parts.forEach((p,i)=>{p.position.y=joined[i];tag.add(p);});
  return {tag,parts,joined};
}
function rounded(w,h,r,depth,bevel=.055) {
  const s=new T.Shape();
  s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);
  s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);
  s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);
  s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);
  s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
  return new T.ExtrudeGeometry(s,{depth,steps:1,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:8});
}
export function buildPhone(screenMaterial=materials.glass) {
  const phone=new T.Group();
  phone.name='Original phone schematic';
  phone.add(mesh('aluminum edge',rounded(2.08,4.1,.28,.16),materials.chrome,0,0,-.15));
  phone.add(mesh('plain screen',rounded(1.98,4,.25,.045,.024),materials.black,0,0,.045));
  phone.add(mesh('screen surface',new T.PlaneGeometry(1.80,3.75),screenMaterial,0,0,.136));
  phone.add(mesh('camera slot',rounded(.40,.11,.04,.006,.01),materials.black,0,1.8,.150));
  return phone;
}
export function buildKeys() {
  const keys=new T.Group();
  keys.name='Original house keys';
  const ring=mesh('key ring',new T.TorusGeometry(.57,.068,14,44),materials.chrome);
  keys.add(ring);
  const profile=new T.Shape();
  const coords=[[.1,.4],[.63,.31],[.74,.07],[.87,.06],[.94,.22],[1.11,.18],[1.24,-.04],[1.39,.19],[1.64,.13],[1.89,.02],[1.89,-.15],[.65,-.22],[.57,-.43],[.08,-.45],[-.23,-.2],[-.25,.16],[.1,.4]];
  coords.forEach(([x,y],i)=>i?profile.lineTo(x,y):profile.moveTo(x,y));
  const hole=new T.Path();
  hole.absellipse(.13,0,.16,.19,0,Math.PI*2,true);
  profile.holes.push(hole);
  for (let i=0;i<2;i++){
    const key=mesh('house key',new T.ExtrudeGeometry(profile,{depth:.105,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:3}),i?materials.chrome:materials.brass,.28,.2,i*.20);
    key.rotation.z=-1.3+i*.78;keys.add(key);
    key.add(mesh('milled groove',new T.BoxGeometry(.87,.041,.024),materials.black,1.22,-.085,.114));
  }
  return keys;
}
