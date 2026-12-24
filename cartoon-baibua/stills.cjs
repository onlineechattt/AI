const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const B=require('./baibua.cjs'),{INK,SKIN}=B;
let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*R();
const T=(x,y,s,t,f=INK,w=700,a='middle',ex='')=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${f}" text-anchor="${a}" ${ex}>${t}</text>`;
// ---------- 1 ตัวละคร ----------
function sheet(){
 const big=`<rect x="-90" y="-90" width="180" height="180" fill="${SKIN}"/>${B.eye(0,6,1.75,-3,2)}`;
 const main=`<g transform="translate(520,372) scale(1.18)"><ellipse cy="484" rx="170" ry="20" fill="#e0a94f" opacity=".45"/>
 ${B.hairBack()}${B.legs()}${B.torso()}
 ${B.limb('M-62,156 C-120,200 -128,240 -84,262',30,'#ffc93c').replace(/Z/g,'')}
 <g transform="translate(-58,262) rotate(-10)"><rect x="-52" y="-52" width="92" height="112" rx="9" fill="#8b6be0" stroke="${INK}" stroke-width="7"/><path d="M-36,-52 V60" stroke="#6748b8" stroke-width="8"/><rect x="-22" y="-32" width="48" height="30" rx="5" fill="#fff"/>${T(2,-9,26,'?','#ff6f59')}</g>
 ${B.hand(-88,276,20,-1)}
 <g transform="rotate(5)">${B.head({mouth:'smile',brow:[2,6,-16,-12],lx:3,ly:0})}
 <g transform="translate(56,10)">${B.lens(64,big,-32,'a')}</g></g>
 ${B.limb('M64,158 C128,190 156,184 138,150',30,'#ffc93c')}${B.hand(127,132,-28,1)}</g>`;
 const face=(x,y,c,o,l)=>`<circle cx="${x}" cy="${y}" r="136" fill="${c}"/><g transform="translate(${x},${y+14}) scale(.72)">${B.hairBack()}${B.head(o)}</g><rect x="${x-100}" y="${y+152}" width="200" height="60" rx="30" fill="#fff" stroke="${INK}" stroke-width="6"/>${T(x,y+195,36,l)}`;
 return [1920,1080,`<rect width="1920" height="1080" fill="#fff2d2"/><path d="M0,0H1040C960,240 1080,420 980,640C900,820 1000,960 960,1080H0Z" fill="#ffd977"/>
 ${[[120,180,70],[880,150,46],[150,800,40],[860,880,64]].map(([x,y,s])=>T(x,y,s*2,'?','#ffc74a',700,'middle',`transform="rotate(${x%30-15} ${x} ${y})"`)).join('')}
 ${main}
 ${T(1110,190,128,'ใบบัว',INK,700,'start')}${T(1118,258,42,'8 ขวบ เด็กขี้สงสัย','#17807f',500,'start')}
 <path d="M1118,300 H1790 q26,0 26,26 v62 q0,26 -26,26 H1118 q-26,0 -26,-26 v-10 l-52,14 52,-44 v-22 q0,-26 26,-26z" fill="#fff" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>${T(1454,376,50,'“เอ๊ะ... ทำไมนะ?”','#ff6f59')}
 ${face(1160,670,'#a8e6df',{mouth:'hmm',brow:[4,8,-18,-14],lx:6,ly:-7},'สงสัย')}${face(1740,670,'#ffc4b8',{mouth:'oh',brow:[-14,-20,-20,-14],es:1.12},'ตกใจ')}${face(1450,670,'#ffd977',{mouth:'open',brow:[-10,-12,-12,-10]},'อ๋อ!')}`];
}
// ---------- 2 ใต้ผิว ----------
function cells(y0,rows,cw,ch,cols,wave){let o='';const J={};const v=(i,j)=>J[i+','+j]||(J[i+','+j]=[rr(-.13,.13)*cw,rr(-.13,.13)*ch]);
 const P=(i,j)=>{const [a,b]=v(i,j);const x=i*cw/2-60+a;return [x,y0+j*ch+b+wave(x)]};
 for(let j=0;j<rows;j++)for(let i=(j%2);i<2*1240/cw;i+=2){const p=[P(i,j),P(i+1,j),P(i+2,j),P(i+2,j+1),P(i+1,j+1),P(i,j+1)];const cx=p.reduce((s,q)=>s+q[0],0)/6,cy=p.reduce((s,q)=>s+q[1],0)/6;
 const q=p.map(a=>[cx+(a[0]-cx)*.8,cy+(a[1]-cy)*.76].map(n=>n.toFixed(1)).join());const c=cols[j%cols.length];
 o+=`<polygon points="${q.join(' ')}" fill="${c[0]}" stroke="${c[0]}" stroke-width="16" stroke-linejoin="round"/>`;
 if(c[1])o+=`<ellipse cx="${cx}" cy="${cy+3}" rx="${cw*.13}" ry="${ch*.17}" fill="${c[1]}"/><ellipse cx="${cx-cw*.2}" cy="${cy-ch*.2}" rx="${cw*.1}" ry="${ch*.07}" fill="#fff" opacity=".45"/>`}
 return o}
const rbc=(x,y,s,r,f=1)=>`<g transform="translate(${x},${y}) rotate(${r}) scale(${s})"><ellipse rx="46" ry="40" fill="#f0394b" stroke="#8d1533" stroke-width="6"/><ellipse cy="2" rx="29" ry="22" fill="#d11f3c"/><ellipse cx="-22" cy="-22" rx="12" ry="6" fill="#ff9a9a" transform="rotate(-35 -22 -22)"/>${f?`<circle cx="-11" cy="-2" r="5.5" fill="#fff"/><circle cx="11" cy="-2" r="5.5" fill="#fff"/><circle cx="-10" cy="-1" r="3" fill="#4a0d20"/><circle cx="12" cy="-1" r="3" fill="#4a0d20"/><path d="M-7,8 Q0,15 7,8" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`:''}</g>`;
const wbc=(x,y,s,fx=1)=>`<g transform="translate(${x},${y}) scale(${s*fx},${s})"><path d="M-50,8 C-66,-14 -44,-30 -40,-44 C-20,-66 4,-52 20,-54 C48,-52 48,-26 56,-8 C66,16 44,28 38,42 C18,60 -6,48 -20,50 C-44,48 -40,26 -50,8Z" fill="#f4f7ff" stroke="#5a5fa8" stroke-width="6"/><path d="M-30,34 Q6,52 40,20 Q36,44 10,46 Q-18,48 -30,34Z" fill="#c9d3ff"/><path d="M-34,-34 Q4,-78 44,-32 Q4,-46 -34,-34Z" fill="#5b8def" stroke="#5a5fa8" stroke-width="6" stroke-linejoin="round"/><path d="M-4,-56 v-16" stroke="#ffc93c" stroke-width="9" stroke-linecap="round"/><circle cx="-14" cy="-10" r="8" fill="#2c2f63"/><circle cx="18" cy="-10" r="8" fill="#2c2f63"/><circle cx="-16" cy="-13" r="3" fill="#fff"/><circle cx="16" cy="-13" r="3" fill="#fff"/><path d="M-26,-24 L-8,-18M30,-24 L12,-18" stroke="#2c2f63" stroke-width="5" stroke-linecap="round"/><path d="M-10,10 Q2,20 14,10" fill="none" stroke="#2c2f63" stroke-width="5" stroke-linecap="round"/></g>`;
const drop=(x,y,s,r=0)=>`<g transform="translate(${x},${y}) rotate(${r}) scale(${s})"><path d="M0,-30 C10,-10 22,0 20,14 C18,34 -18,34 -20,14 C-22,0 -10,-10 0,-30Z" fill="#a6e83c" stroke="#4c8a1c" stroke-width="5"/><ellipse cx="-7" cy="10" rx="4" ry="8" fill="#f1ffc9"/></g>`;
function skin(){
 const W=1080,H=1920,wv=x=>Math.sin(x/170)*14+Math.sin(x/61)*4, S=590;
 const line=(y,k=1)=>{let d='';for(let x=-20;x<=1100;x+=20)d+=(d?'L':'M')+x+','+(y+wv(x)*k).toFixed(1);return d};
 const ves=x=>1470+Math.sin((x+150)/260)*62, VR=122;
 const vpath=(o)=>{let d='';for(let x=-40;x<=1120;x+=20)d+=(d?'L':'M')+x+','+(ves(x)+o).toFixed(1);return d};
 const hair=(x,h,l)=>`<path d="M${x-15},${S+30} C${x-14},${S-h*.5} ${x+l*.4},${S-h*.8} ${x+l},${S-h} C${x+l*.5+16},${S-h*.7} ${x+18},${S-h*.4} ${x+16},${S+30}Z" fill="#6b4038" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M${x-4},${S+4} C${x-3},${S-h*.4} ${x+l*.35},${S-h*.7} ${x+l*.75},${S-h*.88}" fill="none" stroke="#a0695a" stroke-width="6" stroke-linecap="round"/><ellipse cx="${x}" cy="${S+18+wv(x)}" rx="36" ry="12" fill="#e79a72"/>`;
 let fib='';for(let i=0;i<34;i++){const y=rr(930,1900),x=rr(-100,900),l=rr(180,420),a=rr(14,34);fib+=`<path d="M${x},${y} q${l/4},${-a} ${l/2},0 t${l/2},0" fill="none" stroke="${i%2?'#ff9fb0':'#c9486f'}" stroke-width="${rr(7,15)}" stroke-linecap="round" opacity="${i%2?.42:.34}"/>`}
 let bub='';for(let i=0;i<26;i++)bub+=`<circle cx="${rr(20,1060)}" cy="${rr(930,1880)}" r="${rr(4,13)}" fill="#ffe0dc" opacity="${rr(.25,.6)}"/>`;
 let rb='';for(let i=0;i<11;i++){const x=-10+i*108+rr(-14,14);rb+=rbc(x,ves(x)+(i%2?44:-42)+rr(-8,8),rr(.86,1.04),rr(-18,18),i%3!==1)}
 const px=690, tip=ves(px)-34;
 const leg=(d)=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="30" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#6f5b9a" stroke-width="18" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#f3ecff" stroke-width="18" stroke-dasharray="26 70"/>`;
 const mos=`${leg('M900,60 L1000,240 L950,596')}${leg('M800,60 L880,300 L830,588')}
 <path d="M830,60 C900,-40 1100,-60 1200,40 L1200,140 C1060,190 900,170 830,60Z" fill="#6f5b9a" stroke="${INK}" stroke-width="8"/><path d="M940,120 Q920,40 960,-20M1020,150 Q1000,60 1040,0" stroke="#f3ecff" stroke-width="18" fill="none"/>
 <path d="M880,20 C760,-60 640,-140 500,-120 L1080,-200 L1080,10Z" fill="#d9f4ff" opacity=".85" stroke="${INK}" stroke-width="6"/>
 ${leg('M740,80 L560,330 L500,592')}
 <circle cx="800" cy="70" r="92" fill="#836db3" stroke="${INK}" stroke-width="8"/><path d="M736,40 Q780,-10 850,20" stroke="#a996d6" stroke-width="16" fill="none" stroke-linecap="round"/>
 <path d="M640,130 C600,60 560,50 500,64M664,116 C650,50 620,10 570,-6" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>${[[590,72],[560,60],[530,60],[634,44],[612,20]].map(([x,y])=>`<path d="M${x},${y} l-10,-26M${x},${y} l-18,22" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`).join('')}
 <circle cx="${px}" cy="212" r="112" fill="#836db3" stroke="${INK}" stroke-width="8"/><path d="M600,240 A104,104 0 0 0 780,268 A130,130 0 0 1 600,240Z" fill="#5d4a88" opacity=".6"/>
 ${[[-48,0],[50,0]].map(([x])=>`<ellipse cx="${px+x}" cy="196" rx="46" ry="54" fill="#fff" stroke="${INK}" stroke-width="7"/><ellipse cx="${px+x*.8-4}" cy="216" rx="22" ry="28" fill="#2b1420"/><circle cx="${px+x*.8-12}" cy="204" r="8" fill="#fff"/>`).join('')}
 <path d="M612,146 L588,122M626,138 L612,108M766,146 L790,122M752,138 L768,108" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><ellipse cx="616" cy="266" rx="18" ry="10" fill="#ff9fc0" opacity=".8"/><ellipse cx="764" cy="266" rx="18" ry="10" fill="#ff9fc0" opacity=".8"/>`;
 const sheath=B.limb(`M${px},326 C${px+4},380 ${px+98},400 ${px+92},470 C${px+88},530 ${px+20},530 ${px+8},${S-14}`,26,'#a996d6');
 const off=[-10,-6,-2,2,6,10],col=['#c9f3ff','#fff','#ffe08a','#ffe08a','#fff','#c9f3ff'];
 const nee=o=>off.map((k,i)=>{const e=tip-Math.abs(k)*5.5-(i%2)*14,d=`M${px+k*.62},320 L${px+k},${S+60} C${px+k*1.25},1050 ${px+k*1.2},1200 ${px+k*.7},${e}`;return o?`<path d="${d}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>`:`<path d="${d}" fill="none" stroke="${col[i]}" stroke-width="3.6" stroke-linecap="round"/>`}).join('');
 const bx=280,by=1130;
 const sub=`<path d="M${bx+222},${by+22} L740,1250 L690,1440 L${bx+222},${by+78}Z" fill="url(#beam)"/>
 <g transform="translate(${bx},${by})"><circle r="190" fill="#8fe9ff" opacity=".28"/><clipPath id="bc"><path d="M-300,-300H300V60Q180,150 0,168 Q-180,150 -300,60Z"/></clipPath>
 <g clip-path="url(#bc)"><g transform="translate(-6,-22) scale(.72)">${B.hairBack()}${B.torso()}${B.head({mouth:'open',brow:[-14,-16,-16,-14],lx:7,ly:4,es:1.08})}${B.limb('M62,158 C110,170 140,150 160,112',30,'#ffc93c')}${B.hand(168,90,10,1)}${B.limb('M-62,158 C-104,180 -110,200 -84,226',30,'#ffc93c')}${B.hand(-76,236,60,1)}</g></g>
 <path d="M-186,48 Q0,140 186,48 Q160,184 0,190 Q-160,184 -186,48Z" fill="#ffc93c" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M-160,96 Q0,176 160,96" stroke="#ff6f59" stroke-width="16" fill="none"/>${[-90,0,90].map(x=>`<circle cx="${x}" cy="${x?142:158}" r="13" fill="#bdf3ff" stroke="${INK}" stroke-width="5"/>`).join('')}
 <circle r="192" fill="none" stroke="#fff" stroke-width="8" opacity=".9"/><path d="M-156,-60 A168,168 0 0 1 -50,-160" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity=".95"/><circle cx="-20" cy="-168" r="7" fill="#fff"/>
 <path d="M176,34 l44,-14 v60 l-44,-10z" fill="#ff6f59" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><ellipse cx="222" cy="50" rx="12" ry="30" fill="#fffbe0" stroke="${INK}" stroke-width="6"/></g>`;
 const tag=(x,y,t,c)=>`<g transform="translate(${x},${y})"><rect x="-${t.length*11+22}" y="-31" width="${t.length*22+44}" height="62" rx="31" fill="${c}" stroke="#fff" stroke-width="5"/>${T(0,12,34,t,'#fff',500)}</g>`;
 return [W,H,`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#7fd6f2"/><stop offset="1" stop-color="#fff0c9"/></linearGradient><linearGradient id="der" x2="0" y2="1"><stop stop-color="#ff8a9a"/><stop offset=".5" stop-color="#e65a80"/><stop offset="1" stop-color="#8f2c66"/></linearGradient><linearGradient id="beam"><stop stop-color="#fffbd0" stop-opacity=".75"/><stop offset="1" stop-color="#fffbd0" stop-opacity=".12"/></linearGradient><radialGradient id="glow"><stop stop-color="#fff3b8" stop-opacity=".95"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></radialGradient><radialGradient id="vig" cy=".45" r=".8"><stop offset=".62" stop-color="#3a0c3c" stop-opacity="0"/><stop offset="1" stop-color="#3a0c3c" stop-opacity=".55"/></radialGradient></defs>
 <rect width="1080" height="1920" fill="url(#sky)"/><circle cx="170" cy="150" r="80" fill="#fff" opacity=".35"/><circle cx="330" cy="330" r="46" fill="#fff" opacity=".3"/>
 ${hair(90,330,70)}${hair(330,250,-50)}${hair(1030,170,-30)}
 <path d="${line(S)} V1940 H-20Z" fill="#d9775f"/>${cells(S+14,2,170,30,[['#ffe3bd'],['#ffd3a4']],wv)}${cells(S+82,3,132,76,[['#ffc194','#f28f70'],['#ffae8b','#ec7c68'],['#ff9c88','#e0637a']],wv)}
 <path d="${line(S)}" fill="none" stroke="#fff3d6" stroke-width="13"/><path d="${line(S-8)}" fill="none" stroke="${INK}" stroke-width="7"/>
 <path d="${line(918,1.7)} V1940 H-20Z" fill="url(#der)" stroke="#a83a5f" stroke-width="8"/>${fib}${bub}
 <path d="${vpath(0)}" fill="none" stroke="#5e1038" stroke-width="${VR*2+34}"/><path d="${vpath(0)}" fill="none" stroke="#ff6f7d" stroke-width="${VR*2+20}"/><path d="${vpath(0)}" fill="none" stroke="#7c1238" stroke-width="${VR*2-14}"/><path d="${vpath(12)}" fill="none" stroke="#a81c42" stroke-width="${VR*2-60}"/>${rb}<path d="${vpath(-VR-1)}" fill="none" stroke="#ffc0bd" stroke-width="7" stroke-dasharray="150 40 60 50" stroke-linecap="round"/>
 ${sub}<circle cx="${px}" cy="${tip-60}" r="150" fill="url(#glow)"/>
 ${nee(1)}${nee(0)}${mos}<g>${nee(1).replace(/<path/g,'<path clip-path="url(#ab)"')}${nee(0).replace(/<path/g,'<path clip-path="url(#ab)"')}</g><clipPath id="ab"><rect y="318" width="1080" height="${S-318}"/></clipPath>${sheath}
 ${drop(770,1120,.95,-20)}${drop(822,1200,1.15,-40)}${drop(756,1236,.8,-10)}${drop(850,1100,.7,-50)}
 ${wbc(980,1165,1.05,-1)}${wbc(905,1262,.72,-1)}${wbc(1030,1262,.72,-1)}
 <rect width="1080" height="1920" fill="url(#vig)"/>
 ${tag(150,760,'ผิวชั้นนอก','#d9604c')}${tag(850,1030,'น้ำลายยุง','#5f9a22')}${tag(170,1650,'ท่อเลือด','#a3183f')}
 ${T(540,1772,66,'“มันกำลังหาท่อเลือด...','#fff',700,'middle',`stroke="${INK}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"`)}${T(540,1856,66,'เจอแล้ว!”','#ffe04f',700,'middle',`stroke="${INK}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"`)}`];
}
(async()=>{const b=await chromium.launch();for(const [n,[w,h,s]] of Object.entries({'01_baibua_character':sheet(),'02_under_skin':skin()})){
 const f=path.join(__dirname,n+'.html');fs.writeFileSync(f,`<!doctype html><meta charset="utf-8"><style>${[400,500,700].map((k,i)=>`@font-face{font-family:Kanit;font-weight:${k};src:url(fonts/Kanit-${['Regular','Medium','Bold'][i]}.ttf)}`).join('')}body{margin:0}svg{display:block;font-family:Kanit}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`);
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:+process.argv[2]||1});await p.goto('file://'+f);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(__dirname,n+'.png')});fs.unlinkSync(f)}await b.close()})();
