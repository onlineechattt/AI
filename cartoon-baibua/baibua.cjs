// ตัวละครใบบัว: จุด 0,0 = กลางหัว
const INK='#4a2438', SKIN='#ffd3ae', SKIN2='#f5b48c', HAIR='#43283f', HAIR2='#6d4560';
const limb=(d,w,c)=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w+12}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const eye=(x,y,s=1,lx=0,ly=0)=>`<g transform="translate(${x},${y}) scale(${s})"><ellipse rx="25" ry="31" fill="#fff" stroke="${INK}" stroke-width="5"/><g transform="translate(${lx},${ly})"><ellipse rx="17" ry="22" fill="#6b3a26"/><ellipse cy="3" rx="10" ry="14" fill="#2b1420"/><ellipse cy="13" rx="10" ry="6" fill="#b06a3c" opacity=".7"/><circle cx="-6" cy="-9" r="7" fill="#fff"/><circle cx="7" cy="8" r="3.5" fill="#fff"/></g><path d="M22,-17 Q2,-41 -21,-20 Q-27,-13 -35,-15" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" transform="scale(${x>0?-1:1},1)"/></g>`;
const mouths={
 smile:`<path d="M-24,66 Q0,90 24,66" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
 hmm:`<path d="M-14,76 Q2,64 18,74" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
 open:`<path d="M-32,60 Q0,68 32,60 Q30,102 0,102 Q-30,102 -32,60Z" fill="#8e2d42" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-20,90 Q0,76 20,90 Q10,100 0,100 Q-10,100 -20,90Z" fill="#ff8c92"/><path d="M-25,64 Q0,70 25,64 L23,72 Q0,77 -23,72Z" fill="#fff"/>`,
 oh:`<ellipse cy="78" rx="15" ry="19" fill="#8e2d42" stroke="${INK}" stroke-width="6"/><ellipse cy="87" rx="9" ry="7" fill="#ff8c92"/>`};
const leaf=(x,y,s=1)=>`<g transform="translate(${x},${y}) rotate(18) scale(${s})"><path d="M0,0 L-13,-36 A38,38 0 1 0 13,-36 Z" fill="#5fc46b" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M0,0L-30,-6M0,0L-22,22M0,0L4,31M0,0L26,16M0,0L31,-10" stroke="#2f8f56" stroke-width="4" stroke-linecap="round"/><circle cx="-14" cy="12" r="5" fill="#d8ffe0"/></g>`;
function hairBack(){return `<path d="M-150,40 C-178,-60 -130,-168 0,-168 C130,-168 178,-60 150,40 C152,88 168,104 176,112 C140,136 90,128 70,112 L-70,112 C-90,128 -140,136 -176,112 C-168,104 -152,88 -150,40Z" fill="${HAIR}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`}
function head(o={}){const m=o.mouth||'smile',lx=o.lx||0,ly=o.ly||0,b=o.brow||[0,0,0,0],es=o.es||1;return `
<path d="M-128,-10 C-134,66 -84,122 0,122 C84,122 134,66 128,-10 C126,-90 70,-130 0,-130 C-70,-130 -126,-90 -128,-10Z" fill="${SKIN}" stroke="${INK}" stroke-width="7"/>
<path d="M-122,16 C-112,76 -66,115 0,115 C66,115 112,76 122,16 C104,72 62,96 0,96 C-62,96 -104,72 -122,16Z" fill="${SKIN2}" opacity=".55"/>
<path d="M-122,-38 C-90,-42 -60,-54 -44,-78 C-20,-56 20,-54 44,-76 C62,-54 92,-42 122,-38 L110,-90 L-110,-90Z" fill="${SKIN2}" opacity=".7"/>
<ellipse cx="-84" cy="52" rx="23" ry="14" fill="#ff8f86" opacity=".6"/><ellipse cx="84" cy="52" rx="23" ry="14" fill="#ff8f86" opacity=".6"/>
${eye(-48,16,es,lx,ly)}${eye(48,16,es,lx,ly)}
<path d="M-6,42 Q2,50 8,42" fill="none" stroke="#d98563" stroke-width="6" stroke-linecap="round"/>
<g transform="translate(0,-4)">${mouths[m]}</g>
<path d="M-152,34 C-174,-66 -120,-164 0,-164 C120,-164 174,-66 152,34 C140,20 130,-10 124,-52 C96,-54 66,-66 46,-94 C22,-68 -20,-68 -42,-96 C-60,-68 -92,-56 -124,-52 C-130,-10 -140,20 -152,34Z" fill="${HAIR}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
<path d="M-118,-76 C-90,-130 -36,-144 6,-142 C-28,-132 -76,-116 -100,-72Z" fill="${HAIR2}"/><path d="M30,-138 Q62,-130 84,-108 Q56,-118 30,-138Z" fill="${HAIR2}"/>
<path d="M-8,-160 Q-22,-196 10,-204 Q2,-184 16,-160Z" fill="${HAIR}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
<path d="M${-72},${-30+b[0]*.8} Q-50,${-43+b[0]*.8} -30,${-32+b[1]*.8}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
<path d="M30,${-32+b[2]*.8} Q50,${-43+b[2]*.8} 72,${-30+b[3]*.8}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
${leaf(104,-92)}`}
const hand=(x,y,r=0,fx=1)=>`<g transform="translate(${x},${y}) rotate(${r}) scale(${fx},1)"><path d="M-20,8 C-26,-14 -14,-26 4,-25 C22,-24 28,-8 24,8 C20,26 -14,28 -20,8Z" fill="${SKIN}" stroke="${INK}" stroke-width="6"/><path d="M-17,-2 C-34,-8 -34,-26 -22,-24 C-14,-22 -10,-14 -8,-8" fill="${SKIN}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M8,-6 L22,-6M8,5 L22,6" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>`;
function torso(){return `
<path d="M-24,104 h48 v36 h-48z" fill="${SKIN2}" stroke="${INK}" stroke-width="6"/>
<path d="M-62,134 Q0,120 62,134 Q78,190 80,262 L-80,262 Q-78,190 -62,134Z" fill="#ffc93c" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
<path d="M-26,130 Q0,152 26,130" fill="none" stroke="#fff3c4" stroke-width="12"/>
<path d="M-46,180 H46 V230 H80 Q88,280 86,322 L-86,322 Q-88,280 -80,230 H-46Z" fill="#26a7a0" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
<path d="M50,236 H74 Q82,280 80,315 H40 Q56,280 50,236Z" fill="#17807f" opacity=".6"/>
<path d="M-42,184 L-52,134M42,184 L52,134" stroke="${INK}" stroke-width="26"/><path d="M-42,184 L-52,134M42,184 L52,134" stroke="#26a7a0" stroke-width="14"/>
<circle cx="-40" cy="192" r="9" fill="#ffe99a" stroke="${INK}" stroke-width="4"/><circle cx="40" cy="192" r="9" fill="#ffe99a" stroke="${INK}" stroke-width="4"/>
<path d="M-28,222 h56 v22 q0,24 -28,24 q-28,0 -28,-24z" fill="#3cc4ba" stroke="${INK}" stroke-width="5"/><g transform="translate(0,246) scale(.32)">${leaf(0,0).replace('rotate(18)','')}</g>`}
const legs=()=>`${limb('M-42,330 L-44,428',38,SKIN)}${limb('M42,330 L44,428',38,SKIN)}
<path d="M-90,312 H90 L86,366 H8 L0,336 L-8,366 H-86Z" fill="#26a7a0" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M-85,356 H-10M10,356 H85" stroke="#8fe5dc" stroke-width="9"/>
${[-44,44].map(x=>`<rect x="${x-25}" y="412" width="50" height="30" rx="7" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M${x-32},470 Q${x-36},434 ${x},434 Q${x+36},434 ${x+32},470Z" fill="#ff6f59" stroke="${INK}" stroke-width="6"/><path d="M${x-40},470 H${x+40}" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M${x-39},470 H${x+39}" stroke="#fff" stroke-width="11" stroke-linecap="round"/>`).join('')}`;
// แว่นขยาย จุด 0,0 = กลางเลนส์
const lens=(r,inner='',rot=0,id='l')=>`<g><g transform="rotate(${rot})"><path d="M0,${r+6} V${r+110}" stroke="${INK}" stroke-width="34" stroke-linecap="round"/><path d="M0,${r+12} V${r+108}" stroke="#ff6f59" stroke-width="21" stroke-linecap="round"/><path d="M-4,${r+34} V${r+96}" stroke="#ffb09c" stroke-width="5" stroke-linecap="round"/></g><clipPath id="${id}"><circle r="${r}"/></clipPath><g clip-path="url(#${id})">${inner}</g><circle r="${r}" fill="#bdf3ff" opacity=".16"/><circle r="${r}" fill="none" stroke="${INK}" stroke-width="26"/><circle r="${r}" fill="none" stroke="#ffc93c" stroke-width="14"/><path d="M${-r*.66},${-r*.3} A${r*.74},${r*.74} 0 0 1 ${-r*.1},${-r*.72}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".9"/></g>`;
module.exports={INK,SKIN,SKIN2,limb,eye,head,hairBack,torso,legs,hand,lens,leaf};
