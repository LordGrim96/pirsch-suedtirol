(()=>{
'use strict';
let W=1280; const H=720,WORLD=2600,LT=472,LB=702;
const sc=y=>0.42+(y-LT)/(LB-LT)*0.78;
const distM=y=>Math.round(280-(y-LT)/(LB-LT)*240);
const lerp=(a,b,k)=>a+(b-a)*k, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const MONTHS=['Mai','Juni','Juli','August','September','Oktober','November','Dezember','Januar'];

// ---------- species (seasons in MONTHS index, null = protected) ----------
const SP={
  hirsch:{name:'Rothirsch',type:'deer',horn:'hirsch',pts:30,season:[0,7],w:100,h:44,leg:46,legW:6,col:'#7a4a2a',dark:'#4a2c18',speed:38,weight:3},
  reh:{name:'Rehbock',type:'deer',horn:'reh',pts:15,season:[0,7],w:66,h:30,leg:34,legW:4,col:'#a0643a',dark:'#5e3a20',speed:42,weight:4},
  gams:{name:'Gams',type:'deer',horn:'gams',pts:25,season:[3,7],w:66,h:32,leg:32,legW:4.5,col:'#3e3026',dark:'#241a14',speed:40,weight:3},
  wildschwein:{name:'Wildschwein',type:'boar',pts:20,season:[5,8],w:84,h:42,leg:18,legW:7,col:'#3d332c',dark:'#221c18',speed:34,weight:2},
  fuchs:{name:'Rotfuchs',type:'fox',pts:10,season:[4,8],w:56,h:20,leg:20,legW:3,col:'#c8642a',dark:'#5a2c12',speed:55,weight:3},
  feldhase:{name:'Feldhase',type:'hare',pts:10,season:[4,7],w:34,h:20,leg:8,legW:3,col:'#9b7b55',dark:'#5d4630',speed:60,weight:3},
  schneehase:{name:'Schneehase',type:'hare',pts:10,season:[5,6],w:34,h:20,leg:8,legW:3,col:'#c9c2b5',winter:'#f4f6f7',dark:'#6b6358',speed:60,weight:2},
  birkhahn:{name:'Birkhahn',type:'bird',bird:'birk',pts:15,season:[5,7],span:70,col:'#1d1f26',speed:150,weight:2},
  steinhuhn:{name:'Steinhuhn',type:'bird',bird:'stein',pts:15,season:[5,7],span:54,col:'#8f8c86',speed:160,weight:2},
  schneehuhn:{name:'Alpenschneehuhn',type:'bird',bird:'schnee',pts:15,season:[5,6],span:54,col:'#b49a76',winter:'#f2f2ee',speed:160,weight:2},
  steinbock:{name:'Steinbock',type:'deer',horn:'stein',pts:0,season:null,w:76,h:38,leg:34,legW:5,col:'#7b6c58',dark:'#4a4034',speed:32,weight:2},
  wolf:{name:'Wolf',type:'fox',pts:0,season:null,w:74,h:28,leg:30,legW:4.5,col:'#77716a',dark:'#3e3a35',speed:50,weight:1,wolf:true},
  baer:{name:'Braunbär',type:'bear',pts:0,season:null,w:104,h:54,leg:30,legW:12,col:'#4e3524',dark:'#2c1d13',speed:28,weight:1},
  adler:{name:'Steinadler',type:'bird',bird:'adler',pts:0,season:null,span:150,col:'#4a3426',speed:90,weight:1},
};
let month=4;
const status=(sp,m=month)=>{const s=SP[sp].season; if(!s) return 'protected'; return (m>=s[0]&&m<=s[1])?'open':'closed';};
const season=(m=month)=>m<=3?'summer':m<=5?'autumn':'winter';
// Reviere: Gewichte je Art (0 = kommt dort nicht vor)
const REV={
  tal:{name:'Talboden',desc:'Wiesen, Obstgärten und Waldränder am Talgrund. Viel Rehwild, Hasen, Füchse und nachts das Schwarzwild.',
    w:{hirsch:.6,reh:2.4,gams:0,wildschwein:2.4,fuchs:2,feldhase:3,schneehase:0,birkhahn:.2,steinhuhn:.2,schneehuhn:0,steinbock:0,wolf:.6,baer:.3,adler:.3}},
  wald:{name:'Bergwald',desc:'Dichter Fichten- und Lärchenwald mit Lichtungen. Hier steht der Rothirsch, dazu Reh, Fuchs und Birkwild.',
    w:{hirsch:3,reh:2,gams:.6,wildschwein:1,fuchs:1.5,feldhase:.6,schneehase:.4,birkhahn:2,steinhuhn:.3,schneehuhn:.2,steinbock:.2,wolf:1,baer:1,adler:.6}},
  alm:{name:'Hochalm',desc:'Almweiden, Latschen und Geröll über der Waldgrenze. Gams, Schneehase, Raufußhühner – und der geschützte Steinbock.',
    w:{hirsch:.5,reh:.3,gams:3.2,wildschwein:0,fuchs:1,feldhase:0,schneehase:2.4,birkhahn:1,steinhuhn:2,schneehuhn:2.4,steinbock:2,wolf:.6,baer:.4,adler:2}},
};
const TOD={morgen:{name:'Morgen',spawn:.75},mittag:{name:'Mittag',spawn:1.7},abend:{name:'Abend',spawn:.7}};
const WXN={klar:'Klar',nebel:'Nebel',regen:'Regen',schnee:'Schnee'};
let revier='wald', tod='morgen', weather='klar', wind={dir:1,str:.4};
let mode='pirsch', crouch=false, noise=0, touchDuck=false; const HS_C=1300; // Hochsitz: Blickmitte in der Welt, Schwenken nur ±380 px
function rollWeather(){
  const s=season(), pool=s==='winter'?['klar','klar','nebel','schnee','schnee']:revier==='alm'?['klar','klar','nebel','regen',...(month>=5?['schnee']:[])]:['klar','klar','klar','nebel','regen'];
  weather=pool[Math.floor(Math.random()*pool.length)];
  wind={dir:Math.random()<.5?-1:1,str:Math.min(1,(revier==='alm'?.3:.1)+Math.random()*.6)};
}
const snowy=()=>season()==='winter'||weather==='schnee';
const RIFLES={r243:{name:'Repetierer .243 Win',lv:1,sway:1,woundT:[3.8,6],info:'leicht, flach schießend'},
  r308:{name:'Repetierer .308 Win',lv:2,sway:.9,woundT:[2.2,3.6],info:'mehr Wirkung, kürzere Flucht'},
  r764:{name:'Bergstutzen 7×64',lv:4,sway:.75,woundT:[1.4,2.4],info:'ruhig, für weite Bergschüsse'}};
const SCOPES={s8:{name:'2,5–8×',lv:1,z:[2.5,8]},s12:{name:'3–12×',lv:3,z:[3,12]},s16:{name:'4–16× Leuchtabsehen',lv:5,z:[4,16],lit:true}};
const LVXP=[0,80,200,380,620,950,1400,2000];
let prof={xp:0,book:[],best:[],equip:{rifle:'r243',scope:'s8'}};
try{const v=JSON.parse(localStorage.getItem('pirsch-profil')||'null'); if(v&&typeof v.xp==='number') prof={...prof,...v,equip:{...prof.equip,...(v.equip||{})}};}catch(e){}
const saveProf=()=>{try{localStorage.setItem('pirsch-profil',JSON.stringify(prof));}catch(e){}};
const levelOf=xp=>LVXP.filter(v=>xp>=v).length;
const rifle=()=>RIFLES[prof.equip.rifle]||RIFLES.r243, scope=()=>SCOPES[prof.equip.scope]||SCOPES.s8;
const hasStick=()=>levelOf(prof.xp)>=2;
// Trophäenbewertung (vereinfacht nach CIC-Punkten)
const TROPHY={hirsch:{min:150,max:225,m:[170,190,210],u:'CIC',ends:[8,16]},reh:{min:85,max:140,m:[105,115,130],u:'CIC',ends:[2,6]},
  gams:{min:88,max:118,m:[100,105,110],u:'CIC'},wildschwein:{min:95,max:128,m:[110,115,120],u:'CIC'},fuchs:{min:21.5,max:26,m:[23.5,24.5,25],u:'CIC'}};
const KG={hirsch:[120,190],reh:[14,22],gams:[22,38],wildschwein:[45,110],fuchs:[5,8],feldhase:[3,5],schneehase:[2.5,4],birkhahn:[1,1.4],steinhuhn:[.5,.7],schneehuhn:[.4,.6]};
function makeTrophy(sp){
  const T=TROPHY[sp], k=KG[sp]||[1,2], kg=Math.round((k[0]+Math.random()*(k[1]-k[0]))*10)/10;
  if(!T) return {kg};
  const u=Math.pow(Math.random(),1.6+(month<2?.6:0)), cic=Math.round((T.min+u*(T.max-T.min))*10)/10;
  const medal=cic>=T.m[2]?'gold':cic>=T.m[1]?'silber':cic>=T.m[0]?'bronze':null;
  const ends=T.ends?2*Math.round((T.ends[0]+u*(T.ends[1]-T.ends[0]))/2):null;
  return {kg,cic,medal,ends};
}
const shotName=o=>o==='bird'?'Treffer':KC_TXT[o]?KC_TXT[o][0][0]+KC_TXT[o][0].slice(1).toLowerCase():'Treffer';
const winter=()=>snowy();

// ---------- hunter ----------
const SKINS=['#f1c9a5','#d9a47c','#a86f4c','#6b452f'];
const HAIRS=['#2a1f17','#6b4a2e','#c0904f','#9b958c'];
const JACKETS={loden:'#46603f',braun:'#6b4a2e',signal:'#c8581c'};
const OPTS={
  skin:SKINS.map((c,i)=>({v:i,sw:c,label:'Hautton '+(i+1)})),
  hair:HAIRS.map((c,i)=>({v:i,sw:c,label:['Schwarz','Braun','Blond','Grau'][i]})),
  beard:[{v:'none',label:'Kein'},{v:'schnurr',label:'Schnurrbart'},{v:'voll',label:'Vollbart'}],
  hat:[{v:'tirol',label:'Jägerhut'},{v:'kappe',label:'Kappe'},{v:'none',label:'Ohne'}],
  jacket:[{v:'loden',label:'Loden grün'},{v:'braun',label:'Braun'},{v:'signal',label:'Signalorange'}],
};
let hunter=null;
try{const s=localStorage.getItem('pirsch-hunter'); if(s){const h=JSON.parse(s); if(h&&typeof h.name==='string'){h.name=h.name.slice(0,18); hunter=h;}}}catch(e){}
let draft=hunter?{...hunter}:{name:'Jakob',skin:1,hair:1,beard:'none',hat:'tirol',jacket:'loden'};
const look=h=>({skin:SKINS[h.skin]||SKINS[1],hair:HAIRS[h.hair]||HAIRS[1],beard:h.beard,hat:h.hat,jacket:JACKETS[h.jacket]||JACKETS.loden});
const MICHAEL={skin:'#e2b190',hair:'#a39d94',beard:'voll',hat:'tirol',jacket:'#3e5638'};
function saveHunter(){try{localStorage.setItem('pirsch-hunter',JSON.stringify(hunter));}catch(e){}}

function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=(n>>16)+amt,g=((n>>8)&255)+amt,b=(n&255)+amt;r=clamp(r,0,255);g=clamp(g,0,255);b=clamp(b,0,255);return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);}
function el2(g,x,y,rx,ry,rot=0){g.beginPath();g.ellipse(x,y,Math.max(rx,.1),Math.max(ry,.1),rot,0,Math.PI*2);g.fill();}
function portrait(cnv,o){
  const g=cnv.getContext('2d'), S=cnv.width; g.save(); g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,S,S); g.scale(S/100,S/100);
  const bg=g.createRadialGradient(50,38,6,50,50,72); bg.addColorStop(0,'#56695a'); bg.addColorStop(1,'#18201a'); g.fillStyle=bg; g.fillRect(0,0,100,100);
  // jacket + shirt
  g.fillStyle=o.jacket; g.beginPath(); g.moveTo(4,100); g.bezierCurveTo(7,80,24,71,50,70); g.bezierCurveTo(76,71,93,80,96,100); g.fill();
  g.fillStyle='#e6ddc9'; g.beginPath(); g.moveTo(41,70); g.lineTo(59,70); g.lineTo(50,88); g.fill();
  g.strokeStyle='rgba(150,40,30,.55)'; g.lineWidth=.8; for(let i=0;i<4;i++){g.beginPath();g.moveTo(43+i*4,70);g.lineTo(46+i*2.5,82);g.stroke();}
  g.fillStyle=shade(o.jacket,-28); g.beginPath(); g.moveTo(38,71); g.lineTo(50,90); g.lineTo(45,100); g.lineTo(31,76); g.fill(); g.beginPath(); g.moveTo(62,71); g.lineTo(50,90); g.lineTo(55,100); g.lineTo(69,76); g.fill();
  g.fillStyle='#c9b37a'; el2(g,40,86,1.3,1.3); el2(g,60,86,1.3,1.3);
  // neck, ears, head
  g.fillStyle=shade(o.skin,-14); g.fillRect(43,58,14,14);
  g.fillStyle=o.skin; el2(g,32.5,50,3.2,5.5); el2(g,67.5,50,3.2,5.5); el2(g,50,48,17.5,21);
  g.fillStyle='rgba(0,0,0,.08)'; el2(g,58,52,9,15);
  // hair
  g.fillStyle=o.hair;
  if(o.hat!=='tirol'){ g.beginPath(); g.ellipse(50,36,18.5,12,0,Math.PI,0); g.fill(); }
  g.fillRect(32,36,3.2,11); g.fillRect(64.8,36,3.2,11);
  // brows, eyes, nose, cheeks, mouth
  g.strokeStyle=shade(o.hair,-15); g.lineWidth=1.7; g.lineCap='round';
  g.beginPath(); g.moveTo(39,42); g.lineTo(46,41.3); g.moveTo(54,41.3); g.lineTo(61,42); g.stroke();
  g.fillStyle='#fff'; el2(g,42.5,46,2.8,1.7); el2(g,57.5,46,2.8,1.7);
  g.fillStyle='#3b2c1f'; el2(g,42.9,46,1.3,1.4); el2(g,57.9,46,1.3,1.4);
  g.strokeStyle=shade(o.skin,-35); g.lineWidth=1.1; g.beginPath(); g.moveTo(50,47); g.lineTo(48,55); g.lineTo(51,56); g.stroke();
  g.fillStyle='rgba(200,80,60,.16)'; el2(g,40,54,4,2.5); el2(g,60,54,4,2.5);
  if(o.beard==='voll'){ g.fillStyle=o.hair; g.beginPath(); g.moveTo(33,49); g.quadraticCurveTo(33,71,50,73); g.quadraticCurveTo(67,71,67,49); g.quadraticCurveTo(63,61,56,60); g.quadraticCurveTo(50,58,44,60); g.quadraticCurveTo(37,61,33,49); g.fill(); }
  g.strokeStyle='#7a3b2e'; g.lineWidth=1.2; g.beginPath(); g.moveTo(45,61.5); g.quadraticCurveTo(50,63.8,55,61.5); g.stroke();
  if(o.beard!=='none'){ g.fillStyle=o.hair; g.beginPath(); g.moveTo(41.5,60.5); g.quadraticCurveTo(45.5,55.5,50,57.6); g.quadraticCurveTo(54.5,55.5,58.5,60.5); g.quadraticCurveTo(54,59.2,50,59.8); g.quadraticCurveTo(46,59.2,41.5,60.5); g.fill(); }
  // hat
  if(o.hat==='tirol'){
    g.fillStyle='#3d4a36'; g.beginPath(); g.moveTo(35,33); g.lineTo(38.5,16); g.quadraticCurveTo(50,10,61.5,16); g.lineTo(65,33); g.fill();
    g.fillStyle='rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(50,12); g.quadraticCurveTo(48,22,50,31); g.lineTo(52,31); g.quadraticCurveTo(50,22,52,12); g.fill();
    g.fillStyle='#2a2a22'; g.fillRect(35.4,27.5,29.2,4);
    g.fillStyle='#34402f'; el2(g,50,33,25,4.5);
    g.lineWidth=.9; for(let i=0;i<14;i++){ g.strokeStyle=i%3?'#3a2e22':'#d4c39b'; g.beginPath(); g.moveTo(63,29); g.quadraticCurveTo(64+i*.6,20,62+i*1.1,9+Math.abs(i-7)*.9); g.stroke(); }
  } else if(o.hat==='kappe'){
    g.fillStyle='#55603a'; g.beginPath(); g.ellipse(50,34,18.5,13,0,Math.PI,0); g.fill(); el2(g,60,34.5,16,3.6,.04);
  }
  g.restore();
}

// ---------- scenery ----------
const mk=(w,h)=>{const k=document.createElement('canvas'); k.width=w; k.height=h; return k;};
function rng(seed){return()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};}
const L={}; let builtSeason='', blades=[], clouds=[];
function spruce(g,x,y,h,col,snow,larch){
  g.fillStyle='#2a1d14'; g.fillRect(x-h*.03,y-h*.12,h*.06,h*.14);
  for(let i=0;i<4;i++){const ty=y-h+i*h*.21, w=h*(.13+i*.07);
    g.fillStyle=larch?(i%2?'#d29b30':'#c38a26'):col; g.beginPath(); g.moveTo(x,ty); g.lineTo(x-w,ty+h*.32); g.lineTo(x+w,ty+h*.32); g.fill();
    if(snow){g.fillStyle='rgba(245,248,250,.9)'; g.beginPath(); g.moveTo(x,ty); g.lineTo(x-w*.75,ty+h*.22); g.lineTo(x+w*.2,ty+h*.17); g.fill();}
  }
}
function ridge(g,w,base,amp,step,cols,snowAll,snowFrac,r){
  const pts=[]; let x=-30; while(x<w+60){pts.push([x,base-amp*(.3+.7*r())]); x+=step*(.55+r()*.9);}
  const path=()=>{g.beginPath(); g.moveTo(-30,H); pts.forEach(p=>g.lineTo(p[0],p[1])); g.lineTo(w+60,H); g.closePath();};
  const gr=g.createLinearGradient(0,base-amp,0,base+80); gr.addColorStop(0,cols[0]); gr.addColorStop(1,cols[1]);
  g.fillStyle=gr; path(); g.fill();
  g.save(); path(); g.clip();
  for(let i=0;i<pts.length-1;i++){const p=pts[i], n=pts[i+1]; if(p[1]<n[1]){ g.fillStyle='rgba(25,35,70,.2)'; g.beginPath(); g.moveTo(p[0],p[1]); g.lineTo(n[0],n[1]); g.lineTo(n[0]+20,base+120); g.lineTo(p[0]+10,base+120); g.fill(); } }
  g.strokeStyle='rgba(255,255,255,.06)'; g.lineWidth=1.2; for(let i=0;i<w/5;i++){const sx=r()*w, sy=base-amp*r(); g.beginPath(); g.moveTo(sx,sy); g.lineTo(sx+(r()-.5)*4,sy+10+r()*40); g.stroke();}
  for(let i=1;i<pts.length-1;i++){const p=pts[i]; if(p[1]<pts[i-1][1]&&p[1]<pts[i+1][1]&&(snowAll||p[1]<base-amp*(1-snowFrac))){
    const d=snowAll?60:30; g.fillStyle='rgba(250,251,253,.95)'; g.beginPath(); g.moveTo(p[0],p[1]-2);
    g.lineTo(p[0]+d*1.1,p[1]+d*1.1); g.lineTo(p[0]+d*.5,p[1]+d*.7); g.lineTo(p[0]+d*.15,p[1]+d*1.05); g.lineTo(p[0]-d*.35,p[1]+d*.7); g.lineTo(p[0]-d*1.05,p[1]+d*1.15); g.closePath(); g.fill();
    g.fillStyle='rgba(150,170,205,.35)'; g.beginPath(); g.moveTo(p[0],p[1]); g.lineTo(p[0]+d*1.1,p[1]+d*1.1); g.lineTo(p[0]+d*.5,p[1]+d*.7); g.lineTo(p[0]+d*.15,p[1]+d*1.05); g.closePath(); g.fill();
  }}
  const hz=g.createLinearGradient(0,base-30,0,base+90); hz.addColorStop(0,'rgba(240,225,210,0)'); hz.addColorStop(1,'rgba(240,225,210,.45)'); g.fillStyle=hz; g.fillRect(0,base-30,w,200);
  g.restore();
}
function decid(g,x,y,h,col,snow){ // Laubbaum / Obstbaum
  g.fillStyle='#3a2a1c'; g.fillRect(x-h*.05,y-h*.45,h*.1,h*.47);
  g.fillStyle=col; el2(g,x,y-h*.62,h*.36,h*.3); el2(g,x-h*.22,y-h*.5,h*.24,h*.2); el2(g,x+h*.22,y-h*.52,h*.24,h*.2);
  g.fillStyle='rgba(255,255,255,.08)'; el2(g,x-h*.1,y-h*.74,h*.18,h*.1);
  if(snow){g.fillStyle='rgba(245,248,250,.85)'; el2(g,x,y-h*.86,h*.26,h*.07);}
}
function latsche(g,x,y,sz,snow){ g.fillStyle='#24361f'; el2(g,x,y,sz,sz*.45); g.fillStyle='#2f4628'; el2(g,x-sz*.3,y-sz*.18,sz*.55,sz*.3); el2(g,x+sz*.35,y-sz*.12,sz*.5,sz*.28); if(snow){g.fillStyle='rgba(245,248,250,.85)'; el2(g,x,y-sz*.32,sz*.7,sz*.16);} }
function buildScenery(force){
  const s=season(), key=s+revier+tod+weather; if(key===builtSeason&&!force) return; builtSeason=key; const r=rng(11+Object.keys(REV).indexOf(revier)*101);
  const snow=snowy(), over=weather==='regen'||weather==='schnee'||weather==='nebel';
  // Himmel nach Tageszeit und Wetter
  L.sky=mk(W,H); let g=L.sky.getContext('2d');
  const sk=g.createLinearGradient(0,0,0,470);
  const SKY={morgen:['#5a7bb0','#d7b4b0','#ffd2a0'],mittag:['#3f86cc','#a9c8dc','#e8eef0'],abend:['#33406e','#c77a6a','#ffb060']}[tod];
  const sc0=over?['#7d8894','#aeb5bb','#cfd3d4']:snow&&tod==='mittag'?['#6f8db0','#c7c9cf','#f0e6dc']:SKY;
  sk.addColorStop(0,sc0[0]); sk.addColorStop(.6,sc0[1]); sk.addColorStop(1,sc0[2]); g.fillStyle=sk; g.fillRect(0,0,W,H);
  // Gebirge: auf der Alm nah und hoch, im Tal fern und niedrig
  const FW=Math.ceil(W+(WORLD-W)*.25), MW=Math.ceil(W+(WORLD-W)*.55);
  const farP=revier==='alm'?[320,260,58]:revier==='tal'?[300,170,48]:[300,200,52];
  L.far=mk(FW,H); ridge(L.far.getContext('2d'),FW,farP[0],farP[1],farP[2],snow?['#c8d0dd','#97a3b8']:['#b6b9c8','#8f97ab'],snow,revier==='alm'?.65:.45,r);
  L.mid=mk(MW,H); g=L.mid.getContext('2d');
  if(revier==='alm'){ ridge(g,MW,400,170,30,snow?['#9aa6b8','#7d8a9c']:['#8c8f93','#6f7470'],snow,.35,r);
    for(let x=0;x<MW;x+=26){ if(r()<.4) latsche(g,x,412+r()*12,6+r()*6,snow); } }
  else if(revier==='tal'){ ridge(g,MW,400,90,60,snow?['#93a2b4','#76869a']:s==='autumn'?['#8a8a6a','#6f7a58']:['#7a9468','#5f7a4e'],snow,.1,r);
    for(let x=0;x<MW;x+=7){const y=418+r()*10; if(r()<.5) spruce(g,x,y,12+r()*8,snow?'#3c4d48':'#33493a',false,s==='autumn'&&r()<.3); else decid(g,x,y+4,14+r()*8,s==='autumn'?['#b8862e','#9a6a28','#c49a3a'][Math.floor(r()*3)]:'#3f6a32',snow);} }
  else { ridge(g,MW,392,130,36,snow?['#8796ab','#6d7c90']:s==='autumn'?['#7d7f86','#5f6b62']:['#76808a','#56685a'],snow,.2,r);
    for(let x=0;x<MW;x+=4){const y=415+r()*10; spruce(g,x,y,14+r()*12,snow?'#3c4d48':'#2a3f30',false,s==='autumn'&&r()<.25);} }
  // Boden
  L.near=mk(WORLD,H); g=L.near.getContext('2d');
  const GR={tal:{summer:['#5d8a30','#86ab48'],autumn:['#87823e','#a89a52']},wald:{summer:['#4a6a2a','#6a8a3c'],autumn:['#6f6a34','#8f8244']},alm:{summer:['#7a8a52','#9aa66a'],autumn:['#8a8456','#a69c6c']}}[revier];
  const gc=snow?['#d9e1e7','#f4f7f8']:GR[s==='winter'?'autumn':s];
  const mg=g.createLinearGradient(0,430,0,H); mg.addColorStop(0,gc[0]); mg.addColorStop(1,gc[1]);
  g.fillStyle=mg; g.beginPath(); g.moveTo(0,H); g.lineTo(0,445); for(let x=0;x<=WORLD;x+=40) g.lineTo(x,440+Math.sin(x/190)*(revier==='alm'?16:8)+r()*3); g.lineTo(WORLD,H); g.fill();
  for(let i=0;i<60;i++){g.fillStyle=snow?'rgba(255,255,255,.35)':'rgba(255,230,150,.07)'; el2(g,r()*WORLD,470+r()*230,60+r()*160,8+r()*16);}
  for(let i=0;i<40;i++){g.fillStyle=snow?'rgba(120,140,170,.12)':'rgba(20,40,10,.10)'; el2(g,r()*WORLD,470+r()*230,40+r()*120,6+r()*12);}
  // Waldkante je Revier
  if(revier==='wald'){ for(let row=0;row<4;row++){ for(let x=-10;x<WORLD+10;x+=7-row+r()*6){
      const y=426+row*8+r()*8, h=(30+row*12)+r()*30, col=['#2b3f2f','#223628','#1b2e20','#16281a'][row];
      spruce(g,x,y,h,snow?shade(col,8):col,snow,s==='autumn'&&r()<.3); } }
    // Lichtung: weniger Bäume in der Mitte zeichnen wir als helle Fläche
    g.fillStyle=snow?'rgba(255,255,255,.25)':'rgba(255,240,170,.08)'; el2(g,1300,520,520,60); }
  else if(revier==='tal'){ for(let row=0;row<2;row++){ for(let x=-10;x<WORLD+10;x+=18+r()*26){
      const y=436+row*8+r()*6, h=(24+row*10)+r()*20; if(r()<.45) spruce(g,x,y,h,snow?'#3c4d48':'#264030',snow,s==='autumn'&&r()<.3); else decid(g,x,y+4,h,s==='autumn'?['#c08a30','#a06a2a','#d0a040'][Math.floor(r()*3)]:'#3d6b30',snow); } }
    // Obstbäume auf der Wiese
    for(let i=0;i<7;i++) decid(g,200+i*340+r()*80,500+r()*40,58+r()*20,s==='summer'?'#4a7a36':s==='autumn'?'#b07a2a':'#6b5a48',snow); }
  else { for(let x=0;x<WORLD;x+=30+r()*60){ if(r()<.35) spruce(g,x,438+r()*8,18+r()*16,snow?'#3c4d48':'#33452f',snow,s==='autumn'); else latsche(g,x,446+r()*14,10+r()*10,snow);} }
  // Bodentextur
  const rockP=revier==='alm'?.16:.04;
  for(let i=0;i<2600;i++){const x=r()*WORLD, y=455+r()*250;
    if(r()<rockP){g.fillStyle=snow?'#a9b4bc':'#8c897f'; el2(g,x,y,6+r()*(revier==='alm'?22:14),3+r()*(revier==='alm'?8:5)); g.fillStyle='rgba(255,255,255,.18)'; el2(g,x-2,y-2,4,1.5);}
    else if(s==='summer'&&!snow&&r()<(revier==='tal'?.14:.06)){g.fillStyle=revier==='alm'?['#f4f0d8','#7a6ad8','#e8c73a'][Math.floor(r()*3)]:['#f4f0d8','#e8c73a','#b97cc9','#e3584a'][Math.floor(r()*4)]; el2(g,x,y,1.4,1.4);}
    else {g.strokeStyle=snow?'rgba(140,155,165,.45)':s==='autumn'?'rgba(95,80,30,.55)':'rgba(45,75,22,.55)'; g.lineWidth=1.2; g.beginPath(); g.moveTo(x,y); g.lineTo(x-2,y-4-r()*6); g.moveTo(x,y); g.lineTo(x+2,y-3-r()*6); g.stroke();}
  }
  if(revier==='alm'){ for(let i=0;i<18;i++){const x=r()*WORLD, y=470+r()*200, sz=14+r()*26; g.fillStyle=snow?'#b8c2ca':'#7f7c74'; el2(g,x,y,sz,sz*.55); g.fillStyle='rgba(255,255,255,.2)'; el2(g,x-sz*.25,y-sz*.2,sz*.45,sz*.18); g.fillStyle='rgba(0,0,0,.15)'; el2(g,x+sz*.2,y+sz*.25,sz*.6,sz*.15);} }
  // Kulissen
  if(revier!=='alm'){ // Hochsitz bei x=2150
    g.strokeStyle='#4a3424'; g.lineWidth=5; const hx=2150;
    g.beginPath(); g.moveTo(hx,500); g.lineTo(hx+14,370); g.moveTo(hx+60,500); g.lineTo(hx+46,370); g.moveTo(hx+5,455); g.lineTo(hx+55,455); g.moveTo(hx+9,415); g.lineTo(hx+51,415); g.moveTo(hx+3,470); g.lineTo(hx+49,385); g.stroke();
    g.fillStyle='#5b4230'; g.fillRect(hx+4,334,52,38); g.fillStyle='#2a1d14'; g.fillRect(hx+12,342,36,14); g.fillStyle='#3a2a1c'; g.beginPath(); g.moveTo(hx-2,336); g.lineTo(hx+30,318); g.lineTo(hx+62,336); g.fill(); }
  if(revier==='tal'){ // Stadel
    const bx=820, by0=486; g.fillStyle='#6a4a30'; g.fillRect(bx,by0-70,150,70); g.strokeStyle='rgba(30,18,10,.5)'; g.lineWidth=2; for(let i=1;i<10;i++){g.beginPath(); g.moveTo(bx+i*15,by0-70); g.lineTo(bx+i*15,by0); g.stroke();}
    g.fillStyle=snow?'#e8edf0':'#4a3426'; g.beginPath(); g.moveTo(bx-14,by0-66); g.lineTo(bx+75,by0-112); g.lineTo(bx+164,by0-66); g.fill(); g.fillStyle='#2a1d14'; g.fillRect(bx+60,by0-40,32,40); }
  if(revier==='alm'){ // Almhütte
    const bx=1450, by0=470; g.fillStyle='#8a8478'; g.fillRect(bx,by0-30,130,30); g.fillStyle='#6b4a30'; g.fillRect(bx+6,by0-62,118,32);
    g.fillStyle=snow?'#eef2f4':'#5a5650'; g.beginPath(); g.moveTo(bx-12,by0-58); g.lineTo(bx+65,by0-92); g.lineTo(bx+142,by0-58); g.fill(); g.fillStyle='#2a1d14'; g.fillRect(bx+20,by0-52,18,14); g.fillRect(bx+90,by0-52,18,14); g.fillRect(bx+56,by0-26,20,26);
    g.strokeStyle='#4a3424'; g.lineWidth=3; for(let i=0;i<12;i++){const fx=300+i*44; g.beginPath(); g.moveTo(fx,478); g.lineTo(fx+3,456); g.stroke();} g.beginPath(); g.moveTo(300,464); g.lineTo(784,462); g.stroke(); }
  else { g.strokeStyle='#5c4530'; g.lineWidth=3; for(let i=0;i<9;i++){const fx=380+i*38; g.beginPath(); g.moveTo(fx,488); g.lineTo(fx+2,462); g.stroke();}
    g.beginPath(); g.moveTo(380,470); g.lineTo(686,468); g.moveTo(380,480); g.lineTo(686,478); g.stroke(); }
  L.vig=mk(W,H); g=L.vig.getContext('2d'); const vg=g.createRadialGradient(W/2,H*.48,H*.35,W/2,H/2,W*.72); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.55)'); g.fillStyle=vg; g.fillRect(0,0,W,H);
  blades=[]; for(let i=0;i<(revier==='alm'?600:1100);i++) blades.push({x:r()*WORLD*1.25,y:H-60+r()*75,h:(revier==='alm'?12:18)+r()*(revier==='alm'?30:46),c:Math.floor(r()*3),p:r()*6});
  clouds=[]; for(let i=0;i<(over?12:7);i++) clouds.push({x:r()*1800,y:60+r()*170,w:120+r()*200,sp:4+r()*8});
}

// ---------- state ----------
let scene='title', camX=700, t=0, lastT=0;
let animals=[], target=null, holes=[], shells=[], smoke=[], splats=[], drops=[], feathers=[];
let aim={x:W/2,y:H/2}, inside=false, keys={};
let rightHeld=false, aimLock=false, rightDownT=0, breathKey=false, touchAim=false, ads=0, zoom=4;
let breath=1, gasp=0, swayA=1, hbT=0;
let kick=0, flash=0, spent=false, tracer=null, ring=0;
let chamber=1, mag=4, reserve=20, bolt=-1, boltDelay=0, reloadT=-1;
let score=0, timeLeft=150, log=[], paused=false, spawnT=0;
let idTarget=null, idT=0, msg=null, tut=null;

// ---------- audio ----------
let AC=null, master=null, echoIn=null, noiseBuf=null, muted=false;
function ensureAudio(){
  if(AC){ if(AC.state==='suspended') AC.resume(); return; }
  try{
    AC=new (window.AudioContext||window.webkitAudioContext)();
    master=AC.createGain(); master.gain.value=muted?0:.8; master.connect(AC.destination);
    const len=AC.sampleRate*2; noiseBuf=AC.createBuffer(1,len,AC.sampleRate); const d=noiseBuf.getChannelData(0); for(let i=0;i<len;i++) d[i]=Math.random()*2-1;
    const dl=AC.createDelay(2); dl.delayTime.value=.45; const fb=AC.createGain(); fb.gain.value=.4; const lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=650;
    echoIn=AC.createGain(); echoIn.gain.value=.55; echoIn.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(master);
    const w=AC.createBufferSource(); w.buffer=noiseBuf; w.loop=true; const wf=AC.createBiquadFilter(); wf.type='lowpass'; wf.frequency.value=320; const wg=AC.createGain(); wg.gain.value=.045; w.connect(wf).connect(wg).connect(master); w.start();
  }catch(e){AC=null;}
}
function nz(dur,freq,type,gain,when=0,echo=false){
  if(!AC) return; const t0=AC.currentTime+when; const s=AC.createBufferSource(); s.buffer=noiseBuf;
  const f=AC.createBiquadFilter(); f.type=type; f.frequency.value=freq; const g=AC.createGain();
  g.gain.setValueAtTime(gain,t0); g.gain.exponentialRampToValueAtTime(.001,t0+dur);
  s.connect(f).connect(g).connect(master); if(echo) g.connect(echoIn); s.start(t0,Math.random()); s.stop(t0+dur+.05);
}
function thump(freq,dur,gain,when=0){
  if(!AC) return; const t0=AC.currentTime+when; const o=AC.createOscillator(); const g=AC.createGain();
  o.frequency.setValueAtTime(freq,t0); o.frequency.exponentialRampToValueAtTime(freq*.5,t0+dur);
  g.gain.setValueAtTime(gain,t0); g.gain.exponentialRampToValueAtTime(.001,t0+dur); o.connect(g).connect(master); o.start(t0); o.stop(t0+dur+.05);
}
const sfx={
  shot(){nz(.7,1500,'lowpass',1,0,true); nz(.09,4200,'highpass',.55); thump(75,.4,.9);},
  click(){nz(.035,3400,'bandpass',.6);},
  bolt(){[0,.22,.52,.8].forEach((w,i)=>nz(.045,[2600,1700,2100,3100][i],'bandpass',.7,w));},
  reload(){nz(.06,1400,'bandpass',.6,.35); nz(.05,900,'bandpass',.4,.6); nz(.07,1200,'bandpass',.7,1.25); nz(.04,2600,'bandpass',.6,1.5);},
  heart(){thump(55,.13,.55);},
  hit(){thump(140,.08,.25,.12);},
  whoosh(){nz(1.2,700,'bandpass',.35); nz(.9,2400,'bandpass',.12,.2);},
  impact(bone){thump(55,.6,1); nz(.35,600,'lowpass',.8); if(bone){nz(.05,3800,'highpass',.9); nz(.08,2600,'bandpass',.7,.04); nz(.06,3200,'highpass',.6,.09);}},
};
function setMute(m){muted=m; if(master) master.gain.value=m?0:.8; $('bSound').textContent='Ton: '+(m?'aus':'an');}

// ---------- spawning ----------
function pickSpecies(any){
  const keys=any?Object.keys(SP):Object.keys(SP).filter(k=>(REV[revier].w[k]??1)>0);
  if(any) return keys[Math.floor(Math.random()*keys.length)];
  const open=keys.filter(k=>status(k)==='open'), closed=keys.filter(k=>status(k)==='closed'), prot=keys.filter(k=>status(k)==='protected');
  const roll=Math.random(); const pool=roll<.6&&open.length?open:roll<.83&&closed.length?closed:prot;
  const wt=k=>SP[k].weight*(REV[revier].w[k]??1);
  const tot=pool.reduce((s,k)=>s+wt(k),0); let x=Math.random()*tot;
  for(const k of pool){x-=wt(k); if(x<=0) return k;} return pool[0];
}
function spawn(any,inView){
  const sp=pickSpecies(any), p=SP[sp]; let x,dir;
  if(inView){ x=camX+120+Math.random()*(W-240); dir=Math.random()<.5?1:-1; }
  else { const left=Math.random()<.5; x=left?camX-120-Math.random()*380:camX+W+120+Math.random()*380;
    if(x<-40) x=camX+W+160; if(x>WORLD+40) x=camX-160; x=clamp(x,-40,WORLD+40);
    dir=(x<camX+W/2?1:-1)*(Math.random()<.8?1:-1); }
  if(p.type==='bird') animals.push({sp,bird:true,x,y:120+Math.random()*210,s:.55+Math.random()*.45,dir,speed:p.speed*(.8+Math.random()*.4),state:'fly',phase:Math.random()*6,t:0,vy:0,dist:Math.round(60+Math.random()*160)});
  else { const y=LT+Math.random()*(LB-LT); animals.push({sp,x,y,s:sc(y),dir,speed:p.speed*(.8+Math.random()*.4),state:'walk',phase:Math.random()*6,t:0,next:2+Math.random()*3,wounded:0}); }
}
function hitBox(a){
  const p=SP[a.sp];
  if(a.bird){const r=p.span*.32*a.s; return {x0:a.x-r,x1:a.x+r,y0:a.y-r*.6,y1:a.y+r*.6};}
  const w=p.w*a.s,h=p.h*a.s,leg=p.leg*a.s, top=a.y-leg-h-(p.type==='deer'||p.type==='fox'?h*.6:0);
  return {x0:a.x-w*.55-(a.dir>0?0:w*.2),x1:a.x+w*.55+(a.dir>0?w*.2:0),y0:top,y1:a.y-leg*.35};
}
// Treffer nur dort, wo das Tier wirklich gezeichnet ist (pixelgenau)
const hitCtx=(()=>{const k=document.createElement('canvas'); k.width=k.height=1; return k.getContext('2d',{willReadFrequently:true});})();
function pixelHit(a,x,y){
  hitCtx.setTransform(1,0,0,1,0,0); hitCtx.clearRect(0,0,1,1); hitCtx.setTransform(1,0,0,1,-x,-y);
  const oc=c; c=hitCtx; c.save(); c.translate(a.x,a.y); c.scale(a.dir*a.s,a.s); drawQuad(a); c.restore(); c=oc;
  return hitCtx.getImageData(0,0,1,1).data[3]>30;
}
function animalAt(x,y){
  const live=animals.filter(a=>a.state!=='dead'&&a.state!=='fall').sort((a,b)=>b.y-a.y);
  return live.find(a=>{const b=hitBox(a), m=a.bird?0:12*a.s; if(!(x>=b.x0-m&&x<=b.x1+m&&y>=b.y0-m*3&&y<=b.y1+m*3)) return false; return a.bird||pixelHit(a,x,y);});
}
const ANAT={}; const poseOf=a=>a.state==='graze'?'graze':'stand';
const anat=(sp,pose='stand')=>ANAT[sp+pose]||(ANAT[sp+pose]=kcAnatomy(SP[sp],pose));
const LETHAL=new Set(['heart','lungs','brain','neck']);
function hitInfo(a,wx,wy){
  if(a.bird) return {organ:'bird',vital:true};
  const p=SP[a.sp], A=anat(a.sp,poseOf(a)), off=p.type==='hare'?{x:p.w*.15,y:-p.h*.1}:{x:0,y:0};
  const lx=(wx-a.x)/(a.dir*a.s)+off.x, ly=(wy-a.y)/a.s+off.y, organ=kcClassify(A,lx,ly);
  return {organ,vital:LETHAL.has(organ),lx,ly,off,A};
}
const isVital=(a,x,y)=>hitInfo(a,x,y).vital;

// ---------- animal drawing ----------
let c=null;
function ell(x,y,rx,ry,rot=0){c.beginPath();c.ellipse(x,y,Math.max(rx,.1),Math.max(ry,.1),rot,0,Math.PI*2);c.fill();}
const bodyCol=p=>winter()&&p.winter?p.winter:p.col;
function drawQuad(a){
  const p=SP[a.sp],{w,h,leg}=p,by=-leg-h/2,moving=a.state==='walk'||a.state==='flee',ph=a.phase,grazing=a.state==='graze',lying=a.state==='lying';
  c.lineCap='round';
  if(p.type==='hare'){
    const hop=moving?Math.abs(Math.sin(ph))*10:0; c.translate(0,-hop);
    c.fillStyle=bodyCol(p); ell(-w*.15,-h*.45,w*.45,h*.5); ell(-w*.28,-h*.25,w*.22,h*.3); ell(w*.3,-h*.85,w*.2,h*.3);
    c.save(); c.translate(w*.27,-h*1.05); c.rotate(-.45-(moving?.5:0)); ell(0,-h*.45,3.5,h*.5); c.fillStyle='#222'; ell(0,-h*.88,2.4,3); c.restore();
    c.fillStyle='#111'; ell(w*.38,-h*.9,1.6,1.6); c.fillStyle='#fff'; ell(-w*.58,-h*.55,4,4); return;
  }
  c.strokeStyle=p.dark; c.lineWidth=p.legW;
  [-w*.33,-w*.24,w*.24,w*.33].forEach((x,i)=>{const sw=moving?Math.sin(ph+(i%2?Math.PI:0)+(i>1?Math.PI/2:0))*leg*.38:0;
    c.beginPath(); if(lying){const tw=(a.tw||0)*(i%2?1:-1); c.moveTo(x,by+h*.25); c.lineTo(x+leg*.5,by+h*.4+tw); c.lineTo(x+leg*.95,by+h*.46+tw*.5);} else {c.moveTo(x,by+h*.2); c.lineTo(x+sw*.5,-leg*.45); c.lineTo(x+sw,0);} c.stroke();});
  const col=bodyCol(p);
  if(p.type==='fox'){
    c.fillStyle=col; c.save(); c.translate(-w*.48,by); c.rotate(p.wolf?.7:.25); ell(-w*.22,0,w*.28,h*.32); c.fillStyle=p.wolf?'#3e3a35':'#f3efe6'; ell(-w*.46,0,w*.07,h*.2); c.restore();
    c.fillStyle=col; ell(0,by,w*.5,h*.5); c.fillStyle='rgba(0,0,0,.12)'; ell(0,by+h*.2,w*.45,h*.25);
    const hx=w*.5,hy=lying?by+h*.28:grazing?by+h*.5:by-h*.55;
    c.strokeStyle=col; c.lineWidth=h*.6; c.beginPath(); c.moveTo(w*.3,by-h*.1); c.lineTo(hx-4,hy); c.stroke();
    c.fillStyle=col; ell(hx,hy,h*.5,h*.38); c.beginPath(); c.moveTo(hx+h*.3,hy-h*.2); c.lineTo(hx+h*1.05,hy+h*.12); c.lineTo(hx+h*.25,hy+h*.3); c.fill();
    c.fillStyle=p.dark; c.beginPath(); c.moveTo(hx-h*.25,hy-h*.2); c.lineTo(hx-h*.1,hy-h*.85); c.lineTo(hx+h*.15,hy-h*.25); c.fill();
    if(!p.wolf){c.fillStyle='#f3efe6'; ell(w*.32,by+h*.15,w*.1,h*.28); ell(hx+h*.5,hy+h*.2,h*.4,h*.12);}
    c.fillStyle='#111'; ell(hx+h*.3,hy-h*.05,1.8,1.8); ell(hx+h*1.03,hy+h*.12,2,2); return;
  }
  if(p.type==='boar'){
    c.fillStyle=col; ell(0,by,w*.5,h*.55);
    c.fillStyle=p.dark; c.beginPath(); c.moveTo(-w*.3,by-h*.45); c.lineTo(0,by-h*.72); c.lineTo(w*.3,by-h*.5); c.lineTo(w*.2,by-h*.3); c.fill();
    const hx=w*.5,hy=lying?by+h*.28:grazing?by+h*.35:by+h*.05;
    c.fillStyle=col; c.beginPath(); c.moveTo(w*.3,hy-h*.45); c.lineTo(hx+h*.85,hy+h*.15); c.lineTo(hx+h*.8,hy+h*.4); c.lineTo(w*.3,hy+h*.4); c.fill();
    c.fillStyle='#5a4a40'; ell(hx+h*.85,hy+h*.27,h*.08,h*.15);
    c.fillStyle='#ece4d4'; c.beginPath(); c.moveTo(hx+h*.55,hy+h*.3); c.lineTo(hx+h*.62,hy+h*.05); c.lineTo(hx+h*.66,hy+h*.3); c.fill();
    c.fillStyle=p.dark; c.beginPath(); c.moveTo(w*.38,hy-h*.35); c.lineTo(w*.42,hy-h*.7); c.lineTo(w*.5,hy-h*.3); c.fill();
    c.fillStyle='#111'; ell(hx+h*.25,hy-h*.1,1.8,1.8); return;
  }
  if(p.type==='bear'){
    c.fillStyle=col; ell(0,by,w*.5,h*.55); ell(-w*.05,by-h*.35,w*.3,h*.35);
    const hx=w*.5,hy=lying?by+h*.28:grazing?by+h*.35:by-h*.1;
    ell(hx,hy,h*.38,h*.34); ell(hx+h*.38,hy+h*.08,h*.24,h*.16); ell(hx-h*.15,hy-h*.34,h*.12,h*.12);
    c.fillStyle='#111'; ell(hx+h*.12,hy-h*.08,2.2,2.2); ell(hx+h*.6,hy+h*.06,3,2.4); return;
  }
  if(p.horn==='reh'){c.fillStyle='#f4ede0'; ell(-w*.47,by-h*.05,w*.08,h*.3);}
  if(p.horn==='hirsch'){c.fillStyle='#d9c29a'; ell(-w*.47,by-h*.05,w*.08,h*.32);}
  c.fillStyle=col; ell(0,by,w*.5,h*.5); c.fillStyle='rgba(0,0,0,.13)'; ell(0,by+h*.22,w*.46,h*.25); c.fillStyle='rgba(255,230,190,.10)'; ell(-w*.05,by-h*.25,w*.38,h*.18);
  if(p.horn==='gams'){c.fillStyle=p.dark; c.fillRect(-w*.3,by-h*.5,w*.6,h*.18);}
  const hx=lying?w*.6:grazing?w*.62:w*.5, hy=lying?by+h*.22:grazing?by+h*.75:by-h*.95;
  c.strokeStyle=p.horn==='hirsch'?p.dark:col; c.lineWidth=h*.42; c.beginPath(); c.moveTo(w*.32,by-h*.05); c.lineTo(hx-h*.1,hy+h*.1); c.stroke();
  c.fillStyle=col; ell(hx,hy,h*.32,h*.24,.15);
  c.beginPath(); c.moveTo(hx+h*.1,hy-h*.16); c.lineTo(hx+h*.62,hy+h*.08); c.lineTo(hx+h*.55,hy+h*.2); c.lineTo(hx,hy+h*.2); c.fill();
  if(p.horn==='gams'){c.fillStyle='#e6dccb'; c.beginPath(); c.moveTo(hx-h*.05,hy-h*.2); c.lineTo(hx+h*.55,hy+h*.05); c.lineTo(hx+h*.5,hy+h*.14); c.lineTo(hx-h*.1,hy-h*.05); c.fill();}
  if(p.horn==='stein'){c.fillStyle=p.dark; c.beginPath(); c.moveTo(hx+h*.3,hy+h*.2); c.lineTo(hx+h*.38,hy+h*.48); c.lineTo(hx+h*.45,hy+h*.2); c.fill();}
  c.fillStyle=p.dark; c.beginPath(); c.moveTo(hx-h*.15,hy-h*.15); c.lineTo(hx-h*.42,hy-h*.5); c.lineTo(hx-h*.02,hy-h*.22); c.fill();
  c.fillStyle='#111'; ell(hx+h*.12,hy-h*.04,1.8,1.8); ell(hx+h*.6,hy+h*.12,1.8,1.8);
  const ax=hx-h*.02, ay=hy-h*.2;
  c.strokeStyle=p.horn==='stein'?'#8f826c':p.horn==='gams'?'#151110':'#6a5640'; c.lineCap='round';
  if(p.horn==='reh'){c.lineWidth=2.4; c.beginPath(); c.moveTo(ax,ay); c.lineTo(ax-2,ay-h*.75); c.moveTo(ax-1,ay-h*.4); c.lineTo(ax+h*.2,ay-h*.55); c.moveTo(ax-1.5,ay-h*.6); c.lineTo(ax-h*.18,ay-h*.72); c.stroke();}
  if(p.horn==='hirsch'){c.lineWidth=3.5; c.beginPath(); c.moveTo(ax,ay); c.quadraticCurveTo(ax-h*.6,ay-h*.8,ax-h*.35,ay-h*1.7);
    c.moveTo(ax-h*.12,ay-h*.2); c.lineTo(ax+h*.3,ay-h*.3); c.moveTo(ax-h*.32,ay-h*.6); c.lineTo(ax+h*.1,ay-h*.8);
    c.moveTo(ax-h*.42,ay-h*1.1); c.lineTo(ax-h*.05,ay-h*1.35); c.moveTo(ax-h*.38,ay-h*1.5); c.lineTo(ax-h*.65,ay-h*1.8); c.stroke();}
  if(p.horn==='gams'){c.lineWidth=2.4; c.beginPath(); c.moveTo(ax,ay); c.lineTo(ax+1,ay-h*.45); c.arc(ax-h*.1,ay-h*.45,h*.11,0,Math.PI,true); c.stroke();}
  if(p.horn==='stein'){c.lineWidth=5; c.beginPath(); c.moveTo(ax,ay); c.bezierCurveTo(ax-h*.1,ay-h*1.1,ax-h*.9,ay-h*1.2,ax-h*1.1,ay-h*.2); c.stroke();
    c.strokeStyle='#5f5444'; c.lineWidth=1; for(let i=1;i<6;i++){const k=i/6,bx=ax-h*1.1*k,byy=ay-h*Math.sin(k*Math.PI)*.95; c.beginPath(); c.moveTo(bx-2,byy-3); c.lineTo(bx+2,byy+3); c.stroke();}}
}
function drawBird(a){
  const p=SP[a.sp],sp=p.span,dead=a.state==='dead'||a.state==='fall',flap=dead?.15:Math.sin(a.phase*(p.bird==='adler'?2:7)),col=bodyCol(p);
  c.fillStyle=p.bird==='adler'?'#3a281d':shade(col.length===7?col:'#888888',-15);
  c.beginPath(); c.moveTo(-sp*.05,-2); c.lineTo(-sp*.18,-sp*.42*flap-4); c.lineTo(sp*.12,-2); c.fill();
  c.fillStyle=col; c.beginPath(); c.moveTo(-sp*.05,0); c.lineTo(-sp*.05,sp*.38*flap+4); c.lineTo(sp*.12,0); c.fill();
  if(p.bird==='adler'){c.beginPath(); c.moveTo(-sp*.12,-3); c.lineTo(-sp*.5,-sp*.08*flap-6); c.lineTo(-sp*.45,6); c.fill(); c.beginPath(); c.moveTo(sp*.05,-3); c.lineTo(sp*.48,-sp*.08*flap-6); c.lineTo(sp*.4,6); c.fill();}
  ell(0,0,sp*.22,sp*.1);
  if(p.bird==='birk'){c.beginPath(); c.moveTo(-sp*.18,0); c.lineTo(-sp*.38,-8); c.lineTo(-sp*.32,0); c.lineTo(-sp*.38,8); c.fill(); c.fillStyle='#f4f4f4'; ell(-sp*.2,4,4,3);}
  else {c.beginPath(); c.moveTo(-sp*.18,0); c.lineTo(-sp*.3,-4); c.lineTo(-sp*.3,4); c.fill();}
  const hx=sp*.22; c.fillStyle=p.bird==='adler'?'#c49a52':col; ell(hx,-3,sp*.08,sp*.07);
  c.fillStyle=p.bird==='stein'?'#c8332a':p.bird==='adler'?'#e3b23c':'#333'; c.beginPath(); c.moveTo(hx+sp*.06,-4); c.lineTo(hx+sp*.12,-1); c.lineTo(hx+sp*.06,1); c.fill();
  if(p.bird==='birk'){c.fillStyle='#d8322a'; ell(hx,-7,3.5,1.8);}
  if(p.bird==='stein'){c.strokeStyle='#111'; c.lineWidth=1.5; c.beginPath(); c.moveTo(hx-3,-5); c.lineTo(hx+2,3); c.lineTo(hx-4,6); c.stroke();}
  c.fillStyle='#111'; ell(hx+2,-4,1.3,1.3);
}
function drawAnimal(a){
  const p=SP[a.sp];
  if(!a.bird||a.state==='dead'){c.fillStyle='rgba(0,0,0,.2)'; ell(a.x,a.y+1,(p.w||40)*.48*a.s,4.5*a.s);}
  c.save(); c.translate(a.x,a.y); c.scale(a.dir*a.s,a.s);
  if(a.bird){
    if(a.state==='dead') c.rotate(.5);
    else if(a.state==='fall') c.rotate(a.t*9); // überschlägt sich im Fall
    drawBird(a);
  }
  else if(a.state==='dead'){
    const t=a.t, j=a.vitalHit!==false&&t<.25?Math.sin(t/.25*Math.PI):0;      // Zeichnen: Aufbäumen
    const rk=clamp((t-.18)/.75,0,1), re=1-Math.pow(1-rk,3);                  // Überschlag
    const by=p.type==='hare'?-p.h*.45:-p.leg-p.h/2, rest=p.type==='hare'?-p.h*.4:-p.h*.5;
    const lift=Math.sin(rk*Math.PI)*p.h*.7, bc=by+(rest-by)*re-lift-j*(p.leg||p.h)*.45;
    c.translate(re*p.w*.55,0); c.translate(0,bc); c.rotate(re*Math.PI*2-j*.25); c.translate(0,-by);
    if(rk<1) drawQuad({...a,state:'flee',phase:t*22});
    else { const tw=t<2.6?Math.sin(t*30)*Math.max(0,2.6-t)*1.4:0; drawQuad({...a,state:p.type==='hare'?'stand':'lying',tw}); }
    drawWound(a);
  } else {
    if(a.hitT!==undefined&&a.hitT<.35){ const j=Math.sin(a.hitT/.35*Math.PI); c.translate(0,-j*(p.leg||10)*.35); c.rotate(j*.18); } // Zusammenzucken
    if(a.wounded>0) c.rotate(Math.sin(a.phase*.5)*.05); // krank flüchtend
    drawQuad(a); drawWound(a);
  }
  c.restore();
}
function drawWound(a){
  if(!a.wound) return; const p=SP[a.sp], r=p.h*.1*(1+Math.min(1,(a.hitT||0)/3)*.6), {x,y}=a.wound;
  c.fillStyle='#5e080c'; ell(x,y,r,r*.9); c.fillStyle='#9a1218'; ell(x-r*.2,y-r*.2,r*.55,r*.5);
  const run=Math.min(1,(a.hitT||0)/1.5); c.fillStyle='#7a0c12'; c.beginPath(); c.moveTo(x-r*.35,y); c.quadraticCurveTo(x-r*.4,y+p.h*.35*run,x,y+p.h*.4*run+r*.3); c.quadraticCurveTo(x+r*.4,y+p.h*.35*run,x+r*.35,y); c.fill();
}
function drawBlood(){
  for(const a of animals){ if(a.bird||a.state!=='dead'||a.t<.9) continue; const p=SP[a.sp], g=Math.min(1,(a.t-.9)/5), rx=p.w*.42*a.s*(.25+.75*g);
    c.fillStyle='rgba(80,6,10,.82)'; ell(a.x+a.dir*p.w*.55*a.s,a.y+3,rx,rx*.3); c.fillStyle='rgba(140,16,22,.5)'; ell(a.x+a.dir*p.w*.5*a.s,a.y+2,rx*.6,rx*.16); }
  for(const b of splats){ c.fillStyle='rgba(95,12,14,'+Math.min(.75,b.t*.25)+')'; ell(b.x,b.y,b.r*1.6,b.r*.55); }
}
function drawParticles(){
  for(const d of drops){ c.fillStyle=d.col||'rgba(150,12,18,.92)'; ell(d.x,d.y,2.4*d.s+.7,(2.4*d.s+.7)*(1+Math.min(1.5,Math.abs(d.vy)/400)),Math.atan2(d.vy,d.vx)+Math.PI/2); }
  for(const f of feathers){ c.save(); c.translate(f.x,f.y); c.rotate(f.r); c.globalAlpha=Math.min(1,f.t); c.fillStyle=f.col; ell(0,0,5*f.s+1.5,1.6*f.s+.6); c.strokeStyle='rgba(0,0,0,.25)'; c.lineWidth=.6; c.beginPath(); c.moveTo(-5*f.s,0); c.lineTo(5*f.s,0); c.stroke(); c.restore(); }
  c.globalAlpha=1;
}

// ---------- target (Schießstand) ----------
function makeTarget(){const y=525,s=sc(y); return {x:1300,y,s,cy:y-62*s,r:26*s,hits:[]};}
function drawTarget(T){
  const s=T.s; c.strokeStyle='#5a4130'; c.lineWidth=5*s;
  c.beginPath(); c.moveTo(T.x-28*s,T.y); c.lineTo(T.x-24*s,T.y-40*s); c.moveTo(T.x+28*s,T.y); c.lineTo(T.x+24*s,T.y-40*s); c.stroke();
  c.fillStyle='rgba(0,0,0,.2)'; ell(T.x,T.y+2,40*s,5*s);
  c.fillStyle='#6b4d34'; c.fillRect(T.x-38*s,T.cy-38*s,76*s,76*s);
  c.fillStyle='#efe9dc'; c.fillRect(T.x-34*s,T.cy-34*s,68*s,68*s);
  for(let i=10;i>=1;i--){ const rr=T.r*i/10; c.fillStyle=i<=4?'#1b1b1b':'#efe9dc'; ell(T.x,T.cy,rr,rr); c.strokeStyle=i<=4?'#efe9dc':'#1b1b1b'; c.lineWidth=.6*s; c.beginPath(); c.arc(T.x,T.cy,rr,0,Math.PI*2); c.stroke(); }
  // roebuck silhouette hint
  c.fillStyle='rgba(120,80,40,.18)'; ell(T.x,T.cy+8*s,30*s,12*s);
  for(const h of T.hits){ c.fillStyle='#e0d6c0'; ell(T.x+h.x*s,T.cy+h.y*s,1.8*s,1.8*s); c.fillStyle='#3a1d10'; ell(T.x+h.x*s,T.cy+h.y*s,1.1*s,1.1*s); }
}

// ---------- world drawing ----------
function drawWorld(withFg){
  c.drawImage(L.sky,0,0);
  // sun
  if(weather==='klar'){ const SUN={morgen:[230,300,'255,224,170'],mittag:[700,80,'255,250,235'],abend:[1080,310,'255,170,90']}[tod];
    const sx=SUN[0]-camX*.05, sy=SUN[1]; const sg=c.createRadialGradient(sx,sy,4,sx,sy,280);
    sg.addColorStop(0,'rgba(255,248,225,.98)'); sg.addColorStop(.08,'rgba('+SUN[2]+',.65)'); sg.addColorStop(1,'rgba('+SUN[2]+',0)'); c.fillStyle=sg; c.fillRect(0,0,W,540); }
  // clouds
  const ccol=weather==='klar'?(tod==='abend'?'rgba(255,200,170,.55)':'rgba(255,246,236,.55)'):'rgba(150,158,166,.7)';
  for(const k of clouds){ const x=((k.x+t*k.sp*(.5+wind.str)*wind.dir-camX*.1)%2000+2000)%2000-300; c.fillStyle=ccol; ell(x,k.y,k.w*.5,k.w*.12); ell(x+k.w*.2,k.y-k.w*.06,k.w*.3,k.w*.12); ell(x-k.w*.22,k.y+2,k.w*.25,k.w*.09); }
  c.drawImage(L.far,-camX*.25,0);
  const fogY=380+Math.sin(t*.2)*6; const fg=c.createLinearGradient(0,fogY-70,0,fogY+60); fg.addColorStop(0,'rgba(240,232,222,0)'); fg.addColorStop(.6,'rgba(240,232,222,.35)'); fg.addColorStop(1,'rgba(240,232,222,0)'); c.fillStyle=fg; c.fillRect(0,fogY-70,W,130);
  c.drawImage(L.mid,-camX*.55,0);
  c.drawImage(L.near,-camX,0);
  c.save(); c.translate(-camX,0);
  const list=[...animals].sort((a,b)=>((a.bird&&a.state!=='dead')?0:1)-((b.bird&&b.state!=='dead')?0:1)||a.y-b.y);
  drawBlood();
  for(const a of list){ const bx=a.x; if(bx<camX-200||bx>camX+W+200) continue; drawAnimal(a); }
  drawParticles();
  if(target) drawTarget(target);
  for(const h of holes){ c.fillStyle='rgba(70,55,40,'+(Math.min(1,h.t)*.6)+')'; ell(h.x,h.y,3,1.5); c.fillStyle='rgba(200,190,170,'+(Math.min(1,h.t)*.35)+')'; ell(h.x,h.y-6*(2-h.t),6*(2.2-h.t),4*(2.2-h.t)); }
  c.restore();
  // Licht der Tageszeit
  if(tod==='morgen'){ c.fillStyle='rgba(255,190,160,.10)'; c.fillRect(0,0,W,H); }
  else if(tod==='abend'){ const lg=c.createLinearGradient(0,0,0,H); lg.addColorStop(0,'rgba(255,140,60,.14)'); lg.addColorStop(1,'rgba(40,20,70,.28)'); c.fillStyle=lg; c.fillRect(0,0,W,H); }
  if(weather==='regen'){ c.fillStyle='rgba(40,55,70,.18)'; c.fillRect(0,0,W,H); }
  // morning fog low
  const lf=c.createLinearGradient(0,450,0,560); lf.addColorStop(0,'rgba(235,230,220,.18)'); lf.addColorStop(1,'rgba(235,230,220,0)'); c.fillStyle=lf; c.fillRect(0,450,W,110);
  if(withFg) drawGrass();
}
let wxp=[];
function updateWeather(dt){
  const want=weather==='regen'?260:weather==='schnee'?220:0;
  while(wxp.length<want) wxp.push({x:Math.random()*W,y:Math.random()*H,v:.6+Math.random()*.8,p:Math.random()*6});
  if(wxp.length>want) wxp.length=want;
  for(const q of wxp){ if(weather==='regen'){ q.y+=900*q.v*dt; q.x+=wind.dir*wind.str*260*dt; } else { q.y+=60*q.v*dt; q.x+=(wind.dir*wind.str*70+Math.sin(t*1.3+q.p)*25)*dt; }
    if(q.y>H){q.y=-10; q.x=Math.random()*W;} if(q.x<-20) q.x+=W+40; if(q.x>W+20) q.x-=W+40; }
}
function drawWeather(scoped){
  if(weather==='nebel'){ const a=scoped?.22:.38; const g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(222,226,228,'+(a*.8)+')'); g.addColorStop(.55,'rgba(225,228,230,'+(a*1.4)+')'); g.addColorStop(1,'rgba(225,228,230,'+(a*.6)+')'); c.fillStyle=g; c.fillRect(0,0,W,H);
    for(let i=0;i<4;i++){const x=((t*14*wind.dir*(1+i*.3)+i*420)%(W+600)+W+600)%(W+600)-300; c.fillStyle='rgba(235,238,240,'+(a*.5)+')'; ell(x,420+i*40,360,46);} }
  if(weather==='regen'){ c.strokeStyle='rgba(200,215,230,.45)'; c.lineWidth=1.3; c.beginPath(); const sl=wind.dir*wind.str*.25; for(const q of wxp){ c.moveTo(q.x,q.y); c.lineTo(q.x-sl*30,q.y-26*q.v); } c.stroke(); }
  if(weather==='schnee'){ c.fillStyle='rgba(255,255,255,.9)'; for(const q of wxp){ c.beginPath(); c.arc(q.x,q.y,1.2+q.v*1.6,0,Math.PI*2); c.fill(); } }
}
function drawGrass(){
  const cols=winter()?['#b9ad8f','#9c9075','#d8d2c4']:season()==='autumn'?['#8a7a32','#6d6026','#a8944a']:['#4f7228','#3e5d1f','#6a8f34'];
  const g2=c.createLinearGradient(0,H-110,0,H); g2.addColorStop(0,'rgba(0,0,0,0)'); g2.addColorStop(1,'rgba(10,15,5,.45)'); c.fillStyle=g2; c.fillRect(0,H-110,W,110);
  c.lineCap='round';
  for(let ci=0;ci<3;ci++){ c.strokeStyle=cols[ci]; c.lineWidth=3; c.beginPath();
    for(const b of blades){ if(b.c!==ci) continue; const x=b.x-camX*1.25; if(x<-30||x>W+30) continue; const sw=Math.sin(t*1.3+b.p+b.x*.01)*b.h*.18; c.moveTo(x,b.y); c.quadraticCurveTo(x+sw*.3,b.y-b.h*.5,x+sw,b.y-b.h); }
    c.stroke(); }
}

// ---------- rifle viewmodel ----------
function boltPose(){ if(bolt<0) return {back:0,lift:0}; const b=bolt;
  const lift=b<.2?b/.2:b<.8?1:1-(b-.8)/.2;
  const back=b<.2?0:b<.45?(b-.2)/.25*46:b<.55?46:b<.8?46*(1-(b-.55)/.25):0; return {back,lift}; }
function magOffset(){ if(reloadT<0) return 0; const r=reloadT;
  if(r<.15) return 0; if(r<.4) return (r-.15)/.25*520; if(r<.55) return 999; if(r<.85) return (1-(r-.55)/.3)*320; return 0; }
function rifleXform(){
  const a=clamp(ads/.5,0,1), e=a*a*(3-2*a), bob=Math.sin(t*1.6)*4*(1-e)+Math.sin(t*.9)*2;
  let x=lerp(W*.77,W*.6,e), y=lerp(H*.84,H*.99,e)+bob, rot=lerp(.3,.07,e), s=lerp(1.08,1.28,e);
  if(reloadT>=0){const k=Math.sin(Math.min(1,reloadT)*Math.PI); rot-=.34*k; y+=70*k; x-=40*k;}
  if(bolt>=0){const k=Math.sin(bolt*Math.PI); rot-=.08*k; x+=10*k;}
  x+=kick*44; y+=kick*14; rot+=kick*.16;
  return {x,y,rot,s};
}
function toScreen(lx,ly){const f=rifleXform(); const cs=Math.cos(f.rot), sn=Math.sin(f.rot); return {x:f.x+(lx*cs-ly*sn)*f.s, y:f.y+(lx*sn+ly*cs)*f.s};}
function drawRail(){
  const y=H-150; const wg=c.createLinearGradient(0,y,0,y+46); wg.addColorStop(0,'#7a5634'); wg.addColorStop(1,'#4a3020'); c.fillStyle=wg; c.fillRect(0,y,W,46);
  c.fillStyle='rgba(255,220,170,.12)'; c.fillRect(0,y,W,4); c.strokeStyle='rgba(30,18,10,.35)'; c.lineWidth=1.5; for(let i=0;i<6;i++){c.beginPath(); c.moveTo(0,y+10+i*6); c.bezierCurveTo(W*.3,y+8+i*6,W*.6,y+13+i*6,W,y+10+i*6); c.stroke();}
  c.fillStyle='#3e2818'; c.fillRect(40,y-10,34,H-y+10); c.fillRect(W-74,y-10,34,H-y+10); c.fillStyle='#5a3c26'; c.fillRect(0,y+46,W,H-y-46);
}
function drawRifle(){
  const f=rifleXform(), lk=look(hunter||draft), jacket=lk.jacket, skin=lk.skin;
  c.save(); c.translate(f.x,f.y); c.rotate(f.rot); c.scale(f.s,f.s); c.lineCap='round'; c.lineJoin='round';
  // Ärmel mit Schattierung, Saum und Bündchen
  const sleeve=(x0,y0,cx,cy,x1,y1,wd,col)=>{
    c.strokeStyle=shade(col,-38); c.lineWidth=wd+8; c.beginPath(); c.moveTo(x0,y0); c.quadraticCurveTo(cx,cy,x1,y1); c.stroke();
    c.strokeStyle=col; c.lineWidth=wd; c.stroke();
    c.strokeStyle=shade(col,22); c.lineWidth=wd*.28; c.beginPath(); c.moveTo(x0-wd*.18,y0-wd*.12); c.quadraticCurveTo(cx-wd*.2,cy-wd*.2,x1-wd*.12,y1-wd*.22); c.stroke();
    const an=Math.atan2(y1-cy,x1-cx); c.save(); c.translate(x1,y1); c.rotate(an); c.fillStyle=shade(col,-25); c.fillRect(-14,-wd*.52,16,wd*1.04); c.fillStyle=shade(col,-45); c.fillRect(-14,-wd*.52,3,wd*1.04); c.restore(); };
  // linker Arm (stützt den Vorderschaft)
  sleeve(-90,330,-200,180,-262,52,50,shade(jacket,-10));
  const wood=c.createLinearGradient(0,-12,0,30); wood.addColorStop(0,'#b07440'); wood.addColorStop(.5,'#874f28'); wood.addColorStop(1,'#4f2c15');
  const steel=c.createLinearGradient(0,-12,0,8); steel.addColorStop(0,'#6a7075'); steel.addColorStop(.45,'#2c3134'); steel.addColorStop(1,'#141618');
  // barrel
  c.fillStyle=steel; c.beginPath(); c.moveTo(-545,-10); c.lineTo(-360,-12); c.lineTo(-360,2); c.lineTo(-545,0); c.fill();
  c.fillStyle='#1a1c1e'; c.fillRect(-562,-13,24,16);
  // fore-end
  c.fillStyle=wood; c.beginPath(); c.moveTo(-370,-4); c.lineTo(-60,-10); c.lineTo(-60,24); c.lineTo(-345,16); c.quadraticCurveTo(-382,10,-370,-4); c.fill();
  // receiver
  c.fillStyle=steel; c.fillRect(-64,-16,136,28);
  // magazine
  const mo=magOffset(); if(mo<900){ c.fillStyle='#17181a'; c.fillRect(-48,12+mo,42,28); c.fillStyle='#2a2c2e'; c.fillRect(-48,12+mo,42,4); }
  // stock
  c.fillStyle=wood; c.beginPath(); c.moveTo(70,-14); c.lineTo(145,-9); c.lineTo(335,-5); c.lineTo(356,8); c.lineTo(358,80); c.lineTo(322,82); c.lineTo(172,38); c.quadraticCurveTo(142,72,112,64); c.lineTo(94,18); c.lineTo(70,12); c.closePath(); c.fill();
  c.fillStyle='rgba(255,220,170,.12)'; c.beginPath(); c.moveTo(150,-8); c.lineTo(330,-4); c.lineTo(330,4); c.lineTo(150,0); c.fill();
  c.fillStyle='#161616'; c.fillRect(354,4,11,78);
  c.strokeStyle='rgba(30,15,5,.45)'; c.lineWidth=1; for(let i=0;i<8;i++){c.beginPath(); c.moveTo(116+i*6,28); c.lineTo(132+i*6,58); c.stroke();}
  c.strokeStyle='#222'; c.lineWidth=4; c.beginPath(); c.arc(82,24,15,0,Math.PI); c.stroke(); c.lineWidth=3; c.beginPath(); c.moveTo(80,12); c.lineTo(76,28); c.stroke();
  // mounts + scope
  c.fillStyle='#1c1e20'; c.fillRect(-152,-32,18,20); c.fillRect(-12,-32,18,20);
  const sg=c.createLinearGradient(0,-56,0,-28); sg.addColorStop(0,'#61666b'); sg.addColorStop(.35,'#2b2f33'); sg.addColorStop(1,'#0e0f10');
  c.fillStyle=sg; c.fillRect(-232,-50,276,19);
  c.beginPath(); c.moveTo(-232,-50); c.lineTo(-266,-61); c.lineTo(-306,-61); c.lineTo(-306,-20); c.lineTo(-266,-20); c.lineTo(-232,-31); c.fill();
  c.beginPath(); c.moveTo(44,-50); c.lineTo(64,-56); c.lineTo(104,-56); c.lineTo(104,-25); c.lineTo(64,-25); c.lineTo(44,-31); c.fill();
  c.fillRect(-92,-64,24,16); c.fillRect(-86,-36,12,12);
  c.fillStyle='rgba(120,175,210,.55)'; ell(-307,-40.5,3,18);
  // bolt
  const bp=boltPose(); c.fillStyle='#9aa0a5'; c.fillRect(-8+bp.back,-20,74,8);
  const ang=lerp(1.15,-.35,bp.lift), hx=50+bp.back, hy=-14, kx=hx+Math.cos(ang)*32, ky=hy+Math.sin(ang)*32;
  c.strokeStyle='#a4aaae'; c.lineWidth=5; c.beginPath(); c.moveTo(hx,hy); c.lineTo(kx,ky); c.stroke(); c.fillStyle='#1e2022'; ell(kx,ky,8.5,8.5);
  // muzzle flash
  if(flash>.15){ const f=flash, mx=-562, my=-5;
    const gl=c.createRadialGradient(mx,my,0,mx,my,220*f); gl.addColorStop(0,'rgba(255,220,150,'+(.55*f)+')'); gl.addColorStop(1,'rgba(255,180,90,0)'); c.fillStyle=gl; c.fillRect(mx-240,my-240,480,480);
    c.fillStyle='rgba(255,170,60,'+f+')'; c.beginPath(); for(let i=0;i<14;i++){const an=Math.PI+(i-7)*.13, rr=i%2?26:(60+Math.random()*70)*f; c.lineTo(mx+Math.cos(an)*rr,my+Math.sin(an)*rr*.55);} c.fill();
    c.fillStyle='rgba(255,245,215,'+f+')'; c.beginPath(); c.ellipse(mx-24*f,my,44*f,12*f,0,0,Math.PI*2); c.fill();
    c.fillStyle='rgba(255,200,110,'+(.8*f)+')'; c.beginPath(); c.moveTo(mx,my); c.lineTo(mx-10,my-40*f); c.lineTo(mx-22,my); c.lineTo(mx-10,my+40*f); c.fill(); }
  // linke Hand: Handballen unter dem Schaft, Finger greifen über die Seite
  { const hx=-262, sk=skin, sd=shade(skin,-38);
    c.fillStyle=sd; ell(hx+4,30,34,17,-.08); c.fillStyle=sk; ell(hx+2,27,31,14,-.08);
    for(let i=0;i<4;i++){ const fx=hx-24+i*14, len=26-Math.abs(i-1.5)*3;
      c.fillStyle=sd; c.beginPath(); c.roundRect?c.roundRect(fx-6.5,20-len,13,len+4,6):c.rect(fx-6.5,20-len,13,len+4); c.fill();
      c.fillStyle=sk; c.beginPath(); c.roundRect?c.roundRect(fx-5.5,21-len,11,len+2,5):c.rect(fx-5.5,21-len,11,len+2); c.fill();
      c.fillStyle='rgba(255,230,210,.35)'; c.fillRect(fx-3,22-len,3,len-6);
      c.fillStyle=shade(skin,25); ell(fx,24-len,3.2,2.2); }
    c.fillStyle=sk; c.save(); c.translate(hx+26,14); c.rotate(-.5); c.beginPath(); c.roundRect?c.roundRect(-8,-24,16,30,8):c.rect(-8,-24,16,30); c.fill(); c.restore(); }
  // right arm + hand
  const onBolt=bolt>=0||(reloadT>=0&&reloadT>.1&&reloadT<.9);
  let rhx=onBolt?kx:146, rhy=onBolt?ky+6:54;
  if(reloadT>=0&&!(bolt>=0)){ rhx=-27; rhy=26+Math.min(mo,320); }
  sleeve(430,330,310,200,rhx+40,rhy+40,54,jacket);
  // rechte Hand: am Pistolengriff, Zeigefinger am Abzug – oder am Kammerstängel
  { const sk=skin, sd=shade(skin,-38);
    if(onBolt||reloadT>=0){ c.fillStyle=sd; ell(rhx+10,rhy+10,25,20); c.fillStyle=sk; ell(rhx+8,rhy+7,22,17);
      for(let i=0;i<3;i++){c.fillStyle=sd; ell(rhx-10+i*10,rhy-8,6,9); c.fillStyle=sk; ell(rhx-10+i*10,rhy-9,5,8);} }
    else {
      c.fillStyle=sd; ell(140,50,30,24,.5); c.fillStyle=sk; ell(138,46,27,21,.5);           // Handballen am Griff
      c.fillStyle=sk; c.save(); c.translate(132,-6); c.rotate(.15); c.beginPath(); c.roundRect?c.roundRect(-22,-8,44,15,7):c.rect(-22,-8,44,15); c.fill(); c.restore(); // Daumen über dem Schaft
      for(let i=0;i<3;i++){ const fy=40+i*12; c.fillStyle=sd; c.beginPath(); c.roundRect?c.roundRect(96,fy-6,28,13,6):c.rect(96,fy-6,28,13); c.fill(); c.fillStyle=sk; c.beginPath(); c.roundRect?c.roundRect(98,fy-5,25,10,5):c.rect(98,fy-5,25,10); c.fill(); c.fillStyle=shade(skin,25); ell(100,fy,2.6,2.6); }
      c.strokeStyle=sd; c.lineWidth=11; c.beginPath(); c.moveTo(112,28); c.quadraticCurveTo(94,22,83,22); c.stroke(); // Zeigefinger zum Abzug
      c.strokeStyle=sk; c.lineWidth=8.5; c.stroke(); }
  }
  c.restore();
}

// ---------- sway & breath ----------
function swayOff(){
  const A=swayA*1.5*(mode==='hochsitz'?.42:crouch?(hasStick()?.55:.72):1)*rifle().sway, hb=Math.pow(Math.max(0,Math.sin(t*7.2)),10)*1.4*Math.max(.3,swayA);
  return {x:A*(Math.sin(t*.8)*3+Math.sin(t*1.9+1.3)*1.5+Math.sin(t*3.3)*.5),
          y:A*(Math.cos(t*.7)*2.2+Math.sin(t*2.3+.4)*1.2)+hb-kick*24};
}

// ---------- shooting ----------
function say(text,col='#ede8da',dur=2.4){msg={text,col,t:dur};}
function canShoot(){return (scene==='hunt'||scene==='tutorial')&&!paused&&!kc;}
function fire(){
  ensureAudio(); if(!canShoot()) return;
  if(bolt>=0||reloadT>=0||boltDelay>0) return;
  if(!chamber){ sfx.click(); say(mag>0?'Erst repetieren …':'Klick! Kammer leer. R zum Nachladen','#e5aa45'); return; }
  let wx,wy;
  if(ads>.6){const s=swayOff(); wx=aim.x+s.x+camX; wy=aim.y+s.y;}
  else {wx=aim.x+camX+(Math.random()-.5)*32; wy=aim.y+(Math.random()-.5)*32;}
  chamber=0; spent=true; kick=1; flash=1; sfx.shot(); boltDelay=.32; try{navigator.vibrate&&navigator.vibrate(40);}catch(_){}
  {const m=ads>.6?{x:aim.x,y:H+40}:toScreen(-560,-5);
   for(let i=0;i<7;i++) smoke.push({x:m.x+(Math.random()-.5)*20,y:m.y+(Math.random()-.5)*10,vx:(ads>.6?(Math.random()-.5)*60:-90-Math.random()*120),vy:-20-Math.random()*50,t:1.1+Math.random()*.8,sz:.5+Math.random()*.8});
   tracer={x0:m.x,y0:m.y,x1:wx-camX,y1:wy,t:.14}; ring=1;}
  if(scene==='tutorial'){ shotAtTarget(wx,wy); return; }
  let a=animalAt(wx,wy);
  if(a&&!a.bird&&hitInfo(a,wx,wy).organ==='antler'){ say('Ins Geweih geschossen – kein Treffer, das Wild flüchtet!','#e5aa45',2.6);
    for(const o of animals){ if(o.state==='dead'||o.state==='fall') continue; if(Math.abs(o.x-wx)<650){ o.state='flee'; o.dir=o.x<wx?-1:1; o.speed=SP[o.sp].speed*(o.bird?1.8:3.2); if(o.bird) o.vy=-70; } } return; }
  if(a&&killcamOn&&scene==='hunt'){ startKillcam(a,wx,wy); return; } // Kugel-Kamera bei jedem Treffer (auch ohne Zielfernrohr)
  applyHit(a,wx,wy);
}
function hitFx(a,wx,wy,vital){
  a.hitT=0; a.vitalHit=vital;
  if(a.bird){ const p=SP[a.sp]; for(let i=0;i<12;i++){const an=Math.random()*Math.PI*2, v=40+Math.random()*120; drops.push({x:wx,y:wy,vx:Math.cos(an)*v,vy:Math.sin(an)*v,gy:a.groundY||LT+60+Math.random()*160,s:a.s});}
    for(let i=0;i<26;i++){const an=Math.random()*Math.PI*2, v=60+Math.random()*160; feathers.push({x:wx,y:wy,vx:Math.cos(an)*v,vy:Math.sin(an)*v-40,r:Math.random()*6,vr:(Math.random()-.5)*10,t:2.4+Math.random(),col:Math.random()<.5?bodyCol(p):'#e9e4da',s:a.s});} return; }
  a.wound={x:(wx-a.x)/(a.dir*a.s),y:(wy-a.y)/a.s};
  const n=vital?60:38; for(let i=0;i<n;i++){const an=-Math.PI/2+(Math.random()-.5)*2.6, v=60+Math.random()*260; drops.push({x:wx,y:wy,vx:Math.cos(an)*v,vy:Math.sin(an)*v,gy:a.y-4+Math.random()*12,s:a.s*(.6+Math.random()*1.4)});}
  for(let i=0;i<14;i++) drops.push({x:wx,y:wy,vx:(Math.random()-.5)*60,vy:-20-Math.random()*40,gy:a.y+Math.random()*4,s:a.s*1.8});
  splats.push({x:wx,y:a.y+2,r:7*a.s,t:30});
}
function applyHit(a,wx,wy){
  if(a){
    const st=status(a.sp), p=SP[a.sp], vital=isVital(a,wx,wy);
    let pts=st==='open'?(vital?p.pts:Math.round(p.pts/2)):st==='closed'?-25:-50;
    score+=pts; log.push({sp:a.sp,st,pts,vital,a,organ:hitInfo(a,wx,wy).organ}); sfx.hit(); hitFx(a,wx,wy,vital);
    if(vital){ a.state=a.bird?'fall':'dead'; a.t=0; if(a.bird){a.vy=0; a.groundY=LT+20+Math.random()*180;} }
    else { a.state='flee'; a.wounded=rifle().woundT[0]+Math.random()*(rifle().woundT[1]-rifle().woundT[0]); a.dir=a.x<camX+W/2?-1:1; a.speed=p.speed*2.3; a.spurt=.12; }
    if(st==='open') say((vital?'Waidmannsheil! Blattschuss auf '+p.name:'Krank getroffen! '+p.name+' flüchtet schweißend')+'  +'+pts, vital?'#a4e38c':'#e5c06a');
    else if(st==='closed') say('Michael: „Der '+p.name+' hat Schonzeit!“  '+pts,'#f0b84a',3);
    else say('Michael: „Um Himmels willen, '+p.name+' ist geschützt!“  '+pts,'#ff7a64',3);
  } else { holes.push({x:wx,y:wy,t:2});
    for(let i=0;i<14;i++){const an=-Math.PI/2+(Math.random()-.5)*1.8, v=60+Math.random()*170; drops.push({x:wx,y:wy,vx:Math.cos(an)*v,vy:Math.sin(an)*v,gy:wy+2+Math.random()*4,s:.7+Math.random()*.6,col:'rgba(110,88,60,.9)',dirt:true});} }
  for(const o of animals){ if(o===a||o.state==='dead'||o.state==='fall') continue;
    if(Math.abs(o.x-wx)<650){ o.state='flee'; o.dir=o.x<wx?-1:1; o.speed=SP[o.sp].speed*(o.bird?1.8:3.2); if(o.bird) o.vy=-70; } }
}

// ---------- Kugel-Kamera (Zeitlupe + Röntgenblick) ----------
let kc=null, killcamOn=true;
try{ if(localStorage.getItem('pirsch_killcam')==='0') killcamOn=false; }catch(e){}
const KC_FLY=1.25, KC_XRAY=2.7, KC_FADE=.35, KC_END=KC_FLY+KC_XRAY+KC_FADE, KC_HIT=1.05;
function kcAnatomy(p0,pose='stand'){
  const p=p0.type==='hare'?{...p0,w:p0.w*.9,leg:p0.h*.05}:p0;
  const {w,h,leg}=p, by=-leg-h/2, X=f=>f*w, Y=f=>by+f*h, rum=p.type==='deer';
  const gr=pose==='graze'&&p.type!=='hare'; // Kopf unten beim Äsen – genau wie drawQuad
  const hx=gr&&p.type==='deer'?w*.62:w*.5;
  const hy=p.type==='hare'?by-h*.35:p.type==='deer'?(gr?by+h*.75:by-h*.95):p.type==='fox'?(gr?by+h*.5:by-h*.55):p.type==='boar'?(gr?by+h*.35:by+h*.05):(gr?by+h*.35:by-h*.1);
  const snout={deer:.62,fox:1.0,boar:.85,bear:.6,hare:.38}[p.type]||.6;
  const hhs=h*(p.type==='hare'?.6:1);
  const pth=pts=>{const pa=new Path2D(); pa.moveTo(X(pts[0][0]),Y(pts[0][1])); for(let i=1;i<pts.length;i++){const q=pts[i]; pa.quadraticCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3]));} pa.closePath(); return pa;};
  // Wirbelsäule: Parabel durch Kreuz, Rückenmitte, Widerrist
  const sx=[-.42,0,.38], sy=[-.30,-.40,-.36];
  const spineY=x=>{const f=x/w; let r=0; for(let i=0;i<3;i++){let l=1; for(let j=0;j<3;j++) if(j!==i) l*=(f-sx[j])/(sx[i]-sx[j]); r+=sy[i]*l;} return Y(r);};
  const O={};
  O.lungs=pth([[.37,-.30],[.22,-.40,.05,-.34],[.00,-.15,.06,.10],[.10,.20,.17,.19],[.22,.12,.25,.05],[.33,.00,.38,.08],[.44,-.05,.43,-.18],[.42,-.27,.37,-.30]]);
  O.heart=pth([[.235,.10],[.20,.30,.265,.40],[.33,.33,.355,.12],[.30,.00,.235,.10]]);
  O.liver=pth([[.03,-.25],[.13,.0,.09,.40],[-.02,.44,-.10,.30],[-.13,.10,-.06,-.05],[-.02,-.22,.03,-.25]]);
  O.stomach=rum?pth([[-.04,-.30],[-.20,-.44,-.36,-.30],[-.46,-.05,-.38,.22],[-.28,.44,-.12,.40],[-.06,.30,-.08,.12],[-.02,-.10,-.04,-.30]])
               :pth([[-.04,-.22],[-.14,-.32,-.22,-.18],[-.26,.02,-.17,.10],[-.09,.12,-.07,.0],[-.02,-.08,-.04,-.22]]);
  O.guts=rum?pth([[-.30,.0],[-.40,-.12,-.48,.05],[-.50,.30,-.38,.40],[-.26,.44,-.24,.25],[-.22,.08,-.30,.0]])
            :pth([[-.10,.10],[-.25,.0,-.42,.0],[-.50,.20,-.40,.40],[-.25,.47,-.10,.40],[-.02,.30,-.10,.10]]);
  const E=(x,y,rx,ry,r=0)=>{const pa=new Path2D(); pa.ellipse(x,y,rx,ry,r,0,Math.PI*2); return pa;};
  const hh=h*(p.type==='hare'?.6:1);
  O.kidney=E(X(-.2),Y(-.27),w*.045,h*.075,.35); O.kidney2=E(X(-.13),Y(-.29),w*.04,h*.065,.35);
  O.spleen=rum?E(X(-.07),Y(-.22),w*.045,h*.15,.5):E(X(-.21),Y(-.04),w*.08,h*.05,-.7);
  O.pancreas=E(X(-.09),Y(.05),w*.06,h*.04,.2);
  O.bladder=E(X(-.41),Y(.2),w*.05,h*.08);
  if(!rum) O.gall=E(X(.07),Y(.27),h*.055,h*.045,.3);
  if(rum){ O.reticulum=E(X(-.03),Y(.25),h*.13,h*.12); O.omasum=E(X(.0),Y(.02),h*.11,h*.11); O.abomasum=E(X(-.13),Y(.37),w*.11,h*.07,-.1); }
  O.colon=new Path2D(); if(rum){O.colon.moveTo(X(-.1),Y(-.08)); O.colon.quadraticCurveTo(X(-.28),Y(-.3),X(-.48),Y(-.2));}
    else {O.colon.moveTo(X(-.05),Y(.18)); O.colon.quadraticCurveTo(X(-.02),Y(-.16),X(-.25),Y(-.18)); O.colon.quadraticCurveTo(X(-.4),Y(-.2),X(-.48),Y(-.18));}
  // Darmschlingen
  let rnd=7; const R=()=>{rnd=(rnd*16807)%2147483647; return rnd/2147483647;};
  const coil=[]; {const [x0,x1,y0,y1]=rum?[-.43,-.30,.08,.34]:[-.44,-.10,.10,.40]; const rows=rum?5:6;
    for(let r=0;r<rows;r++){const yy=y0+(y1-y0)*r/(rows-1), n=40; for(let i=0;i<=n;i++){const u=r%2?1-i/n:i/n; coil.push([X(x0+(x1-x0)*u)+Math.cos(i*.9+r)*h*.012,Y(yy)+Math.sin(i*.9+r)*h*.03]);}}}
  // Bronchialbaum
  const bron=[]; const branch=(x,y,a,l,d)=>{const x2=x+Math.cos(a)*l, y2=y+Math.sin(a)*l; bron.push([x,y,x2,y2,d]); if(d<4){branch(x2,y2,a-.45-R()*.3,l*.68,d+1); branch(x2,y2,a+.4+R()*.3,l*.68,d+1);}};
  branch(X(.33),Y(-.14),Math.PI*.92,w*.1,0); branch(X(.33),Y(-.14),Math.PI*.62,h*.22,1);
  const papillae=Array.from({length:40},()=>[X(-.42+R()*.36),Y(-.30+R()*.66)]);
  // Gelenkpunkte (nahe Seite); ferne Seite = um dx versetzt
  const front={top1:[X(.27),Y(-.46)],top2:[X(.35),Y(-.44)],sh:[X(.37),Y(.04)],el:[X(.29),Y(.36)],ca:[X(.31),-leg*.42],fe:[X(.31),-leg*.08],to:[X(.335),0]};
  const hind={hip:[X(-.36),Y(-.06)],st:[X(-.29),Y(.36)],ho:[X(-.365),-leg*.45],fe:[X(-.355),-leg*.08],to:[X(-.33),0]};
  const ribs=[]; for(let i=0;i<13;i++){const xi=X(.34-i*.031), ys=spineY(xi)+h*.05, xe=xi-w*.05;
    const ye=i<8?Y(.40+(-.08)*( (xe/w-.10)/.32 )*-1*0+.04 - Math.max(0,(xe/w-.10))*.25):Y(.30-(i-8)*.055); ribs.push({xs:xi,ys,xe,ye,cx:xi+w*.035,cy:(ys+ye)/2,trueRib:i<8});}
  O.brain=new Path2D(); O.brain.ellipse(hx-hhs*.03,hy-hhs*.05,hhs*.17,hhs*.12,.1,0,Math.PI*2);
  O.skull=new Path2D(); O.skull.ellipse(hx+hhs*(snout*.4-.05),hy+hhs*.02,hhs*(.24+snout*.5),hhs*.24,.2,0,Math.PI*2);
  const L2=(k,n,x,y)=>[k,n,x,y];
  const labels=[L2('lungs','Lunge',X(.22),Y(-.18)),L2('heart','Herz',X(.29),Y(.24)),L2('liver','Leber',X(.02),Y(.12)),L2('stomach',rum?'Pansen':'Magen',X(rum?-.24:-.14),Y(rum?-.08:-.1)),
    L2('guts','Dünndarm',X(rum?-.40:-.32),Y(rum?.24:.28)),L2('colon','Dickdarm',X(-.36),Y(-.22)),L2('kidney','Niere',X(-.2),Y(-.27)),L2('spleen','Milz',X(rum?-.07:-.21),Y(rum?-.22:-.04)),
    L2('pancreas','Bauchspeicheldrüse',X(-.09),Y(.05)),L2('bladder','Blase',X(-.41),Y(.2)),L2('brain','Gehirn',hx-hhs*.03,hy-hhs*.05),L2('neck','Luftröhre',(hx+X(.33))/2,(hy+hhs*.22+Y(-.14))/2)];
  if(!rum) labels.push(L2('gall','Gallenblase',X(.07),Y(.27)));
  if(rum) labels.push(L2('reticulum','Netzmagen',X(-.03),Y(.25)),L2('omasum','Blättermagen',X(.0),Y(.02)),L2('abomasum','Labmagen',X(-.13),Y(.37)));
  return {w,h,leg,by,X,Y,rum,O,coil,bron,papillae,spineY,front,hind,ribs,head:[hx,hy],snout,hs:p.type==='hare'?.6:1,
    horn:!!p.horn, labels};
}
// Treffpunkt einordnen
const kcHitCtx=document.createElement('canvas').getContext('2d');
function kcClassify(A,lx,ly){
  const inn=pa=>pa&&kcHitCtx.isPointInPath(pa,lx,ly), {w,h,O,by}=A;
  if(inn(O.skull)) return inn(O.brain)?'brain':'skull';
  if(A.horn&&ly<A.head[1]-h*.18&&lx>w*.2) return 'antler';
  if(ly>by+h*.5) return 'lauf';
  if(lx>w*.42&&!inn(O.lungs)) return 'neck';
  if(ly<A.spineY(lx)+h*.06) return 'spine';
  for(const k of ['heart','lungs','gall','liver','spleen','kidney','kidney2','pancreas','bladder','omasum','reticulum','abomasum','stomach']) if(inn(O[k])) return k==='kidney2'?'kidney':k;
  kcHitCtx.lineWidth=h*.08; if(kcHitCtx.isPointInStroke(O.colon,lx,ly)) return 'colon';
  if(inn(O.guts)) return 'guts';
  if(lx<-w*.3) return 'keule';
  return 'muscle';
}
function kcBoneFor(A,organ,lx,ly){
  const {w,h,ribs,hind}=A;
  if(organ==='brain'||organ==='skull') return {x:lx,y:ly,name:organ==='brain'?'Schädeldecke zertrümmert':'Kiefer zertrümmert'};
  if(organ==='lauf') return {x:lx,y:ly,name:'Laufknochen zerschmettert'};
  if(['heart','lungs','liver','gall','spleen'].includes(organ)){
    let best=null,bd=1e9; for(const r of ribs){ if(ly<r.ys||ly>r.ye) continue; const u=(ly-r.ys)/(r.ye-r.ys); const x=(1-u)*(1-u)*r.xs+2*u*(1-u)*r.cx+u*u*r.xe; const d=Math.abs(x-lx); if(d<bd){bd=d; best={x,y:ly};} }
    if(best&&bd<w*.06) return {...best,name:'Rippe zersplittert'}; return null; }
  if(organ==='keule'){ const [ax,ay]=hind.hip,[bx,by2]=hind.st; const dx=bx-ax,dy=by2-ay; const u=clamp(((lx-ax)*dx+(ly-ay)*dy)/(dx*dx+dy*dy),.1,.9); return {x:ax+dx*u,y:ay+dy*u,name:'Oberschenkelknochen gebrochen'}; }
  if(organ==='neck') return {x:lx,y:ly,name:'Halswirbel zertrümmert'};
  if(organ==='spine') return {x:lx,y:A.spineY(lx),name:'Wirbelsäule getroffen'};
  return null;
}
const KC_TXT={
  heart:['HERZSCHUSS','Herzkammer durchschlagen – Wild verendet sofort'],
  brain:['KOPFSCHUSS','Gehirn getroffen – sofort verendet'],
  skull:['KIEFERSCHUSS','Äser zerschossen – Wild flüchtet schwer krank'],
  gall:['LEBERSCHUSS','Leber und Gallenblase getroffen – Nachsuche nötig'],
  spleen:['MILZSCHUSS','Milz zerrissen – starke innere Blutung, Nachsuche'],
  pancreas:['WEIDWUNDSCHUSS','Bauchspeicheldrüse getroffen – lange Nachsuche'],
  reticulum:['WEIDWUNDSCHUSS','Netzmagen durchschlagen – lange Nachsuche'],
  omasum:['WEIDWUNDSCHUSS','Blättermagen durchschlagen – lange Nachsuche'],
  abomasum:['WEIDWUNDSCHUSS','Labmagen durchschlagen – lange Nachsuche'],
  colon:['WEIDWUNDSCHUSS','Dickdarm getroffen – lange Nachsuche'],
  bladder:['WEIDWUNDSCHUSS','Blase getroffen – lange Nachsuche'],
  lauf:['LAUFSCHUSS','Lauf zerschmettert – Wild flüchtet auf drei Läufen'],
  lungs:['LUNGENSCHUSS','Lunge durchschossen – kurze Todesflucht, Wild verendet'],
  lungs_edge:['LUNGENSCHUSS','Lunge nur am Rand getroffen – Wild flüchtet'],
  liver:['LEBERSCHUSS','Leber durchschlagen – Nachsuche nötig'],
  kidney:['NIERENSCHUSS','Niere getroffen – Wild flüchtet'],
  stomach:['WEIDWUNDSCHUSS','Pansen durchschlagen – lange Nachsuche'],
  guts:['WEIDWUNDSCHUSS','Dünndarm durchschossen – lange Nachsuche'],
  keule:['KEULENSCHUSS','Keule getroffen – Wild flüchtet'],
  neck:['TRÄGERSCHUSS','Halswirbel und Rückenmark getroffen – sofort verendet'],
  spine:['KRELLSCHUSS','Wirbelsäule getroffen – Wild bricht kurz zusammen'],
  muscle:['WILDBRETSCHUSS','Nur Muskel getroffen – Wild flüchtet'],
};
// ---- Zeichnen der Organe ----
function kcOrgans(k,xt,lw){
  const A=k.A,{O,X,Y,w,h}=A, hitNow=xt>KC_HIT, since=xt-KC_HIT;
  const hl=k.organ==='lungs_edge'?'lungs':k.organ;
  const fillO=(pa,cx,cy,r,ci,co,a=1)=>{const g=c.createRadialGradient(cx,cy,r*.1,cx,cy,r); g.addColorStop(0,ci); g.addColorStop(1,co); c.globalAlpha=a; c.fillStyle=g; c.fill(pa); c.globalAlpha=1;};
  const edge=(pa,col,wd=1.4)=>{c.strokeStyle=col; c.lineWidth=lw(wd); c.stroke(pa);};
  // Darm
  c.lineCap='round'; c.lineJoin='round';
  fillO(O.guts,X(A.rum?-.38:-.28),Y(.25),w*.2,'rgba(200,160,120,.35)','rgba(120,90,60,.25)');
  c.strokeStyle='rgba(130,70,70,.9)'; c.lineWidth=lw(9); c.beginPath(); A.coil.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.stroke();
  c.strokeStyle='rgba(235,170,160,.9)'; c.lineWidth=lw(5.5); c.stroke();
  c.strokeStyle='rgba(255,230,200,.35)'; c.lineWidth=lw(1.5); c.stroke();
  // Dickdarm
  c.strokeStyle='rgba(120,70,50,.9)'; c.lineWidth=lw(13); c.stroke(O.colon); c.strokeStyle='rgba(205,150,115,.9)'; c.lineWidth=lw(9); c.stroke(O.colon);
  c.strokeStyle='rgba(120,70,50,.6)'; c.lineWidth=lw(1.2); c.setLineDash([lw(2),lw(5)]); c.stroke(O.colon); c.setLineDash([]);
  if(k.organ==='colon'&&hitNow){c.strokeStyle='rgba(255,60,50,.8)'; c.lineWidth=lw(15); c.stroke(O.colon);}
  // Blase
  fillO(O.bladder,X(-.41),Y(.18),w*.07,'#f2e39a','#a8903e',.85); edge(O.bladder,'rgba(255,245,200,.5)');
  // zweite Niere (dahinter)
  fillO(O.kidney2,X(-.13),Y(-.3),h*.08,'#a8504c','#5a1c1e',.6);
  // Niere
  fillO(O.kidney,X(-.21),Y(-.29),h*.09,'#c0605a','#6a2224',.9); edge(O.kidney,'rgba(255,190,180,.5)');
  // Pansen / Magen
  if(A.rum){ fillO(O.stomach,X(-.24),Y(-.02),w*.28,'#a7b46c','#4f5a2c',.88);
    c.save(); c.clip(O.stomach); c.fillStyle='rgba(60,70,30,.35)'; for(const [x,y] of A.papillae){c.beginPath(); c.arc(x,y,lw(2.2),0,Math.PI*2); c.fill();}
    c.strokeStyle='rgba(40,50,20,.7)'; c.lineWidth=lw(2.5); c.beginPath(); c.moveTo(X(-.07),Y(.06)); c.quadraticCurveTo(X(-.22),Y(.14),X(-.42),Y(.02)); c.stroke(); c.restore();
    edge(O.stomach,'rgba(220,235,180,.55)',1.6);
  } else { fillO(O.stomach,X(-.13),Y(-.08),w*.14,'#e0a898','#8a4a40',.9); edge(O.stomach,'rgba(255,220,210,.5)'); }
  if(A.rum){ fillO(O.abomasum,X(-.13),Y(.35),w*.12,'#d99a8a','#7a3a32',.9); edge(O.abomasum,'rgba(255,210,200,.5)');
    fillO(O.reticulum,X(-.03),Y(.23),h*.14,'#b9b07a','#5e5a30',.92); c.save(); c.clip(O.reticulum); c.strokeStyle='rgba(60,60,25,.45)'; c.lineWidth=lw(1.2);
      for(let i=-4;i<=4;i++){c.beginPath(); c.moveTo(X(-.03)+i*h*.04,Y(.1)); c.lineTo(X(-.03)+i*h*.04+h*.1,Y(.4)); c.moveTo(X(-.03)+i*h*.04+h*.1,Y(.1)); c.lineTo(X(-.03)+i*h*.04,Y(.4)); c.stroke();} c.restore(); edge(O.reticulum,'rgba(235,235,190,.5)');
    fillO(O.omasum,X(.0),Y(.01),h*.12,'#c8a070','#6a4a26',.75); c.save(); c.clip(O.omasum); c.strokeStyle='rgba(70,45,20,.5)'; c.lineWidth=lw(1); for(let i=-3;i<=3;i++){c.beginPath(); c.arc(X(.0)+i*h*.03,Y(.02),h*.11,Math.PI*.3,Math.PI*.7); c.stroke();} c.restore(); }
  // Milz
  fillO(O.spleen,X(A.rum?-.07:-.21),Y(A.rum?-.22:-.04),h*.16,'#9a3a5a','#4a1028',.9); edge(O.spleen,'rgba(255,180,210,.45)');
  // Bauchspeicheldrüse
  fillO(O.pancreas,X(-.09),Y(.05),w*.07,'#e8c39a','#9a7048',.85); c.save(); c.clip(O.pancreas); c.fillStyle='rgba(120,80,40,.35)'; for(let i=0;i<9;i++){c.beginPath(); c.arc(X(-.14)+i*w*.012,Y(.04)+((i%3)-1)*h*.015,lw(2.5),0,Math.PI*2); c.fill();} c.restore();
  // Leber
  fillO(O.liver,X(.0),Y(.08),h*.45,'#a33a34','#3d0c0c',.95);
  c.save(); c.clip(O.liver); c.strokeStyle='rgba(30,0,0,.6)'; c.lineWidth=lw(2); c.beginPath(); c.moveTo(X(.06),Y(-.1)); c.quadraticCurveTo(X(-.02),Y(.12),X(-.06),Y(.36)); c.stroke(); c.restore();
  edge(O.liver,'rgba(255,170,150,.45)');
  if(O.gall){ fillO(O.gall,X(.07),Y(.27),h*.06,'#8ad06a','#2f6a20',.95); edge(O.gall,'rgba(220,255,200,.6)'); }
  // Zwerchfell
  c.strokeStyle='rgba(230,200,190,.45)'; c.lineWidth=lw(2); c.setLineDash([lw(5),lw(4)]); c.beginPath(); c.moveTo(X(.03),Y(-.40)); c.quadraticCurveTo(X(.16),Y(.02),X(.10),Y(.46)); c.stroke(); c.setLineDash([]);
  // Lunge
  fillO(O.lungs,X(.22),Y(-.12),w*.22,'#f4b6c2','#a4506a',.85);
  c.save(); c.clip(O.lungs); c.strokeStyle='rgba(255,235,240,.55)';
  for(const [x1,y1,x2,y2,d] of A.bron){c.lineWidth=lw(3.2-d*.6); c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke();}
  c.strokeStyle='rgba(120,30,60,.45)'; c.lineWidth=lw(1.5); c.beginPath(); c.moveTo(X(.32),Y(-.36)); c.quadraticCurveTo(X(.22),Y(-.05),X(.16),Y(.18)); c.stroke(); c.restore();
  edge(O.lungs,'rgba(255,210,220,.6)',1.6);
  // Luftröhre + Speiseröhre
  const [hx,hy]=A.head, tx0=hx-h*.1, ty0=hy+h*.22, tx1=X(.33), ty1=Y(-.14);
  c.strokeStyle='rgba(200,150,140,.5)'; c.lineWidth=lw(4); c.beginPath(); c.moveTo(tx0-h*.04,ty0-h*.02); c.quadraticCurveTo(X(.40),Y(-.30),X(.30),Y(-.30)); c.stroke();
  c.strokeStyle='rgba(200,225,240,.75)'; c.lineWidth=lw(6); c.beginPath(); c.moveTo(tx0,ty0); c.lineTo(tx1,ty1); c.stroke();
  c.strokeStyle='rgba(30,60,80,.6)'; c.lineWidth=lw(1.2); for(let i=1;i<14;i++){const u=i/14, x=tx0+(tx1-tx0)*u, y=ty0+(ty1-ty0)*u, an=Math.atan2(ty1-ty0,tx1-tx0)+Math.PI/2; c.beginPath(); c.moveTo(x-Math.cos(an)*lw(3),y-Math.sin(an)*lw(3)); c.lineTo(x+Math.cos(an)*lw(3),y+Math.sin(an)*lw(3)); c.stroke();}
  // Aorta
  c.strokeStyle='rgba(210,50,60,.8)'; c.lineWidth=lw(5); c.beginPath(); c.moveTo(X(.30),Y(.06)); c.quadraticCurveTo(X(.31),Y(-.28),X(.18),Y(-.29)); c.lineTo(X(-.42),A.spineY(X(-.42))+h*.08); c.stroke();
  c.strokeStyle='rgba(80,110,200,.7)'; c.lineWidth=lw(4.5); c.beginPath(); c.moveTo(X(.27),Y(.08)); c.quadraticCurveTo(X(.20),Y(-.02),X(.05),Y(-.02)); c.stroke();
  // Herz (schlägt)
  const beat=hitNow?Math.max(0,1-since/1.6)*(.5+.5*Math.sin(since*40)):Math.pow(Math.max(0,Math.sin(xt*7)),6);
  const hcx=X(.285), hcy=Y(.22); c.save(); c.translate(hcx,hcy); c.scale(1+.06*beat,1+.06*beat); c.translate(-hcx,-hcy);
  fillO(O.heart,X(.27),Y(.18),h*.24,'#ff6a6a','#6a0c16',.97);
  c.save(); c.clip(O.heart); c.strokeStyle='rgba(255,220,160,.55)'; c.lineWidth=lw(1.6); c.beginPath(); c.moveTo(X(.30),Y(.08)); c.quadraticCurveTo(X(.27),Y(.22),X(.265),Y(.40)); c.stroke();
  c.strokeStyle='rgba(255,200,140,.35)'; c.beginPath(); c.moveTo(X(.25),Y(.12)); c.quadraticCurveTo(X(.22),Y(.24),X(.24),Y(.34)); c.stroke(); c.restore();
  edge(O.heart,'rgba(255,180,180,.8)',1.6); c.restore();
  // Treffer: Blut breitet sich im getroffenen Organ aus
  if(hitNow&&O[hl]&&hl!=='colon'){ const r=h*.06+Math.min(1,since/1.2)*h*.55;
    c.save(); c.clip(O[hl]); const g=c.createRadialGradient(k.imp.x,k.imp.y,0,k.imp.x,k.imp.y,r); g.addColorStop(0,'rgba(120,0,10,.95)'); g.addColorStop(.6,'rgba(200,10,20,.6)'); g.addColorStop(1,'rgba(220,20,30,0)'); c.fillStyle=g; c.fillRect(k.imp.x-r,k.imp.y-r,r*2,r*2); c.restore();
    const gl=.5+.5*Math.sin(since*9); c.strokeStyle='rgba(255,80,70,'+(.5+.4*gl)+')'; c.lineWidth=lw(3); c.stroke(O[hl]); }
}
// ---- Skelett (auf eigene Ebene, dann mit Glühen) ----
let kcBones=null;
function kcSkeleton(k,lw){
  const A=k.A,{X,Y,w,h,leg,spineY,front,hind,ribs}=A;
  if(!kcBones){kcBones=document.createElement('canvas'); kcBones.width=W; kcBones.height=H;}
  const b=kcBones.getContext('2d'); b.setTransform(1,0,0,1,0,0); b.clearRect(0,0,W,H); b.setTransform(c.getTransform());
  const BONE='#e6f0f6', MAR='rgba(120,160,190,.55)';
  b.lineCap='round'; b.lineJoin='round';
  const long=(p1,p2,r,knob=1.45)=>{b.strokeStyle=BONE; b.lineWidth=r*2; b.beginPath(); b.moveTo(p1[0],p1[1]); b.lineTo(p2[0],p2[1]); b.stroke();
    b.fillStyle=BONE; b.beginPath(); b.arc(p1[0],p1[1],r*knob,0,Math.PI*2); b.arc(p2[0],p2[1],r*knob,0,Math.PI*2); b.fill();
    const mx=(p2[0]-p1[0])*.2, my=(p2[1]-p1[1])*.2; b.strokeStyle=MAR; b.lineWidth=r*.7; b.beginPath(); b.moveTo(p1[0]+mx,p1[1]+my); b.lineTo(p2[0]-mx,p2[1]-my); b.stroke();};
  const hole=(x,y,rx,ry)=>{b.save(); b.globalCompositeOperation='destination-out'; b.beginPath(); b.ellipse(x,y,rx,ry,0,0,Math.PI*2); b.fill(); b.restore();};
  const foot=(p,dirx)=>{ if(p&&A.rum||k.p.type==='boar'){ b.fillStyle=BONE; b.beginPath(); b.moveTo(p[0]-h*.05,p[1]); b.lineTo(p[0]+h*.09*dirx,p[1]); b.lineTo(p[0]+h*.01,p[1]-h*.1); b.closePath(); b.fill(); }
    else { b.fillStyle=BONE; for(let i=0;i<3;i++){b.beginPath(); b.arc(p[0]+h*(.02+i*.045),p[1]-h*.02,h*.022,0,Math.PI*2); b.fill();} } };
  const mv=k.a.state==='walk'||k.a.state==='flee', ph=k.a.phase||0;
  const swing=i=>mv?Math.sin(ph+(i%2?Math.PI:0)+(i>1?Math.PI/2:0))*leg*.38:0;
  const legs=(dx,alpha,swF,swH)=>{ b.globalAlpha=alpha; const s=v=>[v[0]+dx,v[1]];
    const front={...A.front,ca:[A.front.ca[0]+swF*.5,A.front.ca[1]],fe:[A.front.fe[0]+swF,A.front.fe[1]],to:[A.front.to[0]+swF,A.front.to[1]]};
    const hind={...A.hind,ho:[A.hind.ho[0]+swH*.5,A.hind.ho[1]],fe:[A.hind.fe[0]+swH,A.hind.fe[1]],to:[A.hind.to[0]+swH,A.hind.to[1]]};
    // Vorderlauf
    const F=front; b.fillStyle=BONE; b.beginPath(); b.moveTo(...s(F.top1)); b.lineTo(...s(F.top2)); b.quadraticCurveTo(F.top2[0]+dx+h*.04,F.sh[1]-h*.35,F.sh[0]+dx+h*.02,F.sh[1]-h*.03); b.lineTo(F.sh[0]+dx-h*.06,F.sh[1]-h*.06); b.closePath(); b.fill();
    b.strokeStyle=MAR; b.lineWidth=h*.012; b.beginPath(); b.moveTo(F.top1[0]+dx+w*.04,F.top1[1]+h*.05); b.lineTo(F.sh[0]+dx-h*.02,F.sh[1]-h*.1); b.stroke();
    long(s(F.sh),s(F.el),h*.042); long(s(F.el),s(F.ca),h*.032); b.fillStyle=BONE; b.beginPath(); b.arc(F.el[0]+dx-h*.06,F.el[1]-h*.03,h*.035,0,Math.PI*2); b.fill();
    long(s(F.ca),s(F.fe),h*.025,1.3); long(s(F.fe),[F.to[0]+dx,F.to[1]-h*.06],h*.02,1.2); foot([F.to[0]+dx,F.to[1]],1);
    // Hinterlauf
    const Hh=hind; long(s(Hh.hip),s(Hh.st),h*.045); b.fillStyle=BONE; b.beginPath(); b.arc(Hh.st[0]+dx+h*.04,Hh.st[1]-h*.02,h*.03,0,Math.PI*2); b.fill();
    long(s(Hh.st),s(Hh.ho),h*.034); long(s(Hh.ho),[Hh.ho[0]+dx-h*.08,Hh.ho[1]-h*.1],h*.025,1.2);
    long(s(Hh.ho),s(Hh.fe),h*.025,1.3); long(s(Hh.fe),[Hh.to[0]+dx,Hh.to[1]-h*.06],h*.02,1.2); foot([Hh.to[0]+dx,Hh.to[1]],1);
    b.globalAlpha=1; };
  legs(-w*.09,.42,swing(2),swing(1));
  // Becken
  b.fillStyle=BONE; b.beginPath(); b.moveTo(X(-.24),Y(-.44)); b.quadraticCurveTo(X(-.30),Y(-.30),X(-.35),Y(-.10)); b.quadraticCurveTo(X(-.40),Y(.02),X(-.48),Y(-.08)); b.quadraticCurveTo(X(-.47),Y(-.20),X(-.42),Y(-.28)); b.quadraticCurveTo(X(-.33),Y(-.40),X(-.24),Y(-.44)); b.fill();
  hole(X(-.42),Y(-.12),w*.018,h*.05); b.fillStyle='rgba(120,160,190,.6)'; b.beginPath(); b.arc(X(-.36),Y(-.06),h*.05,0,Math.PI*2); b.fill();
  // Wirbelsäule
  const vert=(x,y,ang,len,hg,sp,spAng)=>{b.save(); b.translate(x,y); b.rotate(ang); b.fillStyle=BONE; b.beginPath(); b.roundRect?b.roundRect(-len*.45,-hg/2,len*.9,hg,hg*.3):b.rect(-len*.45,-hg/2,len*.9,hg); b.fill();
    if(sp){b.strokeStyle=BONE; b.lineWidth=len*.22; b.beginPath(); b.moveTo(0,-hg/2); b.lineTo(Math.sin(spAng)*sp,-hg/2-Math.cos(spAng)*sp); b.stroke();} b.restore();};
  for(let i=0;i<13;i++){const x=X(.36-i*.032), y=spineY(x), y2=spineY(x+1); vert(x,y,Math.atan2(y2-y,1),w*.032,h*.07,h*(.24-i*.012),-.35);}
  for(let i=0;i<6;i++){const x=X(-.06-i*.04), y=spineY(x), y2=spineY(x+1); vert(x,y,Math.atan2(y2-y,1),w*.04,h*.08,h*.08,.25);
    b.strokeStyle=BONE; b.lineWidth=h*.025; b.beginPath(); b.moveTo(x,y+h*.03); b.lineTo(x-w*.008,y+h*.09); b.stroke();}
  b.fillStyle=BONE; b.beginPath(); b.moveTo(X(-.30),spineY(X(-.30))-h*.05); b.lineTo(X(-.44),spineY(X(-.44))-h*.02); b.lineTo(X(-.44),spineY(X(-.44))+h*.05); b.lineTo(X(-.30),spineY(X(-.30))+h*.05); b.fill();
  {const tl=k.p.type==='fox'?.5:k.p.type==='bear'?.06:.12, n=k.p.type==='fox'?14:6; let x=X(-.45), y=spineY(X(-.44)); const ang=k.p.type==='fox'?Math.PI*.92:Math.PI*.7;
    for(let i=0;i<n;i++){const st=w*tl/n; x+=Math.cos(ang+(i*.02))*st; y+=Math.sin(ang+(i*.02))*st*.6; vert(x,y,ang,st*1.1,h*.05*(1-i/n*.6),0,0);}}
  // Hals
  {const [hx,hy]=A.head, x0=hx-h*.2, y0=hy+h*.08, x1=X(.40), y1=spineY(X(.40)); for(let i=0;i<7;i++){const u=(i+.5)/7, x=x0+(x1-x0)*u, y=y0+(y1-y0)*u; vert(x,y,Math.atan2(y1-y0,x1-x0),Math.hypot(x1-x0,y1-y0)/7,h*.09,i>3?h*.05:0,-.2);}}
  // Rippen + Brustbein
  for(const r of ribs){ b.strokeStyle=r.trueRib?BONE:'rgba(230,240,246,.75)'; b.lineWidth=h*.019; b.beginPath(); b.moveTo(r.xs,r.ys); b.quadraticCurveTo(r.cx,r.cy,r.xe,r.ye); b.stroke();
    b.strokeStyle='rgba(160,200,220,.45)'; b.lineWidth=h*.014; b.beginPath(); b.moveTo(r.xe,r.ye); b.lineTo(r.xe+(r.trueRib?w*.01:-w*.02),r.ye+(r.trueRib?h*.04:h*.08)); b.stroke(); }
  for(let i=0;i<7;i++){const u=i/6, x=X(.43-u*.32), y=Y(.30+u*.15); b.fillStyle=BONE; b.beginPath(); b.ellipse(x,y,w*.022,h*.03,-.3,0,Math.PI*2); b.fill();}
  // Schädel
  {const [hx,hy]=A.head, s=A.snout, h=A.h*(A.hs||1); b.fillStyle=BONE; b.beginPath(); b.moveTo(hx-h*.24,hy); b.quadraticCurveTo(hx-h*.17,hy-h*.27,hx+h*.05,hy-h*.21); b.quadraticCurveTo(hx+h*.32,hy-h*.12,hx+h*s,hy+h*.05);
    b.quadraticCurveTo(hx+h*s*.95,hy+h*.13,hx+h*s*.62,hy+h*.13); b.quadraticCurveTo(hx+h*.1,hy+h*.16,hx-h*.12,hy+h*.12); b.quadraticCurveTo(hx-h*.26,hy+h*.08,hx-h*.24,hy); b.fill();
    hole(hx+h*.06,hy-h*.07,h*.075,h*.065); hole(hx+h*s*.72,hy+h*.04,h*.07,h*.035); hole(hx-h*.06,hy+h*.04,h*.04,h*.03);
    b.beginPath(); b.moveTo(hx-h*.14,hy+h*.12); b.quadraticCurveTo(hx-h*.14,hy+h*.28,hx,hy+h*.27); b.lineTo(hx+h*s*.86,hy+h*.2); b.lineTo(hx+h*s*.86,hy+h*.16); b.lineTo(hx,hy+h*.18); b.closePath(); b.fill();
    b.strokeStyle='rgba(40,70,90,.7)'; b.lineWidth=h*.012; for(let i=0;i<7;i++){const x=hx+h*(.12+i*(s*.1)); b.beginPath(); b.moveTo(x,hy+h*.13); b.lineTo(x,hy+h*.18); b.stroke();}}
  legs(0,1,swing(3),swing(0));
  // Knochenschicht mit Glühen auf die Szene
  c.save(); c.setTransform(1,0,0,1,0,0);
  c.globalAlpha=.4; c.filter='blur(5px)'; c.drawImage(kcBones,0,0); c.filter='none';
  c.globalAlpha=.72; c.drawImage(kcBones,0,0); c.restore();
}
function kcLabels(k,xt){
  if(xt<.35) return; const a0=Math.min(1,(xt-.35)/.4), m=c.getTransform(), hl=k.organ==='lungs_edge'?'lungs':k.organ, hitNow=xt>KC_HIT;
  c.save(); c.setTransform(1,0,0,1,0,0); c.textAlign='left';
  for(const [key,name,lx0,ly0] of k.A.labels){ const pt=m.transformPoint(new DOMPoint(lx0,ly0)); const on=hitNow&&(key===hl||(hl==='kidney2'&&key==='kidney'));
    if(pt.x<10||pt.x>W-80||pt.y<70||pt.y>H-170) continue;
    c.globalAlpha=a0*(on?1:.6); c.fillStyle=on?'#ff6a55':'rgba(225,240,250,.9)'; c.beginPath(); c.arc(pt.x,pt.y,on?4:2.5,0,Math.PI*2); c.fill();
    c.strokeStyle=c.fillStyle; c.lineWidth=1; c.beginPath(); c.moveTo(pt.x,pt.y); c.lineTo(pt.x+18,pt.y-16); c.lineTo(pt.x+26,pt.y-16); c.stroke();
    c.font=(on?'700 20px':'600 12px')+' Barlow, system-ui, sans-serif'; c.lineWidth=4; c.strokeStyle='rgba(4,16,26,.85)'; c.strokeText(name,pt.x+30,pt.y-11); c.fillText(name,pt.x+30,pt.y-11); }
  c.restore(); c.globalAlpha=1;
}
function startKillcam(a,wx,wy){
  if(a.bird){ const p=SP[a.sp]; kc={a,wx,wy,p,bird:true,ip:{x:wx-camX,y:wy},zMax:clamp(H*.35/(p.span*a.s),3,12),t:0,label:'',sub:''}; sfx.whoosh(); return; }
  const p=SP[a.sp], A=anat(a.sp,poseOf(a)), off=p.type==='hare'?{x:p.w*.15,y:-p.h*.1}:{x:0,y:0}, lx=(wx-a.x)/(a.dir*a.s)+off.x, ly=(wy-a.y)/a.s+off.y, vital=isVital(a,wx,wy);
  const organ=kcClassify(A,lx,ly,vital), bone=kcBoneFor(A,organ,lx,ly); let [label,sub]=KC_TXT[organ];
  if(organ==='stomach'&&!A.rum) sub='Magen durchschlagen – lange Nachsuche';
  const imp={x:lx,y:ly}, dx=1, dy=.32, dl=Math.hypot(dx,dy);
  const dir={x:dx/dl,y:dy/dl};
  const frag=[]; const bp=bone||imp;
  for(let i=0;i<(bone?16:0);i++){const an=Math.atan2(dir.y,dir.x)+(Math.random()-.5)*1.6; const v=(.25+Math.random()*.55)*p.h; frag.push({x:bp.x,y:bp.y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,r:Math.random()*6,vr:(Math.random()-.5)*8,s:.6+Math.random()*1.4});}
  const blood=[]; for(let i=0;i<22;i++){const an=Math.atan2(dir.y,dir.x)+(Math.random()-.5)*1.1; const v=(.2+Math.random()*.7)*p.h; blood.push({x:imp.x,y:imp.y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,s:.4+Math.random()*1.1});}
  const cracks=[]; if(bone) for(let i=0;i<7;i++){const an=Math.random()*Math.PI*2; const pts=[[0,0]]; let x=0,y=0; for(let k=0;k<4;k++){x+=Math.cos(an+(Math.random()-.5)*.9)*p.h*.05; y+=Math.sin(an+(Math.random()-.5)*.9)*p.h*.05; pts.push([x,y]);} cracks.push(pts);}
  const ip={x:wx-camX,y:wy}, zMax=clamp(H*.55/((p.h+p.leg)*a.s*1.7),3,14);
  kc={a,wx,wy,p,A,off,imp,dir,bone,organ,label,sub,frag,blood,cracks,ip,zMax,t:0,hitFx:false,vital};
  sfx.whoosh();
}
function endKillcam(){ if(!kc) return; const k=kc; kc=null; $('touch').classList.remove('kc'); applyHit(k.a,k.wx,k.wy); }
function updateKillcam(dt){
  $('touch').classList.add('kc');
  kc.t+=dt;
  if(kc.bird){ if(kc.t>=KC_FLY) endKillcam(); return; }
  const xt=kc.t-KC_FLY;
  if(xt>=KC_HIT&&!kc.hitFx){ kc.hitFx=true; sfx.impact(!!kc.bone); }
  if(xt>KC_HIT){ const d=Math.min(dt,.05)*.55;
    for(const f of kc.frag){f.x+=f.vx*d; f.y+=f.vy*d; f.vy+=kc.p.h*.6*d; f.r+=f.vr*d;}
    for(const b of kc.blood){b.x+=b.vx*d; b.y+=b.vy*d; b.vy+=kc.p.h*.9*d;} }
  if(kc.t>=KC_END) endKillcam();
}
const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
function drawKillcam(){
  const k=kc, t0=k.t;
  if(t0<KC_FLY){
    // 1) Zeitlupenflug hinter der Kugel
    const u=t0/KC_FLY, e=ease(u), z=Math.exp(Math.log(k.zMax)*e);
    const cx=W/2+(k.ip.x-W/2)*Math.min(1,u*3), cy=H/2+(k.ip.y-H/2)*Math.min(1,u*3);
    c.save(); c.translate(W/2,H/2); c.scale(z,z); c.translate(-cx,-cy); drawWorld(false); c.restore();
    c.fillStyle='rgba(10,14,20,'+(.25+.2*e)+')'; c.fillRect(0,0,W,H);
    // Fahrtstreifen
    c.save(); c.translate(W/2,H/2); c.strokeStyle='rgba(230,235,240,.22)'; c.lineWidth=2;
    for(let i=0;i<28;i++){const an=i*2.39996, r0=120+((i*53+t0*900)%420), r1=r0+60+e*120; c.beginPath(); c.moveTo(Math.cos(an)*r0,Math.sin(an)*r0); c.lineTo(Math.cos(an)*r1,Math.sin(an)*r1); c.stroke();}
    c.restore();
    // Kugel (von hinten schräg), wird kleiner je weiter sie fliegt
    const bs=58*(1-e*.7), bx=W/2-300*(1-e), by=H/2+250*(1-e);
    for(let i=0;i<5;i++){const rr=bs*(1.2+i*.55)+((t0*160)%(bs*.55)); c.strokeStyle='rgba(220,230,240,'+(.18-i*.03)+')'; c.lineWidth=1.5; c.beginPath(); c.ellipse(bx-rr*.55,by+rr*.18,rr*.35,rr*.6,-.3,0,Math.PI*2); c.stroke();}
    c.save(); c.translate(bx,by); c.rotate(-.3);
    const g=c.createLinearGradient(0,-bs*.3,0,bs*.3); g.addColorStop(0,'#f2c48a'); g.addColorStop(.5,'#b8743a'); g.addColorStop(1,'#6a3e1c');
    c.fillStyle=g; c.beginPath(); c.moveTo(-bs,-bs*.28); c.lineTo(bs*.15,-bs*.28); c.quadraticCurveTo(bs*.9,-bs*.2,bs*1.15,0); c.quadraticCurveTo(bs*.9,bs*.2,bs*.15,bs*.28); c.lineTo(-bs,bs*.28); c.closePath(); c.fill();
    c.fillStyle='rgba(255,255,255,.35)'; c.fillRect(-bs*.9,-bs*.2,bs*1.0,bs*.07);
    c.fillStyle='#4e2e14'; c.fillRect(-bs*1.02,-bs*.28,bs*.08,bs*.56); c.restore();
    if(t0<.12){c.fillStyle='rgba(255,236,200,'+(1-t0/.12)*.8+')'; c.fillRect(0,0,W,H);}
    drawKcText(0); return;
  }
  // 2) Röntgenblick
  const xt=t0-KC_FLY, p=k.p, A=k.A;
  const K0=Math.min(W*.8,Math.max(W*.62,H*.85))/(p.w*1.7), zf=1+.35*ease(Math.min(1,xt/KC_XRAY));
  const bodyC={x:p.w*.05,y:A.by-p.h*.2}, f=Math.min(1,xt/(KC_HIT+.4));
  const cx=bodyC.x+(k.imp.x-bodyC.x)*ease(f), cy=bodyC.y+(k.imp.y-bodyC.y)*ease(f);
  const sh=(xt>KC_HIT&&xt<KC_HIT+.35)?(1-(xt-KC_HIT)/.35)*10:0;
  c.fillStyle='#04101a'; c.fillRect(0,0,W,H);
  const rg=c.createRadialGradient(W/2,H/2,40,W/2,H/2,W*.65); rg.addColorStop(0,'rgba(40,110,150,.35)'); rg.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=rg; c.fillRect(0,0,W,H);
  c.save(); c.translate(W/2+(Math.random()-.5)*sh,H/2+(Math.random()-.5)*sh); c.scale(K0*zf,K0*zf); c.translate(-cx,-cy);
  const S=K0*zf, lw=v=>v/S;
  // Silhouette (Fell) als blasser Umriss
  if(!kcSil){kcSil=document.createElement('canvas'); kcSil.width=W; kcSil.height=H;}
  const sc2=kcSil.getContext('2d'); sc2.setTransform(1,0,0,1,0,0); sc2.clearRect(0,0,W,H); sc2.setTransform(c.getTransform());
  const oc=c; c=sc2; const snap={...k.a,dir:1}; c.translate(k.off.x,k.off.y); drawQuad(snap); c=oc;
  sc2.setTransform(1,0,0,1,0,0); sc2.globalCompositeOperation='source-in'; sc2.fillStyle='rgba(120,200,240,1)'; sc2.fillRect(0,0,W,H); sc2.globalCompositeOperation='source-over';
  c.save(); c.setTransform(1,0,0,1,0,0); c.globalAlpha=.2; c.drawImage(kcSil,0,0); c.restore();
  kcOrgans(k,xt,lw);
  kcSkeleton(k,lw);
  {const A=k.A,{X,Y,w,h,O,spineY}=A, [hx,hy]=A.head, hh=h*(A.hs||1), on=k.organ==='brain'&&xt>KC_HIT;
   c.strokeStyle='rgba(250,235,160,.75)'; c.lineWidth=lw(2.5); c.beginPath(); for(let i=0;i<=30;i++){const x=X(-.46+i*.028); i?c.lineTo(x,spineY(x)-h*.005):c.moveTo(x,spineY(x)-h*.005);} c.lineTo(hx-hh*.16,hy-hh*.02); c.stroke();
   c.strokeStyle='rgba(230,60,60,.7)'; c.lineWidth=lw(2.2); c.beginPath(); c.moveTo(X(.30),Y(-.2)); c.quadraticCurveTo(X(.45),Y(-.4),hx-hh*.08,hy+hh*.14); c.stroke();
   c.strokeStyle='rgba(90,120,220,.7)'; c.beginPath(); c.moveTo(X(.27),Y(-.16)); c.quadraticCurveTo(X(.44),Y(-.32),hx-hh*.02,hy+hh*.18); c.stroke();
   const g=c.createRadialGradient(hx-hh*.03,hy-hh*.06,0,hx-hh*.03,hy-hh*.05,hh*.18); g.addColorStop(0,on?'#ff8a80':'#f7c6cc'); g.addColorStop(1,on?'#a01822':'#b07080'); c.fillStyle=g; c.fill(O.brain);
   c.save(); c.clip(O.brain); c.strokeStyle='rgba(120,50,70,.55)'; c.lineWidth=lw(1); for(let i=0;i<6;i++){c.beginPath(); c.arc(hx-hh*.13+i*hh*.04,hy-hh*.04+(i%2)*hh*.04,hh*.045,0,Math.PI*1.4); c.stroke();} c.restore();
   c.strokeStyle=on?'rgba(255,90,80,.9)':'rgba(255,220,230,.5)'; c.lineWidth=lw(1.3); c.stroke(O.brain);}
  const {w,h}=A, hitNow=xt>KC_HIT, pulse=hitNow?Math.max(0,1-(xt-KC_HIT)/.8):0;
  // Knochenbruch
  if(k.bone&&hitNow){ const g2=Math.min(1,(xt-KC_HIT)/.25);
    c.save(); c.translate(k.bone.x,k.bone.y); c.strokeStyle='rgba(255,90,70,.95)'; c.lineWidth=lw(2);
    for(const cr of k.cracks){ c.beginPath(); cr.forEach(([x,y],i)=>i?c.lineTo(x*g2,y*g2):c.moveTo(0,0)); c.stroke(); }
    c.fillStyle='rgba(255,120,90,'+(.6*pulse)+')'; c.beginPath(); c.arc(0,0,h*.08*(1+pulse),0,Math.PI*2); c.fill(); c.restore();
    c.fillStyle='rgba(240,236,225,.95)';
    for(const fr of k.frag){ c.save(); c.translate(fr.x,fr.y); c.rotate(fr.r); c.beginPath(); c.moveTo(-lw(4)*fr.s,0); c.lineTo(0,-lw(2.5)*fr.s); c.lineTo(lw(5)*fr.s,lw(1)*fr.s); c.lineTo(0,lw(2.5)*fr.s); c.closePath(); c.fill(); c.restore(); }
  }
  // Schusskanal + Blut
  const sp={x:k.imp.x-k.dir.x*w*1.1,y:k.imp.y-k.dir.y*w*1.1}, ep={x:k.imp.x+k.dir.x*w*.9,y:k.imp.y+k.dir.y*w*.9};
  let bpos; if(xt<KC_HIT){const u=Math.max(0,xt/KC_HIT); bpos={x:sp.x+(k.imp.x-sp.x)*u,y:sp.y+(k.imp.y-sp.y)*u};}
  else {const u=Math.min(1,(xt-KC_HIT)/1.1); bpos={x:k.imp.x+(ep.x-k.imp.x)*u,y:k.imp.y+(ep.y-k.imp.y)*u};}
  if(hitNow){ const cl=Math.min(1,w*.3/Math.max(1e-3,Math.hypot(bpos.x-k.imp.x,bpos.y-k.imp.y))); c.strokeStyle='rgba(150,20,25,.85)'; c.lineWidth=lw(4); c.beginPath(); c.moveTo(k.imp.x,k.imp.y); c.lineTo(k.imp.x+(bpos.x-k.imp.x)*cl,k.imp.y+(bpos.y-k.imp.y)*cl); c.stroke();
    c.fillStyle='rgba(170,20,30,.85)'; for(const b of k.blood){ c.beginPath(); c.arc(b.x,b.y,lw(3)*b.s,0,Math.PI*2); c.fill(); }
    const ringR=(xt-KC_HIT)*h*.9; if(ringR<h*.7){c.strokeStyle='rgba(200,230,255,'+(1-ringR/(h*.7))*.6+')'; c.lineWidth=lw(2); c.beginPath(); c.arc(k.imp.x,k.imp.y,ringR,0,Math.PI*2); c.stroke();} }
  // Kugel
  const tr=c.createLinearGradient(bpos.x-k.dir.x*w*.3,bpos.y-k.dir.y*w*.3,bpos.x,bpos.y); tr.addColorStop(0,'rgba(255,220,160,0)'); tr.addColorStop(1,'rgba(255,220,160,.7)');
  c.strokeStyle=tr; c.lineWidth=lw(3); c.beginPath(); c.moveTo(bpos.x-k.dir.x*w*.3,bpos.y-k.dir.y*w*.3); c.lineTo(bpos.x,bpos.y); c.stroke();
  c.save(); c.translate(bpos.x,bpos.y); c.rotate(Math.atan2(k.dir.y,k.dir.x)); const bl=lw(16);
  c.fillStyle=hitNow?'#d49a5a':'#e9b06a'; c.beginPath(); c.moveTo(-bl,-bl*.28); c.lineTo(bl*.2,-bl*.28); c.quadraticCurveTo(bl*.8,-bl*.2,bl,0); c.quadraticCurveTo(bl*.8,bl*.2,bl*.2,bl*.28); c.lineTo(-bl,bl*.28); c.closePath(); c.fill(); c.restore();
  kcLabels(k,xt);
  c.restore();
  // Rasterlinien wie Röntgenbild
  c.fillStyle='rgba(120,200,240,.035)'; for(let y=0;y<H;y+=4) c.fillRect(0,y,W,1);
  if(xt<.18){c.fillStyle='rgba(200,235,255,'+(1-xt/.18)*.9+')'; c.fillRect(0,0,W,H);}
  drawKcText(xt);
  if(t0>KC_FLY+KC_XRAY){c.fillStyle='rgba(0,0,0,'+Math.min(1,(t0-KC_FLY-KC_XRAY)/KC_FADE)+')'; c.fillRect(0,0,W,H);}
}
let kcSil=null;
function drawKcText(xt){
  c.textAlign='right'; c.font='600 14px Barlow, system-ui, sans-serif'; c.fillStyle='rgba(235,230,215,.55)'; c.fillText(coarse?'Tippen = überspringen':'Klick / Taste = überspringen · K = Kugel-Kamera aus',W-28,40);
  if(xt>KC_HIT+.15){ const a2=Math.min(1,(xt-KC_HIT-.15)/.3); c.globalAlpha=a2; c.textAlign='center';
    c.font='800 54px "Barlow Condensed", system-ui, sans-serif'; c.fillStyle='rgba(0,0,0,.45)'; c.fillRect(W/2-360,H-150,720,82); c.fillStyle=kc.vital?'#ff6a55':'#f0b84a'; c.fillText(kc.label,W/2,H-100);
    c.font='600 20px Barlow, system-ui, sans-serif'; c.fillStyle='#e6eef4'; c.fillText(kc.sub+(kc.bone?' · '+kc.bone.name:''),W/2,H-76); c.globalAlpha=1; }
}

function shotAtTarget(wx,wy){
  const T=target; const dx=wx-T.x, dy=wy-T.cy, d=Math.hypot(dx,dy)/T.r;
  tut.shots++;
  if(Math.abs(dx)<=34*T.s&&Math.abs(dy)<=34*T.s){ const ring=d<=1?Math.max(1,10-Math.floor(d*10)):0; T.hits.push({x:dx/T.s,y:dy/T.s}); tut.rings.push(ring);
    say(ring?'Ring '+ring+(ring>=9?' – sauber!':ring>=6?' – passt.':' – ruhiger werden.'):'Scheibe getroffen, aber außerhalb der Ringe', ring>=7?'#a4e38c':'#e5c06a'); }
  else { tut.rings.push(0); holes.push({x:wx,y:wy,t:2}); say('Vorbei. Durchs Zielfernrohr und mit angehaltener Luft geht es besser.','#e5aa45',3); }
}
function startReload(){
  ensureAudio(); if(!canShoot()) return;
  if(reloadT>=0||bolt>=0||mag>=4) return;
  if(reserve<=0){say('Keine Patronen mehr in der Tasche.','#e5aa45'); return;}
  reloadT=0; sfx.reload();
}
function ejectShell(){ const p=toScreen(30,-20); shells.push({x:p.x,y:p.y,vx:180+Math.random()*80,vy:-320-Math.random()*100,r:0,vr:12,t:1.5}); }

// ---------- tutorial ----------
const STEPS=[
  {text:n=>'Servus '+n+'! I bin der Michael, Jagdaufseher hier im Revier. Bevor du mit mir auf die Pirsch gehst, schauen wir, wie du schießt.'},
  {text:()=>'Da vorne steht die Scheibe auf 100 Meter. Halt die rechte Maustaste gedrückt, dann schaust du durchs Zielfernrohr. Am Touchpad geht auch kurz rechts klicken oder E.', task:'Rechte Maustaste halten oder E', done:()=>tut.adsT>.6},
  {text:()=>'Siehst du, wie das Absehen wackelt? Das ist dein Atem und dein Puls. Halt die Leertaste, dann hältst du die Luft an. Aber nur ein paar Sekunden, sonst wird es schlimmer.', task:'Zielen + Leertaste halten', done:()=>tut.breathT>.9},
  {text:()=>'Gut so. Jetzt ruhig mit der linken Maustaste abdrücken. Nicht reißen, nur durchziehen.', task:'Linke Maustaste: Schuss', done:()=>tut.shots>=1},
  {text:()=>'Spürst du den Rückstoß? Nach jedem Schuss wird repetiert: Kammer auf, Hülse raus, neue Patrone rein. Das macht dein Jäger von selbst. Schieß noch zweimal.', task:'Noch 2 Schuss', done:()=>tut.shots>=3},
  {text:()=>'Jetzt schieß das Magazin leer und lade mit R nach. Ein leeres Gewehr im Revier nützt keinem was.', task:'Leer schießen, dann R', done:()=>tut.reloaded},
  {text:()=>'Sauber! Jetzt das Wichtigste: Ansprechen. Bevor du schießt, musst du genau wissen, was vor dir steht. Im Zielfernrohr siehst du nach kurzem Hinschauen die Art und ob sie Jagdzeit hat.'},
  {text:()=>'Steinbock, Wolf, Bär und Steinadler sind geschützt. Und schieß aufs Blatt, also auf die Brust gleich hinter dem Vorderlauf. Dann leidet das Tier nicht. Mit J schaust du in den Jagdkalender.'},
  {text:n=>'Passt. Dann gehen wir auf die Pirsch. Waidmannsheil, '+n+'!'},
];
let typeTimer=null;
function showStep(){
  const st=STEPS[tut.step]; const txt=st.text(hunter.name);
  $('dialog').hidden=false; portrait($('mCan'),MICHAEL);
  const el=$('mText'); el.textContent=''; let i=0; clearInterval(typeTimer);
  typeTimer=setInterval(()=>{i+=2; el.textContent=txt.slice(0,i); if(i>=txt.length) clearInterval(typeTimer);},16);
  $('mNext').hidden=!!st.done; $('mTask').textContent=st.task?'Aufgabe: '+st.task:'';
  $('mNext').textContent=tut.step===STEPS.length-1?'Auf in die Jagdhütte':'Weiter';
  tut.pending=0;
}
function nextStep(){ clearInterval(typeTimer); if(tut.step>=STEPS.length-1){goBrief(); return;} tut.step++; showStep(); }

// ---------- scenes ----------
const SCREENS=['titleScr','helpScr','infoScr','createScr','briefScr','calScr','resultScr','trophyScr'];
const REVN=k=>REV[k]?REV[k].name:k;
function trophyCanvas(e){
  const k=document.createElement('canvas'); k.width=240; k.height=190; const g=k.getContext('2d');
  g.fillStyle='#2a2018'; g.fillRect(0,0,240,190);
  const wg=g.createLinearGradient(0,20,0,170); wg.addColorStop(0,'#8a5c34'); wg.addColorStop(1,'#5a3a20'); g.fillStyle=wg;
  g.beginPath(); g.moveTo(60,22); g.lineTo(180,22); g.quadraticCurveTo(206,22,204,60); g.lineTo(196,130); g.quadraticCurveTo(120,186,44,130); g.lineTo(36,60); g.quadraticCurveTo(34,22,60,22); g.fill();
  g.strokeStyle='rgba(0,0,0,.35)'; g.lineWidth=3; g.stroke(); g.strokeStyle='rgba(255,220,170,.15)'; g.lineWidth=1; for(let i=0;i<6;i++){g.beginPath(); g.moveTo(44,40+i*18); g.quadraticCurveTo(120,34+i*18,196,44+i*18); g.stroke();}
  const p=SP[e.sp], oc=c; c=g; c.save();
  if(p.type==='bird'){ c.translate(120,92); const sc2=120/p.span; c.scale(sc2,sc2); drawBird({sp:e.sp,state:'fly',phase:1.3}); }
  else { const sz=Math.max(p.w*1.5,(p.leg+p.h)*1.9), sc2=150/sz; c.translate(118,150); c.scale(sc2,sc2); drawQuad({sp:e.sp,state:'stand',phase:0}); }
  c.restore(); c=oc;
  if(e.medal){ const col={gold:'#e2b84a',silber:'#c9ced4',bronze:'#c0814a'}[e.medal]; g.fillStyle='#8a1c1c'; g.beginPath(); g.moveTo(196,10); g.lineTo(206,44); g.lineTo(216,10); g.fill(); g.fillStyle=col; g.beginPath(); g.arc(206,44,15,0,Math.PI*2); g.fill(); g.fillStyle='rgba(0,0,0,.25)'; g.beginPath(); g.arc(206,44,10,0,Math.PI*2); g.fill(); }
  return k;
}
function goTrophies(tab='tro'){
  scene='brief'; show('trophyScr'); const lv=levelOf(prof.xp);
  $('troHead').textContent='Stufe '+lv+' · '+prof.xp+' EP · '+prof.book.length+' Stück im Abschussbuch';
  document.querySelectorAll('#troTabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===tab)));
  const box=$('troBody'); box.innerHTML='';
  if(tab==='tro'){ const list=prof.book.filter(e=>e.st==='open');
    if(!list.length){box.innerHTML='<p>Noch leer. Erlegtes Wild mit Jagdzeit landet hier – mit Bewertung und Medaille für starke Trophäen.</p>'; return;}
    const grid=document.createElement('div'); grid.className='trogrid'; box.appendChild(grid);
    list.slice(0,60).forEach(e=>{const d=document.createElement('div'); d.className='tro'; d.appendChild(trophyCanvas(e));
      const t=document.createElement('div'); t.className='trot'; t.innerHTML='<b>'+SP[e.sp].name+'</b><span>'+(e.cic?e.cic+' CIC'+(e.ends?' · '+e.ends+'-Ender':''):e.kg+' kg')+'</span><span>'+esc(e.shot)+' · '+REVN(e.revier)+'</span><span>'+e.date.split('-').reverse().join('.')+'</span>'; d.appendChild(t); grid.appendChild(d);}); }
  else if(tab==='book'){ if(!prof.book.length){box.innerHTML='<p>Noch kein Eintrag.</p>'; return;}
    box.innerHTML='<div class="scroll"><table class="book"><thead><tr><th>Datum</th><th>Wildart</th><th>Revier</th><th>Schuss</th><th>Gewicht</th><th>Punkte</th></tr></thead><tbody>'+
      prof.book.map(e=>'<tr class="'+(e.st!=='open'?'bad':'')+'"><td>'+e.date.split('-').reverse().join('.')+'</td><td>'+SP[e.sp].name+(e.st==='closed'?' (Schonzeit)':e.st==='protected'?' (geschützt)':'')+'</td><td>'+REVN(e.revier)+'</td><td>'+esc(e.shot)+'</td><td>'+(e.kg?e.kg+' kg':'–')+'</td><td>'+(e.pts>0?'+':'')+e.pts+'</td></tr>').join('')+'</tbody></table></div>'; }
  else { box.innerHTML=prof.best.length?'<ol class="best">'+prof.best.map(b=>'<li><b>'+b.score+'</b> Punkte · '+esc(b.name||'')+' · '+REVN(b.revier)+' · '+b.date.split('-').reverse().join('.')+'</li>').join('')+'</ol><p class="src">Die Bestenliste ist in diesem Browser gespeichert. Jeder Spieler hat seine eigene.</p>':'<p>Noch keine Jagd beendet.</p>'; }
}
function show(id){SCREENS.forEach(s=>$(s).hidden=s!==id); $('dialog').hidden=true; $('touch').classList.toggle('on',!id&&(scene==='hunt'||scene==='tutorial'));}
function resetGun(res){chamber=1; mag=4; reserve=res; bolt=-1; boltDelay=0; reloadT=-1; kick=0; breath=1; gasp=0; ads=0; rightHeld=false; aimLock=false; touchAim=false; spent=false; holes=[]; shells=[]; smoke=[]; splats=[]; drops=[]; feathers=[]; msg=null;}
function goTitle(){ kc=null; splats=[]; drops=[]; feathers=[];
  scene='title'; paused=false; month=5; buildScenery(); target=null; animals=[]; for(let i=0;i<5;i++) spawn(true,true);
  if(hunter){$('bCont').hidden=false; $('bCont').textContent='Weiter als '+hunter.name;} else $('bCont').hidden=true;
  show('titleScr'); $('bNew').focus({preventScroll:true});
}
function renderOpts(){
  document.querySelectorAll('#createScr .opt').forEach(box=>{
    const k=box.dataset.k; box.innerHTML='';
    for(const o of OPTS[k]){ const b=document.createElement('button'); b.type='button'; b.className='chip'+(o.sw?' sw':''); if(o.sw){b.style.background=o.sw; b.title=o.label; b.setAttribute('aria-label',o.label);} else b.textContent=o.label;
      b.setAttribute('aria-pressed',String(draft[k]===o.v)); b.onclick=()=>{draft[k]=o.v; renderOpts();}; box.appendChild(b); }
  });
  portrait($('pvCan'),look(draft));
}
function goCreate(){ scene='create'; show('createScr'); $('createPanel').hidden=false; $('cardPanel').hidden=true; $('hName').value=draft.name; renderOpts(); }
function issueCard(){
  draft.name=($('hName').value||'').trim().slice(0,18)||'Jakob';
  if(!draft.nr) draft.nr='JK-'+String(Math.floor(10000+Math.random()*89999));
  hunter={...draft}; saveHunter();
  $('createPanel').hidden=true; $('cardPanel').hidden=false;
  portrait($('kCan'),look(hunter)); $('kName').textContent=hunter.name; $('kNr').textContent='Nr. '+hunter.nr+' · ausgestellt '+new Date().toLocaleDateString('de-DE');
}
function goTutorial(){
  scene='tutorial'; paused=false; buildScenery(); animals=[]; target=makeTarget(); camX=target.x-W/2; resetGun(8);
  tut={step:0,adsT:0,breathT:0,shots:0,rings:[],reloaded:false,pending:0};
  show(null); showStep();
}
function renderCal(ul,m){
  ul.innerHTML=''; const order=Object.keys(SP).sort((a,b)=>{const r={open:0,closed:1,protected:2}; return r[status(a,m)]-r[status(b,m)];});
  for(const k of order){const st=status(k,m), li=document.createElement('li');
    li.innerHTML='<span>'+SP[k].name+'</span><span class="pill '+(st==='open'?'ok':st==='closed'?'warn':'bad')+'">'+(st==='open'?'offen · '+SP[k].pts+' P':st==='closed'?'Schonzeit':'geschützt')+'</span>'; ul.appendChild(li);}
}
function chips(id,items,cur,set){ const box=$(id); box.innerHTML='';
  items.forEach(([v,label,locked])=>{const b=document.createElement('button'); b.type='button'; b.className='chip'; b.textContent=label; b.setAttribute('aria-pressed',String(v===cur)); if(locked){b.disabled=true;} else b.onclick=()=>{set(v); renderBrief();}; box.appendChild(b);}); }
function renderBrief(){
  chips('reviers',Object.keys(REV).map(k=>[k,REV[k].name]),revier,v=>{revier=v; rollWeather(); buildScenery();});
  chips('tods',Object.keys(TOD).map(k=>[k,TOD[k].name]),tod,v=>{tod=v; buildScenery();});
  if(revier==='alm') mode='pirsch';
  const lv=levelOf(prof.xp);
  chips('rifles',Object.keys(RIFLES).map(k=>[k,RIFLES[k].name+(RIFLES[k].lv>lv?' · ab Stufe '+RIFLES[k].lv:''),RIFLES[k].lv>lv]),prof.equip.rifle,v=>{prof.equip.rifle=v; saveProf();});
  chips('scopes',Object.keys(SCOPES).map(k=>[k,SCOPES[k].name+(SCOPES[k].lv>lv?' · ab Stufe '+SCOPES[k].lv:''),SCOPES[k].lv>lv]),prof.equip.scope,v=>{prof.equip.scope=v; saveProf();});
  $('lvLine').textContent='Stufe '+lv+' · '+prof.xp+' EP'+(LVXP[lv]?' · nächste Stufe bei '+LVXP[lv]:'')+(hasStick()?' · Zielstock dabei':'');
  chips('modes',revier==='alm'?[['pirsch','Pirsch']]:[['pirsch','Pirsch'],['hochsitz','Hochsitz']],mode,v=>{mode=v;});
  chips('months',MONTHS.map((m,i)=>[i,m]),month,v=>{month=v; rollWeather(); buildScenery();});
  const open=Object.keys(SP).filter(k=>status(k)==='open'&&(REV[revier].w[k]??1)>0).map(k=>SP[k].name);
  const wtxt={klar:'klare Sicht',nebel:'Nebel – Ansprechen dauert länger',regen:'Regen – das Wild hört dich schlechter',schnee:'Schneefall – Fährten im Schnee'}[weather];
  $('briefSay').innerHTML='<b>Michael:</b> '+esc(REV[revier].desc)+' Im '+MONTHS[month]+' ist hier frei: '+(open.length?open.join(', '):'heuer nichts')+'. Wetter: '+wtxt+', Wind '+Math.round(wind.str*6)+' m/s von '+(wind.dir>0?'links':'rechts')+'.'+(mode==='hochsitz'?' Vom Hochsitz bist du ruhig aufgelegt und das Wild merkt dich kaum, aber du siehst nur einen Ausschnitt.':' Beim Pirschen gegen den Wind gehen und ducken (C), sonst hört oder wittert dich das Wild.')+(tod==='mittag'?' Zu Mittag ist wenig los, das Wild liegt im Einstand.':tod==='abend'?' Am Abend zieht das Wild aus, aber das Licht wird knapp.':' Am Morgen ist das Wild noch unterwegs.');
  $('calHead').textContent='Jagdkalender · '+MONTHS[month]; renderCal($('cal'),month);
}
function goBrief(){ rollWeather(); scene='brief'; paused=false; target=null; animals=[]; buildScenery(); renderBrief(); show('briefScr'); portrait($('bCan'),MICHAEL); }
function goHunt(){
  ensureAudio(); if(scene!=='brief') rollWeather(); scene='hunt'; paused=false; buildScenery(); target=null; animals=[]; camX=(WORLD-W)/2; noise=0; touchDuck=false; resetGun(20); zoom=clamp(zoom,scope().z[0],scope().z[1]);
  score=0; timeLeft=150; log=[]; spawnT=1; for(let i=0;i<3;i++) spawn(false,true);
  show(null); say('Michael: „Langsam und leise. Erst ansprechen, dann schießen.“','#ede8da',3.5);
}
let lastGain=null;
function bookHunt(){
  const date=new Date().toISOString().slice(0,10), lv0=levelOf(prof.xp), got=[];
  for(const l of log){ if(!l.a||l.a.state!=='dead'&&l.a.state!=='fall') continue; if(l.booked) continue; l.booked=true;
    const e={sp:l.sp,date,revier,month,tod,shot:shotName(l.organ),st:l.st,pts:l.pts,...(l.st==='open'?makeTrophy(l.sp):{})}; prof.book.unshift(e); if(l.st==='open') got.push(e); }
  const clean=log.filter(l=>l.st==='open'&&l.vital).length, gain=Math.max(0,score)+clean*10;
  prof.xp+=gain; prof.best.push({name:hunter?hunter.name:'',score,revier,date}); prof.best.sort((a,b)=>b.score-a.score); prof.best=prof.best.slice(0,10);
  if(prof.book.length>300) prof.book.length=300; saveProf();
  const lv1=levelOf(prof.xp), unl=[...Object.values(RIFLES),...Object.values(SCOPES)].filter(x=>x.lv>lv0&&x.lv<=lv1).map(x=>x.name);
  if(lv0<2&&lv1>=2) unl.push('Zielstock (geduckt ruhiger)');
  lastGain={gain,got,lv0,lv1,unl};
}
function progressHtml(){
  const g=lastGain; if(!g) return ''; const lv=levelOf(prof.xp), lo=LVXP[lv-1], hi=LVXP[lv]??LVXP[lv-1]+600, pct=Math.min(100,Math.round((prof.xp-lo)/(hi-lo)*100));
  const tr=g.got.map(e=>'<li>'+SP[e.sp].name+' · '+e.shot+(e.cic?' · '+e.cic+' CIC'+(e.ends?' · '+e.ends+'-Ender':'')+(e.medal?' · <b class="m-'+e.medal+'">'+e.medal[0].toUpperCase()+e.medal.slice(1)+'</b>':''):'')+' · '+e.kg+' kg</li>').join('');
  return (tr?'<span class="lab" style="color:var(--brass)">Neu im Abschussbuch</span><ul>'+tr+'</ul>':'')+
    '<div class="xp"><span>Stufe '+lv+'</span><div class="xpbar"><i style="width:'+pct+'%"></i></div><span>+'+g.gain+' EP</span></div>'+
    (g.lv1>g.lv0?'<p style="color:var(--ok)"><b>Stufe '+g.lv1+' erreicht!</b>'+(g.unl.length?' Neu: '+g.unl.join(', ')+'.':'')+'</p>':'');
}
function endHunt(){ kc=null; bookHunt();
  scene='result'; rightHeld=false; aimLock=false; ads=0;
  const ok=log.filter(l=>l.st==='open'), cl=log.filter(l=>l.st==='closed'), pr=log.filter(l=>l.st==='protected'), wound=ok.filter(l=>!l.vital);
  const n=esc(hunter.name);
  const verdict=pr.length?'So geht das nicht, '+n+'. Geschützte Tiere schießt man nicht. Da wäre die Jagdkarte weg.'
    :cl.length?'Schau beim nächsten Mal genauer in den Jagdkalender. Schonzeit ist Schonzeit.'
    :wound.length?'Ordentlich, aber üb die Blattschüsse. Ein Tier soll nicht leiden.'
    :ok.length?'Waidmannsheil, '+n+'! Saubere Arbeit, so jagt man.':'Heute war nichts. Auch das gehört zur Jagd.';
  const li=a=>a.map(l=>'<li>'+SP[l.sp].name+(l.st==='open'?(l.vital?' · Blattschuss':' · Weidwund'):'')+' ('+(l.pts>0?'+':'')+l.pts+')</li>').join('');
  $('resPanel').innerHTML='<div class="eyebrow">Strecke · '+REV[revier].name+' · '+MONTHS[month]+' · '+TOD[tod].name+'</div><h2>Jagd vorbei</h2><div class="score">'+score+' Punkte</div>'+
    '<div class="mrow" style="margin-top:1em"><canvas id="rCan" width="160" height="160"></canvas><div class="say"><b>Michael:</b> '+verdict+'</div></div>'+
    (ok.length?'<span class="lab" style="color:var(--ok)">Waidgerecht</span><ul>'+li(ok)+'</ul>':'')+
    (cl.length?'<span class="lab" style="color:var(--warn)">In der Schonzeit</span><ul>'+li(cl)+'</ul>':'')+
    (pr.length?'<span class="lab" style="color:var(--bad)">Geschützte Arten</span><ul>'+li(pr)+'</ul>':'')+
    progressHtml()+
    '<div style="display:flex;gap:.5em;flex-wrap:wrap"><button class="btn primary" id="bAgain">Neue Jagd</button><button class="btn" id="bTro2">Trophäenraum</button><button class="btn" id="bTitle3">Titel</button></div>';
  portrait($('rCan'),MICHAEL); show('resultScr'); $('bTro2').onclick=()=>goTrophies('tro');
  $('bAgain').onclick=goBrief; $('bTitle3').onclick=goTitle;
}
function togglePause(){
  if(scene!=='hunt') return; paused=!paused;
  if(paused){$('bKc').textContent='Kugel-Kamera: '+(killcamOn?'an':'aus'); rightHeld=false; aimLock=false; $('calTitle').textContent='Jagdkalender · '+MONTHS[month]; renderCal($('cal2'),month); show('calScr');}
  else show(null);
}

// ---------- update ----------
function update(dt){
  t+=dt; updateWeather(dt);
  if(paused) return;
  if(kc){ updateKillcam(dt); return; }
  const active=scene==='hunt'||scene==='tutorial';
  // camera
  if(scene==='title'||scene==='brief'||scene==='create'||scene==='result') camX=clamp((WORLD-W)/2+Math.sin(t*.04)*600,0,WORLD-W);
  if(active){
    let pan=0; if(keys.a||keys.arrowleft) pan-=1; if(keys.d||keys.arrowright) pan+=1;
    if((inside&&!touchAim)||touchDrag){const e=80; if(aim.x<e) pan-=(e-aim.x)/e; if(aim.x>W-e) pan+=(aim.x-(W-e))/e;}
    crouch=mode==='pirsch'&&(keys.c||keys.shift||touchDuck);
    const lo=mode==='hochsitz'?Math.max(0,HS_C-W/2-380):0, hi=mode==='hochsitz'?Math.min(WORLD-W,HS_C-W/2+380):WORLD-W;
    camX=clamp(camX+pan*650*dt*(ads>.6?.3:1)*(crouch?.45:1)*(mode==='hochsitz'?.6:1),lo,hi);
    // Geräusch: Bewegung beim Pirschen, ducken = leiser, Hochsitz = fast lautlos
    const nT=Math.min(1,Math.abs(pan))*(mode==='hochsitz'?.12:crouch?.28:1)+(bolt>=0||reloadT>=0?.18:0);
    noise+=(nT-noise)*Math.min(1,dt*(nT>noise?6:2));
  }
  // gun state
  if(kick>0) kick=Math.max(0,kick-dt*3.2); if(flash>0) flash=Math.max(0,flash-dt*7);
  if(boltDelay>0){boltDelay-=dt; if(boltDelay<=0){boltDelay=0; if(mag>0){bolt=0; sfx.bolt();} else if(active) say('Magazin leer – R zum Nachladen','#e5aa45');}}
  if(bolt>=0){const pv=bolt; bolt+=dt/.95; if(pv<.42&&bolt>=.42&&spent){ejectShell(); spent=false;} if(bolt>=1){bolt=-1; if(mag>0&&!chamber){mag--; chamber=1;}}}
  if(reloadT>=0){reloadT+=dt/2; if(reloadT>=1){reloadT=-1; const take=Math.min(4-mag,reserve); mag+=take; reserve-=take; if(tut) tut.reloaded=true; if(!chamber&&mag>0){bolt=0; sfx.bolt();}}}
  const wantAim=rightHeld||aimLock;
  const adsTarget=!active?0:reloadT>=0?(wantAim?.34:0):(wantAim?1:0);
  ads+=(adsTarget-ads)*Math.min(1,dt*(adsTarget>ads?7:10));
  // breath
  const holding=breathKey&&ads>.6&&gasp<=0;
  if(holding){breath-=dt/4.5; hbT-=dt; if(hbT<=0){sfx.heart(); hbT=.7;} if(breath<=0){breath=0; gasp=2.5; say('Luft ausgegangen! Kurz durchatmen.','#e5aa45',1.8);}}
  else {if(gasp>0) gasp-=dt; breath=Math.min(1,breath+dt/(gasp>0?7:2.6));}
  const ampT=holding?.16:gasp>0?3.2:1; swayA+=(ampT-swayA)*Math.min(1,dt*3.5);
  // animals
  if(scene==='hunt'){ timeLeft-=dt; if(timeLeft<=0){timeLeft=0; endHunt(); return;}
    spawnT-=dt; if(spawnT<=0&&animals.filter(a=>a.state!=='dead').length<8){spawn(false,false); spawnT=(1.4+Math.random()*2)*TOD[tod].spawn;} }
  if(scene==='title'&&animals.filter(a=>a.state!=='dead').length<5&&Math.random()<dt) spawn(true,false);
  for(const a of animals){
    a.t+=dt;
    if(a.state==='walk'||a.state==='flee'||a.state==='fly'){ a.x+=a.dir*a.speed*(a.bird?1:a.s)*dt; a.phase+=dt*(a.state==='flee'?14:a.bird?3:6); }
    if(a.bird&&a.state==='flee') a.y+=a.vy*dt;
    if(a.hitT!==undefined) a.hitT+=dt;
    if(scene==='hunt'&&!a.wounded&&(a.state==='walk'||a.state==='graze'||a.state==='alert'||a.state==='fly')){
      const hx=camX+W/2, d=Math.abs(a.x-hx), prox=clamp(1-d/950,0,1), down=Math.sign(a.x-hx)===wind.dir;
      const heard=noise*prox*(.5+(a.s||1)*.6)*(mode==='hochsitz'?.35:1)*(weather==='regen'?.5:1);
      const scent=down&&d<1150&&!a.bird?wind.str*Math.sqrt(prox+.05)*.55*(mode==='hochsitz'?.15:1):0;
      a.aware=clamp((a.aware||0)+(heard*1.0+scent*.6-.18)*dt,0,1.4);
      if(!a.bird){ if(a.aware>.5&&a.state!=='alert'){a.prevState=a.state; a.state='alert';} else if(a.aware<.28&&a.state==='alert'){a.state='graze'; a.next=1+Math.random()*2;} }
      if(a.aware>1){ a.state='flee'; a.dir=a.x<hx?-1:1; a.speed=SP[a.sp].speed*(a.bird?1.8:3.2); if(a.bird) a.vy=-70;
        if(a.x>camX-100&&a.x<camX+W+100) say(scent>heard*.6?'Wind! '+SP[a.sp].name+' hat dich gewittert.':'Zu laut – '+SP[a.sp].name+' flüchtet.','#e5aa45',2.4); }
    }
    if(a.wounded>0&&a.wound){ a.spurt-=dt; const wx2=a.x+a.dir*a.wound.x*a.s, wy2=a.y+a.wound.y*a.s;
      if(a.spurt<=0){ a.spurt=.38+Math.random()*.12; // pulsierender Blutstrahl im Herzschlag
        for(let i=0;i<12;i++) drops.push({x:wx2,y:wy2,vx:-a.dir*(70+Math.random()*190)+a.dir*a.speed*a.s*.35,vy:-(60+Math.random()*210),gy:a.y-2+Math.random()*8,s:a.s*(.7+Math.random()*1.1)}); }
      if(Math.random()<dt*40) drops.push({x:wx2,y:wy2,vx:a.dir*a.speed*a.s*.3,vy:10,gy:a.y+Math.random()*4,s:a.s*.8}); }
    if(a.wounded>0){a.wounded-=dt; a.bleed=(a.bleed||0)-dt; if(a.bleed<=0){a.bleed=.04; splats.push({x:a.x-a.dir*SP[a.sp].w*.1*a.s+(Math.random()-.5)*8,y:a.y+(Math.random()-.5)*5,r:(2+Math.random()*3.5)*a.s,t:30}); if(Math.random()<.5&&a.wound) drops.push({x:a.x+a.dir*a.wound.x*a.s,y:a.y+a.wound.y*a.s,vx:(Math.random()-.5)*40,vy:0,gy:a.y+Math.random()*4,s:a.s});}
      if(a.wounded<=0){a.state='dead'; a.t=0; a.vitalHit=false;}}
    if(a.state==='walk'&&!a.bird){a.next-=dt; if(a.next<=0){a.state='graze'; a.next=1.5+Math.random()*2.5;}}
    else if(a.state==='graze'){a.next-=dt; if(a.next<=0){a.state='walk'; a.next=2+Math.random()*4; if(Math.random()<.25) a.dir*=-1;}}
    if(a.state==='fall'){a.vy+=900*dt; a.y+=a.vy*dt; a.phase+=dt*3; if(a.y>=a.groundY){a.y=a.groundY; a.state='dead'; a.t=0;}}
  }
  for(const a of animals) if(a.wounded>0&&!(a.x>-260&&a.x<WORLD+260)) say('Michael: „Krank abgegangen – das wird eine Nachsuche.“','#f0b84a',3);
  animals=animals.filter(a=>a.state==='dead'||(a.x>-260&&a.x<WORLD+260&&a.y>-100));
  holes.forEach(h=>h.t-=dt); holes=holes.filter(h=>h.t>0);
  for(const d of drops){ d.vy+=900*dt; d.x+=d.vx*dt; d.y+=d.vy*dt; if(d.vy>0&&d.y>=d.gy){ d.dead=true; if(!d.dirt) splats.push({x:d.x,y:d.gy,r:(1+Math.random()*2)*d.s,t:30}); } } drops=drops.filter(d=>!d.dead);
  for(const f of feathers){ f.vx*=Math.pow(.25,dt); f.vy=f.vy*Math.pow(.3,dt)+40*dt; f.x+=(f.vx+Math.sin(f.t*4+f.r)*18)*dt; f.y+=f.vy*dt; f.r+=f.vr*dt; f.t-=dt; } feathers=feathers.filter(f=>f.t>0);
  if(splats.length>400) splats.splice(0,splats.length-400);
  shells.forEach(s=>{s.vy+=1300*dt; s.x+=s.vx*dt; s.y+=s.vy*dt; s.r+=s.vr*dt; s.t-=dt;}); shells=shells.filter(s=>s.t>0&&s.y<H+40);
  smoke.forEach(s=>{s.t-=dt; s.x+=(s.vx||0)*dt; s.y+=(s.vy||-30)*dt; if(s.vx) s.vx*=Math.pow(.2,dt);}); smoke=smoke.filter(s=>s.t>0);
  if(tracer){tracer.t-=dt; if(tracer.t<=0) tracer=null;} if(ring>0) ring=Math.max(0,ring-dt*2.5);
  if(msg){msg.t-=dt; if(msg.t<=0) msg=null;}
  // identification
  let tgt=null; if(ads>.8&&scene==='hunt'){const s=swayOff(); tgt=animalAt(aim.x+s.x+camX,aim.y+s.y);}
  if(tgt&&tgt===idTarget) idT+=dt; else {idTarget=tgt; idT=0;}
  // tutorial progress
  if(scene==='tutorial'&&tut){
    if(ads>.9) tut.adsT+=dt; if(holding) tut.breathT+=dt;
    const st=STEPS[tut.step];
    if(st.done&&st.done()){ tut.pending+=dt; if(tut.pending>1.1) nextStep(); }
  }
}

// ---------- draw ----------
function cartridge(x,y,s,full){ c.fillStyle=full?'#d4a64c':'rgba(255,255,255,.14)'; c.fillRect(x,y+6*s,8*s,18*s); c.fillStyle=full?'#b07a4a':'rgba(255,255,255,.1)'; c.beginPath(); c.moveTo(x,y+6*s); c.lineTo(x+4*s,y); c.lineTo(x+8*s,y+6*s); c.fill(); }
function plate(x,y,w,h){c.fillStyle='rgba(14,20,15,.72)'; c.beginPath(); c.roundRect?c.roundRect(x,y,w,h,8):c.rect(x,y,w,h); c.fill();}
let hunterPortrait=null;
function drawScope(){
  const e=clamp((ads-.5)/.5,0,1), kk=kick*kick, R=Math.min(W,H)*.44*(.72+.28*e)*(1-.08*kk), Z=1+(zoom-1)*e, s=swayOff(), cx=aim.x+Math.sin(kick*9)*14*kick, cy=aim.y-kk*120+Math.sin(kick*12)*10*kick;
  c.save(); c.beginPath(); c.arc(cx,cy,R,0,Math.PI*2); c.clip();
  c.translate(cx,cy); c.scale(Z,Z); c.translate(-(cx+s.x),-(cy+s.y));
  if(kick>.3) c.filter='blur('+(kick*3).toFixed(1)+'px)';
  drawWorld(false); c.filter='none'; c.restore();
  const lg=c.createRadialGradient(cx,cy,R*.78,cx,cy,R); lg.addColorStop(0,'rgba(0,0,0,0)'); lg.addColorStop(1,'rgba(0,0,0,.9)'); c.fillStyle=lg; c.beginPath(); c.arc(cx,cy,R,0,Math.PI*2); c.fill();
  c.fillStyle='rgba(120,170,220,.05)'; c.beginPath(); c.arc(cx-R*.3,cy-R*.35,R*.5,0,Math.PI*2); c.fill();
  c.fillStyle='#030403'; c.beginPath(); c.rect(-10,-10,W+20,H+20); c.arc(cx,cy,R,0,Math.PI*2,true); c.fill('evenodd');
  // reticle (Absehen 4)
  { const pw=6, inner=R*.22, tip=R*.06, X0=Math.round(cx)+.5, Y0=Math.round(cy)+.5; c.fillStyle='#050505';
    // Balken mit spitz zulaufendem Ende (Absehen 4)
    c.beginPath(); c.moveTo(cx-R,cy-pw/2); c.lineTo(cx-inner-tip,cy-pw/2); c.lineTo(cx-inner,cy); c.lineTo(cx-inner-tip,cy+pw/2); c.lineTo(cx-R,cy+pw/2); c.fill();
    c.beginPath(); c.moveTo(cx+R,cy-pw/2); c.lineTo(cx+inner+tip,cy-pw/2); c.lineTo(cx+inner,cy); c.lineTo(cx+inner+tip,cy+pw/2); c.lineTo(cx+R,cy+pw/2); c.fill();
    c.beginPath(); c.moveTo(cx-pw/2,cy+R); c.lineTo(cx-pw/2,cy+inner+tip); c.lineTo(cx,cy+inner); c.lineTo(cx+pw/2,cy+inner+tip); c.lineTo(cx+pw/2,cy+R); c.fill();
    c.strokeStyle='#050505'; c.lineWidth=1; c.beginPath(); c.moveTo(cx-inner,Y0); c.lineTo(cx+inner,Y0); c.moveTo(X0,cy-R); c.lineTo(X0,cy+inner); c.stroke();
    // Leuchtpunkt
    const lg=c.createRadialGradient(cx,cy,0,cx,cy,9); lg.addColorStop(0,'rgba(255,70,50,.85)'); lg.addColorStop(1,'rgba(255,40,30,0)'); c.fillStyle=lg; c.beginPath(); c.arc(cx,cy,9,0,Math.PI*2); c.fill();
    c.fillStyle=scope().lit?'#ff8a70':'#ff5a44'; c.beginPath(); c.arc(cx,cy,scope().lit?2.4:1.8,0,Math.PI*2); c.fill();
    // Linsenrand: leichte Farbsäume
    c.lineWidth=3; c.strokeStyle='rgba(90,150,255,.18)'; c.beginPath(); c.arc(cx,cy,R-2,0,Math.PI*2); c.stroke(); c.strokeStyle='rgba(255,150,60,.14)'; c.beginPath(); c.arc(cx,cy,R-5,0,Math.PI*2); c.stroke(); }
  // labels
  c.textAlign='center'; c.font='600 15px Barlow, system-ui, sans-serif'; c.fillStyle='rgba(235,230,215,.75)';
  c.fillText(zoom.toFixed(1).replace('.',',')+'×',cx+R*.72,cy+R*.62);
  if(scene==='hunt'&&idTarget){
    const d=idTarget.bird?idTarget.dist:distM(idTarget.y);
    c.fillText('≈ '+d+' m',cx-R*.72,cy+R*.62);
    if(idT>(weather==='nebel'?1.1:tod==='abend'?(scope().lit?.45:.7):.4)){const st=status(idTarget.sp), col=st==='open'?'#a4e38c':st==='closed'?'#f0b84a':'#ff7a64';
      const txt=SP[idTarget.sp].name+(st==='open'?' · frei':st==='closed'?' · Schonzeit':' · geschützt')+(idTarget.state==='alert'?' · sichert!':'');
      c.font='700 22px "Barlow Condensed", system-ui, sans-serif'; const tw=c.measureText(txt).width;
      c.fillStyle='rgba(0,0,0,.6)'; c.fillRect(cx-tw/2-12,cy-R*.62-22,tw+24,32); c.fillStyle=col; c.fillText(txt,cx,cy-R*.62);}
    else {c.fillStyle='rgba(235,230,215,.6)'; c.fillText('ansprechen …',cx,cy-R*.62);}
  }
  if(scene==='tutorial') {c.fillText('≈ 100 m',cx-R*.72,cy+R*.62);}
}
let hudS=1;
function drawHUD(){ c.save(); c.scale(hudS,hudS); drawHUDIn(W/hudS,H/hudS); c.restore(); }
function drawHUDIn(W,H){
  if(!(scene==='hunt'||scene==='tutorial')) return;
  c.textAlign='left';
  // top-left
  const narrow=W<1000; plate(18,18,narrow?Math.min(300,W-250):388,narrow?92:70);
  if(hunterPortrait) c.drawImage(hunterPortrait,26,26,54,54);
  c.font='700 24px "Barlow Condensed", system-ui, sans-serif'; c.fillStyle='#ede8da'; c.fillText(hunter?hunter.name:'',92,48);
  c.font='600 15px Barlow, system-ui, sans-serif'; c.fillStyle='#a8b0a0';
  const tm=Math.floor(timeLeft/60)+':'+String(Math.floor(timeLeft%60)).padStart(2,'0');
  if(scene!=='hunt') c.fillText('Schießstand · 100 m',92,72);
  else if(narrow){ c.fillText(REV[revier].name+' · '+TOD[tod].name,92,70); c.fillText(MONTHS[month]+' · '+tm,92,90); }
  else c.fillText(REV[revier].name+' · '+MONTHS[month]+' · '+TOD[tod].name+' · '+tm,92,72);
  // top-right
  plate(W-218,18,200,70); c.textAlign='right';
  if(scene==='hunt'){ c.font='800 40px "Barlow Condensed", system-ui, sans-serif'; c.fillStyle='#d6a64a'; c.fillText(String(score),W-34,68); c.font='600 13px Barlow, system-ui, sans-serif'; c.fillStyle='#a8b0a0'; c.fillText('PUNKTE',W-34,36); }
  else { c.font='600 13px Barlow, system-ui, sans-serif'; c.fillStyle='#a8b0a0'; c.fillText('RINGE',W-34,36); c.font='700 24px "Barlow Condensed", system-ui, sans-serif'; c.fillStyle='#d6a64a'; c.fillText(tut&&tut.rings.length?tut.rings.join(' · '):'–',W-34,68); }
  if(scene==='hunt'){ plate(W-218,96,200,40); c.font='600 15px Barlow, system-ui, sans-serif'; c.fillStyle='#ede8da'; c.textAlign='left'; c.fillText(WXN[weather],W-204,122);
    c.textAlign='right'; c.fillText(Math.round(wind.str*6)+' m/s',W-62,122);
    c.save(); c.translate(W-44,117); c.scale(wind.dir,1); c.strokeStyle='#d6a64a'; c.fillStyle='#d6a64a'; c.lineWidth=2.5; c.beginPath(); c.moveTo(-10,0); c.lineTo(6,0); c.stroke(); c.beginPath(); c.moveTo(11,0); c.lineTo(3,-6); c.lineTo(3,6); c.fill(); c.restore();
    if(!coarse){ c.font='600 13px Barlow, system-ui, sans-serif'; c.fillStyle='rgba(235,230,215,.55)'; c.fillText('J = Jagdkalender',W-24,154); } }
  // breath bar & ammo (bottom), hidden behind dialog in tutorial -> move up
  const by=H-74;
  if(scene==='hunt'){ plate(18,by-50,240,42); c.textAlign='left'; c.font='600 13px Barlow, system-ui, sans-serif'; c.fillStyle='#a8b0a0';
    c.fillText(mode==='hochsitz'?'HOCHSITZ · aufgelegt':crouch?'GEDUCKT · leise':coarse?'STEHEND':'STEHEND · C = ducken',32,by-32);
    c.fillStyle='rgba(255,255,255,.12)'; c.fillRect(32,by-24,210,7); c.fillStyle=noise>.6?'#e3604c':noise>.3?'#e5aa45':'#88c672'; c.fillRect(32,by-24,210*Math.min(1,noise),7); }
  c.textAlign='left'; plate(18,by,240,56);
  c.font='600 13px Barlow, system-ui, sans-serif'; c.fillStyle=gasp>0?'#e3604c':'#a8b0a0'; c.fillText(gasp>0?'ATEM · KEUCHT':breathKey&&ads>.6?'ATEM · ANGEHALTEN':'ATEM',32,by+22);
  c.fillStyle='rgba(255,255,255,.12)'; c.fillRect(32,by+32,210,10);
  c.fillStyle=gasp>0?'#e3604c':breath<.3?'#e5aa45':'#88c672'; c.fillRect(32,by+32,210*breath,10);
  plate(W-258,by,240,56);
  cartridge(W-244,by+14,1.3,!!chamber); c.fillStyle='rgba(255,255,255,.25)'; c.fillRect(W-226,by+12,1,32);
  for(let i=0;i<4;i++) cartridge(W-214+i*16,by+16,1.1,i<mag);
  c.textAlign='right'; c.font='600 14px Barlow, system-ui, sans-serif'; c.fillStyle='#ede8da';
  c.fillText(reloadT>=0?'lädt nach …':bolt>=0||boltDelay>0?'repetiert …':'+'+reserve,W-32,by+34);
  // message
  if(msg){ c.textAlign='center'; c.font='700 24px "Barlow Condensed", system-ui, sans-serif'; const tw=c.measureText(msg.text).width; const my=coarse?H*.3:H-120;
    c.globalAlpha=Math.min(1,msg.t*2); plate(W/2-tw/2-18,my-30,tw+36,42); c.fillStyle=msg.col; c.fillText(msg.text,W/2,my); c.globalAlpha=1; }
}
function draw(){
  c.setTransform(1,0,0,1,0,0);
  if(kc){ drawKillcam(); return; }
  const active=scene==='hunt'||scene==='tutorial';
  let shx=0,shy=0; if(kick>.35){const m=ads<.6?18:10; shx=(Math.random()-.5)*m*kick; shy=(Math.random()-.5)*m*kick;}
  c.save(); c.translate(shx,shy);
  if(active&&ads>=.5){ drawScope(); }
  else {
    drawWorld(true);
    if(active){ if(mode==='hochsitz'&&scene==='hunt') drawRail(); drawRifle();
      if(inside||touchAim){ const x=Math.round(aim.x)+.5, y=Math.round(aim.y)+.5, g=9+kick*10, L=9;
        const ticks=()=>{c.beginPath(); c.moveTo(x-g-L,y); c.lineTo(x-g,y); c.moveTo(x+g,y); c.lineTo(x+g+L,y); c.moveTo(x,y-g-L); c.lineTo(x,y-g); c.moveTo(x,y+g); c.lineTo(x,y+g+L); c.stroke();};
        c.lineCap='round'; c.strokeStyle='rgba(0,0,0,.55)'; c.lineWidth=4; ticks(); c.strokeStyle='rgba(255,255,255,.95)'; c.lineWidth=2; ticks();
        c.fillStyle='rgba(0,0,0,.55)'; c.beginPath(); c.arc(x,y,3,0,Math.PI*2); c.fill(); c.fillStyle='#fff'; c.beginPath(); c.arc(x,y,1.6,0,Math.PI*2); c.fill();
        c.strokeStyle='rgba(255,255,255,.18)'; c.lineWidth=1; c.beginPath(); c.arc(x,y,16,0,Math.PI*2); c.stroke(); }
    }
  }
  c.restore();
  drawWeather(active&&ads>=.5);
  // shells & smoke
  for(const s of shells){ c.save(); c.translate(s.x,s.y); c.rotate(s.r); c.fillStyle='#d9a94e'; c.fillRect(-9,-3,18,6); c.fillStyle='#8c6a2c'; c.fillRect(7,-3,2,6); c.restore(); }
  for(const s of smoke){ const age=Math.max(0,1.6-s.t), r=(26+age*70)*(s.sz||1); const g=c.createRadialGradient(s.x,s.y,0,s.x,s.y,r); g.addColorStop(0,'rgba(232,228,218,'+Math.min(.45,s.t*.3)+')'); g.addColorStop(1,'rgba(232,228,218,0)'); c.fillStyle=g; c.fillRect(s.x-r,s.y-r,r*2,r*2); }
  if(tracer&&ads<.5){ const k=tracer.t/.14; c.strokeStyle='rgba(255,235,190,'+(k*.8)+')'; c.lineWidth=2; c.beginPath(); c.moveTo(tracer.x0+(tracer.x1-tracer.x0)*(1-k)*.6,tracer.y0+(tracer.y1-tracer.y0)*(1-k)*.6); c.lineTo(tracer.x1,tracer.y1); c.stroke(); }
  if(ring>0){ const rr=(1-ring)*W*.55; c.strokeStyle='rgba(255,255,255,'+(ring*.18)+')'; c.lineWidth=6*ring; c.beginPath(); c.arc(ads>=.5?aim.x:toScreen(-560,-5).x,ads>=.5?H:toScreen(-560,-5).y,rr,0,Math.PI*2); c.stroke(); }
  if(flash>0&&ads>=.5){ c.fillStyle='rgba(255,236,200,'+(flash*.3)+')'; c.fillRect(0,0,W,H); const g=c.createRadialGradient(aim.x,H+60,10,aim.x,H+60,H*.7); g.addColorStop(0,'rgba(255,170,70,'+(flash*.75)+')'); g.addColorStop(1,'rgba(255,140,50,0)'); c.fillStyle=g; c.fillRect(0,0,W,H); }
  c.drawImage(L.vig,0,0);
  if(gasp>0&&active){ c.fillStyle='rgba(120,0,0,'+(.12*Math.abs(Math.sin(t*5)))+')'; c.fillRect(0,0,W,H); }
  drawHUD();
}
function frame(ts){ const dt=Math.min(.05,(ts-lastT)/1000||0); lastT=ts; update(dt); draw(); requestAnimationFrame(frame); }

// ---------- input ----------
const cv=$('cv'); c=cv.getContext('2d');
// Spielfeld füllt den Bildschirm: Seitenverhältnis 0,85 (fast quadratisch, Fold aufgeklappt) bis 2,4 (Fold-Außendisplay quer)
const coarse=matchMedia('(pointer:coarse)').matches;
function fitStage(){
  const vv=window.visualViewport, vw=vv?vv.width:innerWidth, vh=vv?vv.height:innerHeight;
  const cs=getComputedStyle(document.body), aw=vw-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight), ah=vh-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  const ar=clamp(aw/ah,.85,2.4); let w=aw, h=w/ar; if(h>ah){h=ah; w=h*ar;}
  const st=$('stage'); st.style.width=Math.floor(w)+'px'; st.style.height=Math.floor(h)+'px';
  hudS=clamp(600/h,1,1.7); // kleine Bildschirme: Anzeigen größer
  const nW=Math.round(H*ar/2)*2;
  if(nW!==W){ W=nW; cv.width=W; kcSil=null; kcBones=null; buildScenery(true); camX=clamp(camX,0,WORLD-W); if(target) target.x=camX+W/2; }
}
addEventListener('resize',fitStage); addEventListener('orientationchange',()=>setTimeout(fitStage,150)); if(window.visualViewport) visualViewport.addEventListener('resize',fitStage);
document.addEventListener('fullscreenchange',()=>setTimeout(fitStage,100));
function toCanvas(e){const r=cv.getBoundingClientRect(); return {x:(e.clientX-r.left)/r.width*W, y:(e.clientY-r.top)/r.height*H};}
cv.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'){ // Handy: Finger ziehen bewegt das Fadenkreuz relativ, damit der Finger das Wild nicht verdeckt
    if(tps.has(e.pointerId)) tps.set(e.pointerId,toCanvas(e));
    if(tps.size===2&&pinch0){ const [a,b]=[...tps.values()], d=Math.hypot(a.x-b.x,a.y-b.y); if(ads>.5) zoom=clamp(zoom0*d/pinch0,scope().z[0],scope().z[1]); return; }
    if(!touchDrag) return; const q=toCanvas(e), f=ads>.6?.45:1.1;
    aim={x:clamp(aim.x+(q.x-touchDrag.x)*f,0,W),y:clamp(aim.y+(q.y-touchDrag.y)*f,0,H)}; touchDrag=q; inside=true; return; }
  aim=toCanvas(e); inside=true;});
cv.addEventListener('pointerenter',()=>{inside=true;});
cv.addEventListener('pointerleave',()=>{inside=false;});
// Maustasten über mousedown/mouseup: diese Events kommen für JEDE Taste einzeln,
// auch wenn schon eine andere gedrückt ist (pointerdown tut das nicht -> Schuss beim Zielen ging verloren).
cv.addEventListener('mousedown',e=>{
  if(performance.now()-lastTouch<800) return; // vom Finger erzeugter Klick: auf Touch schießt der Schuss-Knopf
  if(kc){ e.preventDefault(); endKillcam(); return; }
  ensureAudio(); aim=toCanvas(e); inside=true; e.preventDefault();
  if(document.activeElement&&document.activeElement!==document.body) document.activeElement.blur();
  if(e.button===2){ rightHeld=true; rightDownT=performance.now(); }
  else if(e.button===0) fire();
});
window.addEventListener('mouseup',e=>{
  if(e.button!==2||touchAim) return;
  // kurzer Rechtsklick = Zielfernrohr an/aus (Touchpad), langer = nur solange gehalten
  if(performance.now()-rightDownT<250) aimLock=!aimLock; else aimLock=false;
  rightHeld=false;
});
$('stage').addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{ if(ads>.5){e.preventDefault(); zoom=clamp(zoom-e.deltaY*.004,scope().z[0],scope().z[1]);} },{passive:false});
window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase(); const active=scene==='hunt'||scene==='tutorial';
  if(e.target&&e.target.tagName==='INPUT') return;
  if(e.key.toLowerCase()==='k'){ killcamOn=!killcamOn; try{localStorage.setItem('pirsch_killcam',killcamOn?'1':'0');}catch(_){} if(kc) endKillcam(); say('Kugel-Kamera '+(killcamOn?'an':'aus'),'#ede8da',1.6); return; }
  if(kc){ if(!e.repeat){ e.preventDefault(); endKillcam(); } return; }
  if(k===' '&&active){e.preventDefault(); breathKey=true;}
  keys[k]=true;
  if(k==='r'&&active) startReload();
  if((k==='e'||k==='q')&&active&&!e.repeat) aimLock=!aimLock;
  if((k==='f'||k==='enter')&&active&&!e.repeat) fire();
  if(k==='j') togglePause();
  if(k==='m') setMute(!muted);
});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase(); keys[k]=false; if(k===' ') breathKey=false;});
window.addEventListener('blur',()=>{keys={}; breathKey=false; rightHeld=false;});
let lastTouch=0, touchDrag=null; const tps=new Map(); let pinch0=0, zoom0=4;
cv.addEventListener('pointerdown',e=>{ if(e.pointerType!=='touch') return; lastTouch=performance.now(); ensureAudio(); tps.set(e.pointerId,toCanvas(e));
  if(tps.size===2){ const [a,b]=[...tps.values()]; pinch0=Math.hypot(a.x-b.x,a.y-b.y); zoom0=zoom; touchDrag=null; return; }
  if(kc){ endKillcam(); return; }
  touchDrag=toCanvas(e); inside=true; });
['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,e=>{ if(e.pointerType==='touch'){ tps.delete(e.pointerId); touchDrag=null; pinch0=0; } }));
// Vollbild + Querformat (Handy)
$('bFull').onclick=async()=>{ ensureAudio(); try{ const el=document.documentElement; if(!document.fullscreenElement){ await (el.requestFullscreen?el.requestFullscreen():el.webkitRequestFullscreen&&el.webkitRequestFullscreen()); if(screen.orientation&&screen.orientation.lock) await screen.orientation.lock('landscape').catch(()=>{}); } else await document.exitFullscreen(); }catch(_){} };
// touch buttons
$('tAim').onclick=()=>{touchAim=!touchAim; rightHeld=touchAim; $('tAim').setAttribute('aria-pressed',String(touchAim));};
$('tBreath').addEventListener('pointerdown',e=>{e.preventDefault(); breathKey=true;});
['pointerup','pointerleave','pointercancel'].forEach(ev=>$('tBreath').addEventListener(ev,()=>{breathKey=false;}));
$('tShoot').onclick=fire; $('tReload').onclick=startReload;
$('tCal').onclick=togglePause;
$('bKc').onclick=()=>{killcamOn=!killcamOn; try{localStorage.setItem('pirsch_killcam',killcamOn?'1':'0');}catch(_){} $('bKc').textContent='Kugel-Kamera: '+(killcamOn?'an':'aus');};
$('tDuck').onclick=()=>{touchDuck=!touchDuck; $('tDuck').setAttribute('aria-pressed',String(touchDuck));};
// menu buttons
$('bNew').onclick=()=>{ensureAudio(); draft=hunter?{...hunter}:draft; goCreate();};
$('bCont').onclick=()=>{ensureAudio(); goBrief();};
$('bHelp').onclick=()=>show('helpScr');
$('bTro').onclick=()=>goTrophies('tro'); $('bTroBack').onclick=()=>{ if(hunter) goBrief(); else goTitle(); };
document.querySelectorAll('#troTabs button').forEach(b=>b.onclick=()=>goTrophies(b.dataset.t)); $('bHelpBack').onclick=()=>show('titleScr');
$('bSound').onclick=()=>{ensureAudio(); setMute(!muted);};
$('hName').addEventListener('input',()=>{draft.name=$('hName').value;});
$('bCard').onclick=issueCard;
$('bEdit').onclick=()=>{$('cardPanel').hidden=true; $('createPanel').hidden=false; renderOpts();};
// Tutorial (goTutorial) vorerst aus: stattdessen Info-Bildschirm
const goInfo=()=>{rollWeather(); scene='brief'; show('infoScr');};
$('bRange').onclick=()=>{hunterPortrait=mk(120,120); portrait(hunterPortrait,look(hunter)); goInfo();};
$('bInfoGo').onclick=goHunt; // direkt auf die Jagd (Monat aus dem Titel: Oktober)
$('bRange2').onclick=goInfo; $('bTitle2').onclick=goTitle;
$('bHunt').onclick=goHunt;
$('mNext').onclick=nextStep; $('mSkip').onclick=goBrief;
$('bResume').onclick=togglePause; $('bQuit').onclick=()=>{paused=false; endHunt();};

if(hunter){hunterPortrait=mk(120,120); portrait(hunterPortrait,look(hunter));}
const _gt=goTutorial; goTutorial=function(){ if(!hunterPortrait&&hunter){hunterPortrait=mk(120,120); portrait(hunterPortrait,look(hunter));} _gt(); };
fitStage();
goTitle();
requestAnimationFrame(frame);
})();
