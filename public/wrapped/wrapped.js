// FPL Wrapped: ekrani, animacije i pokretanje. Računanje je u stats.js, tekstovi u copy.js, slika za dijeljenje u card.js.
import { compute, playedGws, TYPES } from './stats.js';
import { write, xText, many, ord, num, LOADING, ERRORS } from './copy.js';
import { trophy } from './card.js';
import { dressing } from './dressing.js';
import { tunnel } from './tunnel.js';
import { news } from './news.js';
import { rank } from './rank.js';
import { pitch } from './pitch.js';
import { spot } from './spot.js';
import { band } from './band.js';
import { target } from './target.js';
import { receipt } from './receipt.js';
import { deals } from './deals.js';
import { offside } from './offside.js';
import { sticker } from './sticker.js';
import { chips } from './chips.js';
import { draw as lot } from './draw.js';

/* samo boje dresova, bez grbova: tijelo, rukavi, rub, pruge (svih 20 klubova, XX je rezerva za nepoznat klub) */
const K={ME:['#00d882','#00d882','#2c073a'],MUN:['#d3141f','#d3141f','#fff'],ARS:['#dd1a26','#f4f4f4','#dd1a26'],SUN:['#e01c26','#e01c26','#151515','#f4f4f4'],BHA:['#1b5fd0','#1b5fd0','#fff','#f4f4f4'],MCI:['#7fc3ee','#7fc3ee','#fff'],BRE:['#dc1c26','#dc1c26','#151515','#f4f4f4'],CHE:['#1a3cc0','#1a3cc0','#fff'],TOT:['#f4f4f6','#1b2450','#1b2450'],EVE:['#1c4cc4','#1c4cc4','#fff'],CRY:['#1a4db8','#c91d2c','#c91d2c','#c91d2c'],BOU:['#cc1a26','#1a1a1a','#1a1a1a','#1a1a1a'],NEW:['#1b1b1d','#1b1b1d','#f4f4f4','#f4f4f4'],AVL:['#7a1239','#95bfe5','#95bfe5'],COV:['#79c0ea','#79c0ea','#12224f'],HUL:['#f29a1f','#f29a1f','#151515','#151515'],IPS:['#2256b8','#f4f4f4','#f4f4f4'],LEE:['#f6f6f4','#f6f6f4','#1d3f94'],NFO:['#d3202b','#d3202b','#f6f2ee'],XX:['#6b6478','#6b6478','#f4f4f4'],
 SIL:['#0d0114','#0d0114','#0d0114'],AVG:['#a59cb3','#8d849a','#f4f0fa'],FUL:['#f4f4f4','#1a1a1a','#1a1a1a'],LIV:['#c1101e','#c1101e','#f4e6b0']};
const PU='#2c073a',GR='#00e68a',LI='#cbb5ee',RE='#ff4a5f',WH='#fff';
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2;
const cv=$('cv');let c=cv.getContext('2d');const mk=(w,h)=>{const e=document.createElement('canvas');e.width=Math.max(1,w|0);e.height=Math.max(1,h|0);return e};
const load=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=s});
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,seg=(t,a,d)=>cl((t-a)/d),out=x=>1-(1-x)**4,io=x=>x<.5?4*x**3:1-(-2*x+2)**3/2,back=x=>1+2.4*(x-1)**3+1.4*(x-1)**2,mix=(a,b,x)=>a+(b-a)*x;
let FX=1,Q=2;/* FX: količina konfeta i kiše, Q: najveća rezolucija platna */
let IM={},k=0,t0=0,VW=0,VH=0,R={x:0,y:0,w:1,h:1},prev=null,bgc={};
const LAT=/^[\u0020-\u024f\u1e00-\u1eff\u2010-\u2044\u20ac]*$/;
const fnt=(s,z)=>LAT.test(s)?`italic 800 ${z}px BC,"Arial Narrow",sans-serif`:`800 ${z*.86}px "Arial Narrow",Arial,sans-serif`;
const tx=(s,x,y,z,f,al='center',g=c)=>{s=String(s);g.font=fnt(s,z);g.textAlign=al;g.textBaseline='alphabetic';g.fillStyle=f;g.fillText(s,x,y)};
/* isto, ali se slova smanje ako tekst ne staje u širinu w */
const fit=(s,x,y,z,w,f,al='center',g=c)=>{s=String(s);g.font=fnt(s,z);const m=g.measureText(s).width;tx(s,x,y,m>w?z*w/m:z,f,al,g)};
const rr=(x,y,w,h,r,g=c)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const lg=(x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((v,i)=>g.addColorStop(Array.isArray(v)?v[0]:i/(s.length-1),Array.isArray(v)?v[1]:v));return g};
const rg=(x,y,r,...s)=>{const g=c.createRadialGradient(x,y,0,x,y,r);s.forEach((v,i)=>g.addColorStop(Array.isArray(v)?v[0]:i/(s.length-1),Array.isArray(v)?v[1]:v));return g};
const at=(x,y,f,s=1,r=0,a=1)=>{if(a<=0||s<=0)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);c.globalAlpha*=a;f();c.restore()};
/* shirts: flat kit colours under one shaded fabric layer */
const P2=s=>new Path2D(s),BODY=P2('M182 30Q240 62 298 30L356 56Q352 110 350 168L362 474Q240 498 118 474L130 168Q128 110 124 56Z'),SL=P2('M130 52Q62 84 16 172L90 224L134 160Z'),SR=P2('M350 52Q418 84 464 172L390 224L346 160Z');
const sc={};
/* boja imena i broja: rub dresa ako se vidi na dresu, inače bijela ili tamna */
const lum=h=>{h=h.slice(1);if(h.length<6)h=[...h].map(x=>x+x).join('');const[r,g,b]=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);return .3*r+.59*g+.11*b};
const ink=t=>{const[a,,tr]=K[t]||K.XX;return Math.abs(lum(a)-lum(tr))>.28?tr:lum(a)>.55?'#151515':'#fff'};
const kit=(t,bk,name,num,band)=>{const q=[t,bk,name,num,band].join();if(sc[q])return sc[q];const e=mk(480,500),g=e.getContext('2d'),[a,b,tr,st]=K[t]||K.XX;
 if(!bk){g.fillStyle=tr;g.beginPath();g.ellipse(240,38,56,15,0,0,TAU);g.fill();g.fillStyle='#0007';g.fill()}
 g.fillStyle=b;g.fill(SL);g.fill(SR);g.save();g.clip(SL);g.strokeStyle=tr;g.lineWidth=26;g.beginPath();g.moveTo(10,170);g.lineTo(96,230);g.stroke();g.restore();g.save();g.clip(SR);g.strokeStyle=tr;g.lineWidth=26;g.beginPath();g.moveTo(470,170);g.lineTo(384,230);g.stroke();
 if(band){g.fillStyle=GR;g.beginPath();g.moveTo(402,74);g.lineTo(452,136);g.lineTo(400,176);g.lineTo(356,122);g.fill();g.save();g.translate(403,132);g.rotate(.62);tx('C',0,16,46,PU,'center',g);g.restore()}g.restore();
 g.fillStyle=a;g.fill(BODY);if(st){g.save();g.clip(BODY);g.fillStyle=st;for(const x of[152,216,280,344])g.fillRect(x-16-(x==344?0:0),20,32,480);g.restore()}
 g.save();g.clip(BODY);g.strokeStyle=tr;g.lineWidth=bk?20:24;g.beginPath();if(bk){g.moveTo(176,26);g.quadraticCurveTo(240,60,304,26)}else{g.moveTo(180,26);g.quadraticCurveTo(240,108,300,26)}g.stroke();if(!bk){g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(184,20);g.quadraticCurveTo(240,84,296,20);g.fill();g.globalCompositeOperation='destination-over';g.fillStyle='#0009';g.fillRect(170,20,140,50);g.fillStyle=tr;g.fillRect(170,20,140,50)}g.restore();
 /* prugasti dresovi pozadi imaju čisto polje, da se ime i broj vide */if(bk&&st&&t!='SIL'){g.save();g.clip(BODY);g.fillStyle=a;g.fillRect(118,84,244,336);g.restore()}
 if(name)fit(name,240,150,name.length>5?58:66,204,ink(t),'center',g);if(num)tx(num,238,372,num.length>2?186:236,ink(t),'center',g);
 g.drawImage(IM.shade,0,0);return sc[q]=e};
const shirt=(im,x,y,w,sq=1)=>c.drawImage(im,x-w*sq/2,y,w*sq,w*500/480);
const soft=(x,y,rx,ry,a)=>{c.save();c.translate(x,y);c.scale(1,ry/rx);c.fillStyle=rg(0,0,rx,`rgba(8,0,14,${a})`,'rgba(8,0,14,0)');c.beginPath();c.arc(0,0,rx,0,TAU);c.fill();c.restore()};
/* a real football: nearest-panel shading on a sphere */
const PH=(1+5**.5)/2,V5=[],V6=[];{for(const a of[1,-1])for(const b of[PH,-PH])V5.push([0,a,b],[a,b,0],[b,0,a]);for(const a of[1,-1])for(const b of[1,-1]){for(const d of[1,-1])V6.push([a,b,d]);V6.push([a/PH,0,b*PH],[b*PH,a/PH,0],[0,b*PH,a/PH])}for(const L of[V5,V6])for(const v of L){const m=Math.hypot(...v);v[0]/=m;v[1]/=m;v[2]/=m}}
const football=(e,rx,ry,flat)=>{const n=e.width,g=e.getContext('2d'),d=g.createImageData(n,n),r=n/2-1,ca=Math.cos(rx),sa=Math.sin(rx),cb=Math.cos(ry),sb=Math.sin(ry);
 const rot=v=>{const y=v[1]*ca-v[2]*sa,z=v[1]*sa+v[2]*ca;return[v[0]*cb+z*sb,y,-v[0]*sb+z*cb]},A=V5.map(rot),B=V6.map(rot);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5-n/2)/r,y=(j+.5-n/2)/r,q=x*x+y*y;if(q>1.03)continue;const z=Math.sqrt(Math.max(0,1-q));let a1=-1,a2=-1,p=0;for(const v of A){const w=(v[0]*x+v[1]*y+v[2]*z)*.97417;if(w>a1){a2=a1;a1=w;p=1}else if(w>a2)a2=w}for(const v of B){const w=v[0]*x+v[1]*y+v[2]*z;if(w>a1){a2=a1;a1=w;p=0}else if(w>a2)a2=w}
 const seam=cl((a1-a2)/.020),l=Math.max(0,-x*.45-y*.62+z*.65),s=flat?0:Math.max(0,l)**18*.5,sh=flat?.62+.36*z:.34+.76*l,b=(p?.13:.95)*(.55+.45*seam);const o=(j*n+i)*4;d.data[o]=255*Math.min(1,b*sh+s*.6);d.data[o+1]=255*Math.min(1,b*sh+s*.6);d.data[o+2]=255*Math.min(1,b*sh*1.02+s*.6+.02);d.data[o+3]=255*cl((1-Math.sqrt(q))*r+.5)}g.putImageData(d,0,0);return e};
const balls=[],roll=[];
/* the draw bowl: spheres under gravity inside a sphere, fixed 1/120 s steps, so nothing can leave the glass */
/* LED panel: text rasterised to a grid, one glowing dot per cell */
const box=(x,y,w,h,r)=>{c.save();c.shadowColor='#0009';c.shadowBlur=26;c.shadowOffsetY=12;c.fillStyle=lg(0,y,0,y+h,'#3a3541','#17131c',[1,'#0c0910']);rr(x,y,w,h,r);c.fill();c.restore();c.lineWidth=.5;c.strokeStyle=lg(0,y,0,y+h,'#ffffff70','#ffffff10');rr(x+.25,y+.25,w-.5,h-.5,r);c.stroke()};
const beam=(x,y,a,l,w,o)=>{c.save();c.translate(x,y);c.rotate(a);c.globalCompositeOperation='screen';c.fillStyle=lg(0,0,0,l,'rgba(225,210,255,0)',[.10,`rgba(225,210,255,${o})`],'rgba(225,210,255,0)');c.globalAlpha*=.30;for(const k2 of[1.120,.92,.72,.50]){c.beginPath();c.moveTo(-2*k2,0);c.lineTo(-w*k2,l);c.lineTo(w*k2,l);c.lineTo(2*k2,0);c.fill()}c.restore()};
let bp=null;
const arrow=(x,y,r,col,d)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.fillStyle='#12021a';c.beginPath();c.moveTo(x,y-r*.58*d);c.lineTo(x+r*.56,y+r*.12*d);c.lineTo(x+r*.2,y+r*.12*d);c.lineTo(x+r*.2,y+r*.56*d);c.lineTo(x-r*.2,y+r*.56*d);c.lineTo(x-r*.2,y+r*.12*d);c.lineTo(x-r*.56,y+r*.12*d);c.fill()};
/* two confetti cannons, then a slow fall that keeps going */
const PC=[GR,LI,RE,WH,'#ffd34d','#ff9ad0'];
const piece=(x,y,a,f,i,z)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(1,Math.cos(f));c.fillStyle=PC[i%6];if(i%5==0){c.beginPath();c.arc(0,0,1.150*z,0,TAU);c.fill()}else if(i%7==0){c.strokeStyle=PC[i%6];c.lineWidth=.7*z;c.beginPath();for(let j=0;j<7;j++)c.lineTo(j*1.200*z-3.600*z,Math.sin(j*1.600+f)*1.100*z);c.stroke()}else c.fillRect(-1.500*z,-.8*z,3*z,1.600*z);c.restore()};
const cannon=(t,y0,n=130)=>{if(t<=0||t>5)return;n=n*FX|0;for(let i=0;i<n;i++){const L=i%2?1:-1,h=(i*.6180339)%1,h2=(i*.7548777)%1,v=95+h*125,an=.35+h2*.62,dr=1-Math.exp(-1.900*t),x=50-L*62+L*Math.cos(an*1.350)*v*dr*.62+Math.sin(t*2.500+i)*2,y=y0-Math.sin(an*1.350)*v*dr*.95+19*t*t*(.7+h2*.5);c.globalAlpha=cl((5-t)/1.200)*(t>.7?cl((y0-8-y)/9):1);piece(x,y,i+t*(2+i%4),t*(5+i%5)+i,i,1+.5*h);c.globalAlpha=1}};
const fallc=(t,H,n=46)=>{if(t<=0)return;n=n*FX|0;for(let i=0;i<n;i++){const h=(i*.6180339)%1,sp=11+h*13,y=((i*37.700+t*sp)%(H+30));if(t*sp<y-0&&t*sp<(H+30))if(t*sp-y+i*.0<-0)continue;const x=(i*61.800%112)-6+Math.sin(t*1.300+i)*4;c.globalAlpha=.9*cl(t);piece(x,y-15,i+t*(1+i%3),t*(3+i%4)+i,i,.75+.5*h);c.globalAlpha=1}};

const UP=s=>s.toUpperCase().replace(/^MCG/,'McG');
const sign=n=>(n>0?'+':n<0?'-':'')+many(Math.abs(n),'point');
/* duga imena sa crticom: Maitland-Niles je M.-Niles */
const short=n=>n.length>10&&n.includes('-')?n[0]+'.-'+n.slice(n.indexOf('-')+1):n;
const lineLabel=L=>`Your gameweek ${L.gw} line-up, ${many(L.points,'point')}: `+L.xi.map(p=>p.n+' '+p.pts).join(', ');
const rankLabel=D=>{if(D.ranks.length<2)return'';const b=D.ranks.reduce((a,x)=>x.rank<a.rank?x:a),w=D.ranks.reduce((a,x)=>x.rank>a.rank?x:a);return`Overall rank: best ${ord(b.rank)} after gameweek ${b.gw}, worst ${ord(w.rank)} after gameweek ${w.gw}, ${ord(D.rank)} after gameweek ${D.last}. ${many(D.green,'green arrow')}, ${many(D.red,'red arrow')}, ${many(D.streak,'green arrow')} in a row`};
const cardLabel=D=>`A golden trophy engraved with gameweeks ${D.first} to ${D.last}: ${D.team}, ${D.type}, ${many(D.total,'point')}`+(D.top?`, top ${D.top}% overall`:'')+`. Best gameweek ${D.best.points}, ${many(D.streak,'green arrow')} in a row, most often captain ${D.captains.filter(x=>x.count==D.captains[0].count).slice(0,2).map(x=>x.n).join(' and ')}, ${many(D.captains.length,'different captain')}, top scorer ${D.star.n} with ${many(D.star.pts,'point')}, ${many(D.bench,'point')} on the bench`;
/* ekrani: b je pozadina, f boja teksta, w bijelo dugme, H visina crteža u prostoru širokom 100 */
const story=(D,T)=>[
{b:'#2c073a',f:WH,...T.intro,n:'Kick off',H:112,l:`${D.name} walks down a red carpet past trophies and pictures, and out into a full stadium`,d:hall.scene(D)},
page(D,T.avg),
T.rank&&bigRank(D,T.rank),
lineUp(D.best,T.best),
lastLight(D.worst,T.worst),
oneBand(D,T.caps),
bullseye(D,T.perfect),
unused(D,T.bench),
T.moves&&twoDeals(D,T.moves),
varLines(D,T.var),
album(D,T.star),
tokens(D,T.chips),
bowl(D,T.type),
{b:'#1b0326',f:WH,h:[],p:T.card.p,n:'Play again',H:100,l:cardLabel(D),d(t){const h=R.h/R.w*100;c.translate(0,(100-h)/2*1);fallc(t-.5,h+20,40)},card:1}].filter(Boolean);

/* ---------- pozadina, mjerenje, crtanje ---------- */
let S=[],D=null,T=null,mode='start',sw=0,hold=0,blob=null;
const bg=s=>{const q=s.b+cv.width+'x'+cv.height;if(bgc[q])return bgc[q];const e=mk(cv.width,cv.height),g=e.getContext('2d'),dk=s.f==WH;g.fillStyle=s.b;g.fillRect(0,0,e.width,e.height);g.globalCompositeOperation=dk?'overlay':'soft-light';g.globalAlpha=dk?.95:.60;const r=Math.max(e.width/540,e.height/1080);g.drawImage(IM.stad,(e.width-540*r)/2,0,540*r,1080*r);g.globalCompositeOperation='source-over';g.globalAlpha=1;const v=g.createLinearGradient(0,e.height*.55,0,e.height);v.addColorStop(0,s.b+'00');v.addColorStop(1,s.b);g.fillStyle=v;g.fillRect(0,0,e.width,e.height);if(dk){const u=g.createLinearGradient(0,0,0,e.height*.28);u.addColorStop(0,s.b+'e0');u.addColorStop(1,s.b+'00');g.fillStyle=u;g.fillRect(0,0,e.width,e.height)}return bgc[q]=e};
const measure=()=>{const b=$('st').getBoundingClientRect(),q=Math.min(Q,devicePixelRatio||1);if(cv.width!=Math.round(b.width*q)||cv.height!=Math.round(b.height*q)){cv.width=Math.round(b.width*q);cv.height=Math.round(b.height*q);bgc={};prev=null}VW=q;const a=document.querySelector('.art')||$('st');{const r=a.getBoundingClientRect();R={x:(r.left-b.left)*q,y:(r.top-b.top)*q,w:r.width*q,h:r.height*q}}};
const draw=t=>{const s=S[k];c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.drawImage(bg(s),0,0);const z=s.card?R.w/100:Math.min(R.w/100,R.h/s.H);c.save();c.translate(R.x+(R.w-100*z)/2,R.y+(R.h-s.H*z)/2);c.scale(z,z);s.d(t);c.restore();
 const w=seg(t,0,.65);if(prev&&w<1&&!still){const e=io(w),W=cv.width,H=cv.height,sl=W*.30,x=mix(-sl,W+sl*1.600,e);c.save();c.beginPath();c.moveTo(x,0);c.lineTo(W*3,0);c.lineTo(W*3,H);c.lineTo(x-sl,H);c.clip();c.drawImage(prev,0,0);c.restore();c.fillStyle=k%2?LI:GR;c.beginPath();c.moveTo(x-W*.09,0);c.lineTo(x,0);c.lineTo(x-sl,H);c.lineTo(x-sl-W*.09,H);c.fill()}};

/* ---------- tekst: uvijek kroz textContent, imena su tuđi tekst ---------- */
const el=(t,cls,...kids)=>{const e=document.createElement(t);if(cls)e.className=cls;e.append(...kids.filter(x=>x!==null&&x!==undefined));return e};
const rich=s=>s.split(/(\u0001[^\u0002]*\u0002)/).filter(Boolean).map(x=>x[0]=='\u0001'?el('b','',x.slice(1,-1)):x);
const para=(p,s,sm)=>p.replaceChildren(...rich(s),...(sm?[el('span','sm',sm)]:[]));
const lines=(h,L)=>{h.replaceChildren(...L.map((l,i)=>{const e=el('i','',l);e.style.setProperty('--i',i);return el('span','',e)}));shrink(h.querySelectorAll('i'))};
/* predug red se smanji da stane */
const shrink=L=>{for(const e of L){e.style.fontSize='';const w=e.clientWidth,m=e.scrollWidth;if(w&&m>w+1)e.style.fontSize=(w/m*.985).toFixed(3)+'em'}};

/* kartica je slika trofeja; ista se i dijeli */
const award=trophy({mk,fit,short,num,many,UP,TAU,WH});
const cardOf=()=>award(D);
const poster=()=>{const e=cardOf();e.setAttribute('role','img');e.setAttribute('aria-label',cardLabel(D));return el('div','pw',el('div','poster',e))};

const swap=()=>{const s=S[k];sw=1;if(s.h2)lines($('view').querySelector('h2'),s.h2);const p=$('view').querySelector('p');para(p,s.p2,s.sm);p.classList.remove('u');void p.offsetWidth;p.style.setProperty('--d',.5);p.classList.add('u')};
const theme=s=>{const st=$('st').style,dk=s.f==WH;$('st').classList.toggle('lt',!dk||!!s.w);cv.setAttribute('aria-label',s.l);st.setProperty('--c',s.f);st.setProperty('--nb',dk?(s.w?'#fff':GR):PU);st.setProperty('--nf',dk?PU:'#fff')};
const keep=()=>{if(cv.width>1&&IM.stad&&t0){prev??=mk(cv.width,cv.height);prev.getContext('2d').drawImage(cv,0,0)}};
const go=s=>{theme(s);hold=0;$('st').classList.remove('hold');measure();t0=performance.now();if(still){if(s.p2)swap();draw(99)}};
const show=i=>{keep();k=(i+S.length)%S.length;const s=S[k];sw=0;const p=el('p','u'),sec=el('section','s');
 if(s.h.length)sec.append(el('h2'));
 if(s.card){const a=el('a','',`Try another team`);a.href='/wrapped/';const cp=el('button','cp','Post on X'),sh=el('button','cp ol','Share card');sh.id='sh';cp.id='cp';const fo=el('a','fo','Follow @fpl_graba');Object.assign(fo,{href:'https://x.com/intent/follow?screen_name=fpl_graba',target:'_blank',rel:'noopener'});sec.append(poster(),el('div','acts',cp,sh),el('div','acts',fo),p);p.append(el('span','sm',s.p+' ',a))}
 else{sec.append(el('div','art'),p);para(p,s.p,s.p2?'':s.sm)}
 $('view').replaceChildren(sec);if(s.h.length)lines(sec.querySelector('h2'),s.h);if(s.p2)p.style.minHeight=s.ml||'4.02em';
 if(s.card)makeCard()
 $('pv').hidden=!k;$('nx').textContent=s.n||'Next';$('pg').textContent=`${k+1} of ${S.length}`;[...$('bars').children].forEach((e,j)=>e.className=j<=k?'on':'');go(s)};

/* ako telefon ne stiže 45 slika u sekundi, smanji konfete, kišu i rezoluciju */
let fr=0,f0=0,lv=0;
/* dok se slike pripremaju ne mjeri se, da se kvalitet ne smanji bez razloga */
const pace=n=>{if(!f0||n-f0>4000||bowl.busy()||award.busy()){f0=n;fr=0;return}fr++;if(n-f0<1500)return;const fps=fr*1000/(n-f0);f0=n;fr=0;if(fps<45&&lv<3){lv++;[FX,Q]=[[1,2],[.6,1.5],[.4,1.2],[.25,1]][lv];measure()}};
const loop=n=>{if(hold){requestAnimationFrame(loop);return}const t=(n-t0)/1000;pace(n);draw(Math.max(0,t));if(S[k].p2&&!sw&&t>S[k].at)swap();requestAnimationFrame(loop)};
addEventListener('visibilitychange',()=>{f0=0;if(!document.hidden)resume()});addEventListener('focus',()=>resume());
/* klik na X profil: vrijeme stane i nastavi se odatle kad se korisnik vrati (ili odmah, ako novi tab nije preuzeo ekran) */
const pause=()=>{if(hold||still)return;hold=performance.now();$('st').classList.add('hold');setTimeout(()=>{if(!document.hidden&&document.hasFocus())resume()},1200)};
const resume=()=>{if(!hold)return;t0+=performance.now()-hold;hold=0;f0=0;$('st').classList.remove('hold')};
const next=()=>show(k+1),back1=()=>{if(k)show(k-1)};

/* ---------- početni ekran i učitavanje ---------- */
/* upisani ID, broj po broj; vrijedi i cijeli link */
const typed=()=>{const v=$('fid')?.value||'',m=v.match(/entry\/(\d{1,9})/)||v.match(/^\s*(\d{1,9})/);return m?m[1]:''};
let room=null;
const START={b:'#2c073a',f:WH,H:130,l:'A football dressing room with shirts, boots and trophies. Your shirt is waiting for your ID.',d(){room??=dressing({ctx:()=>c,kit,shade:IM.shade,fnt,ink,still,fx:()=>FX,value:typed,half:z=>cv.width/z/2,gold:golden(),ball:(g,x,y,r)=>g.drawImage(balls[2],x-r,y-r,2*r,2*r),fit:(s,x,y,z,w,f,g)=>fit(s,x,y,z,w,f,'center',g)});room.draw()}};
/* zlatna lopta za pehar */
const golden=()=>{const e=mk(170,170),g=e.getContext('2d');g.drawImage(balls[1],0,0,170,170);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(150,95,10,.42)';g.fillRect(0,0,170,170);g.globalCompositeOperation='color';g.fillStyle='#f0b030';g.fillRect(0,0,170,170);g.globalCompositeOperation='destination-in';g.drawImage(balls[1],0,0,170,170);return e};
/* dok se čeka: lopta odskače pod reflektorima */
const WAIT={b:'#2c073a',f:WH,H:104,l:'A football bouncing under the floodlights while your season loads',d(t){beam(28,-16,-.10+Math.sin(t*.7)*.05,135,24,.34);beam(72,-16,.10-Math.sin(t*.7)*.05,135,24,.34);const u=still?.35:(t*.85)%1,h=4*u*(1-u),y=82-h*52,sq=1-.14*Math.max(0,1-h*9);bp??=mk(110,110);football(bp,.4,t*2.4);soft(50,97,22-h*9,3.200-h*1.200,.7-h*.35);c.save();c.translate(50,y+14);c.scale(1/sq,sq);c.drawImage(bp,-14,-28,28,28);c.restore()}};
const chrome=on=>{$('bars').hidden=$('nav').hidden=!on;$('pg').textContent=''};
const start=(err,val='')=>{keep();mode='start';D=null;k=0;S=[START];sw=1;chrome(false);document.title='FPL Wrapped 26/27';
 const inp=el('input');Object.assign(inp,{id:'fid',name:'id',type:'text',inputMode:'numeric',autocomplete:'off',placeholder:'Your FPL ID',value:val,enterKeyHint:'go'});inp.setAttribute('aria-label','Your FPL ID or a link to your team');inp.setAttribute('aria-describedby','hlp err');
 const er=el('span','er');er.id='err';er.setAttribute('role','alert');const hl=el('span','sm','Open Points on the FPL site. Your ID is the number in the address: /entry/',el('b','','123456'),'/event/1');hl.id='hlp';
 const f=el('form','',inp,el('button','','Kick off'));f.noValidate=true;f.onsubmit=e=>{e.preventDefault();const id=parseId(inp.value);if(typeof id=='string'){er.textContent=ERRORS[id];inp.setAttribute('aria-invalid','true');inp.focus();return}history.pushState(null,'','/wrapped/?id='+id);inp.blur();if(still)return open(id);room.off();f.querySelector('button').disabled=true;const me=++run;setTimeout(()=>{if(me==run)open(id)},430)};if(still)inp.oninput=()=>draw(99);
 const sec=el('section','s st0',el('h2'),el('div','art'),el('p','u','The dressing room is open. Type your FPL ID and take your seat.'),f,er,hl,el('small','','Unofficial. Not affiliated with the Premier League.'));
 $('view').replaceChildren(sec);lines(sec.querySelector('h2'),['Your shirt','is waiting']);room?.reset();if(err){er.textContent=ERRORS[err];inp.setAttribute('aria-invalid','true')}go(START)};
let run=0,tick=0;
const waiting=()=>{keep();mode='wait';k=0;S=[WAIT];sw=1;chrome(false);const p=el('p','ld',LOADING[0]);$('view').replaceChildren(el('section','s st0',el('div','art'),p));go(WAIT);clearInterval(tick);let i=0;tick=setInterval(()=>{p.textContent=LOADING[++i%LOADING.length]},1100)};
const down=id=>{clearInterval(tick);const p=$('view').querySelector('p'),b=el('button','','Try again');p.textContent=ERRORS.down;b.onclick=()=>open(id);p.after(b);b.focus({preventScroll:true})};

/* ID ili cijeli link; vraća broj ili ime greške */
export function parseId(v){v=v.trim();if(!v)return'empty';const m=v.match(/entry\/(\d{1,9})(?!\d)/)||v.match(/^#?\s*(\d{1,9})$/);return m&&+m[1]?+m[1]:'bad'}

/* ---------- podaci: najviše 4 zahtjeva odjednom, kod 429 i 5xx još 2 pokušaja ---------- */
let busy=0;const queue=[],got=new Map;
const slot=async f=>{if(busy>=4)await new Promise(r=>queue.push(r));busy++;try{return await f()}finally{busy--;queue.shift()?.()}};
const nap=ms=>new Promise(r=>setTimeout(r,ms)),fail=w=>Object.assign(new Error(w),{why:w});
const get=url=>got.get(url)||(()=>{const p=slot(async()=>{for(let i=0;;i++){let r=null;try{r=await fetch(url,{signal:AbortSignal.timeout?.(15000)})}catch{}
 if(r?.ok)try{return await r.json()}catch{}if(r&&!r.ok&&r.status<500&&r.status!=429)throw fail('missing');if(i==2)throw fail('down');await nap(900*3**i+Math.random()*300)}});got.set(url,p);p.catch(()=>got.delete(url));return p})();

const open=async id=>{const me=++run;waiting();const least=nap(still?0:1500);
 try{const A='/api/entry/'+id,[season,entry,history,transfers]=await Promise.all([get('/wrapped/data/season.json'),get(A),get(A+'/history'),get(A+'/transfers').catch(e=>{if(e.why=='missing')return[];throw e})]);
  const gws=playedGws(season,history);if(!gws.length)throw fail('none');
  const picks=Object.fromEntries(await Promise.all(gws.map(async g=>[g,await get(`${A}/picks/${g}`).catch(e=>{if(e.why=='missing')return null;throw e})])));
  const d=compute(season,{entry,history,transfers,picks});if(!d)throw fail('none');
  const names=[d.name,d.team,...d.captains.map(x=>x.n),...d.best.xi.map(x=>x.n),...d.worst.xi.map(x=>x.n),...d.benchTop.map(x=>x.n),d.star.w,d.star.f].join('');
  await Promise.all([least,ready,...['italic 800 20px BC','500 16px Ba','700 16px Ba'].map(f=>document.fonts.load(f,names+names.toUpperCase()))]);
  if(me!=run)return;clearInterval(tick);D=d;T=write(D);hall.prepare();bowl.prepare();award.prepare(D);S=story(D,T);mode='story';blob=null;chrome(true);$('bars').replaceChildren(...S.map(()=>el('i')));document.title=`${D.team}: FPL Wrapped 26/27`;show(0)
 }catch(e){if(me!=run)return;clearInterval(tick);if(e.why=='missing'||e.why=='none'){history.replaceState(null,'','/wrapped/');start(e.why,String(id))}else{if(!e.why)console.error(e);down(id)}}};

/* ---------- dijeljenje ---------- */
const makeCard=async()=>{if(blob)return blob;const d=D;return blob=await new Promise(r=>cardOf().toBlob(b=>r(d==D?b:null),'image/png'))};
const save=b=>{const a=el('a'),u=URL.createObjectURL(b);a.href=u;a.download='fpl-wrapped.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)};
const shareCard=async btn=>{const b=await makeCard();if(!b)return;const file=new File([b],'fpl-wrapped.png',{type:'image/png'});
 if(navigator.canShare?.({files:[file]}))try{await navigator.share({files:[file]});return}catch(e){if(e.name=='AbortError')return}save(b);btn.textContent='Image saved'};
/* objava na X: telefon otvori dijeljenje sa slikom i tekstom. X ne dozvoljava da stranica sama prikači sliku,
   pa se na računaru slika kopira, otvori se objava sa tekstom i slika se samo zalijepi */
const say=(b,s)=>{b.textContent=s;clearTimeout(b.tm);b.tm=setTimeout(()=>b.textContent='Post on X',9000)};
const postX=async btn=>{const text=xText(D),b=blob||await makeCard();if(!b)return;const file=new File([b],'fpl-wrapped.png',{type:'image/png'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file],text})){navigator.clipboard?.writeText(text).catch(()=>{});try{await navigator.share({files:[file],text});return}catch(e){if(e.name=='AbortError')return}}
 let ok=true;try{await navigator.clipboard.write([new ClipboardItem({'image/png':b})])}catch{ok=false;save(b)}
 say(btn,ok?`Now paste: ${/Mac/.test(navigator.platform)?'Cmd':'Ctrl'}+V`:'Now add the image');window.open('https://x.com/intent/post?text='+encodeURIComponent(text),'_blank','noopener')};
$('view').addEventListener('click',e=>{if(e.target.id=='sh')shareCard(e.target);if(e.target.id=='cp')postX(e.target)});

/* ---------- pokretanje ---------- */
$('nx').onclick=next;$('pv').onclick=back1;addEventListener('resize',()=>{measure();if(mode=='story')shrink($('view').querySelectorAll('h2 i,.tn span,.stt b'));if(still)draw(99)});
addEventListener('keydown',e=>{if(mode!='story'||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key=='ArrowRight'&&k<S.length-1)next();if(e.key=='ArrowLeft')back1()});
let x0=null;$('st').addEventListener('pointerdown',e=>x0=e.target.closest('a[target]')?null:e.clientX);$('st').addEventListener('click',e=>{if(e.target.closest('a[target]'))pause()});addEventListener('pointercancel',()=>x0=null);addEventListener('pointerup',e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(mode!='story')return;if(d<-50&&k<S.length-1)next();if(d>50)back1()});
const boot=()=>{const q=new URLSearchParams(location.search).get('id');run++;clearInterval(tick);if(q===null)return start();const id=parseId(q);typeof id=='string'?start(id=='empty'?null:id):open(id)};
addEventListener('popstate',boot);
/* tunel dobija iste pomoćnike za crtanje */
const hall=tunnel({cv,c,mk,cl,seg,out,lg,rg,tx,fit,soft,beam,box,cannon,fallc,kit,shirt,IM,UP,TAU,GR,golden,balls,fx:()=>FX});
const page=news({c,mk,cl,seg,out,back,mix,lg,at,fit,kit,IM,UP,TAU,PU,stand:hall.stand});
const bigRank=rank({TAU,c,cl,seg,out,io,rg,rr,tx,fnt,num,ord,GR,WH,label:rankLabel});
const lastLight=spot({c,cl,seg,out,lg,rg,tx,fit,soft,kit,shirt,short,TAU,WH,fx:()=>FX,label:lineLabel});
const oneBand=band({c,mk,cl,seg,out,lg,tx,fit,fnt,soft,short,UP,TAU,PU});
const bullseye=target({c,cl,seg,out,mix,tx,soft,short,TAU,WH,GR,PU});
const unused=receipt({c,cl,seg,io,rr,tx,short,PU});
const twoDeals=deals({c,seg,out,rr,tx,fit,kit,shirt,short,WH,PU});
const varLines=offside({c,cl,seg,out,mix,rr,tx,fnt,sign,WH,GR,PU,LI});
const album=sticker({c,cl,seg,out,io,mix,lg,rr,tx,fit,soft,shirt,kit,ink,IM,UP,many,fallc,WH,GR,PU});
const tokens=chips({c,cl,seg,out,mix,tx,fit,soft,WH,TAU});
const bowl=lot({c,mk,cl,seg,out,io,back,mix,lg,rg,rr,tx,fit,soft,cannon,fallc,UP,TAU,WH,GR,PU,LI,NAMES:Object.keys(TYPES),fx:()=>FX});
const lineUp=pitch({c,cl,seg,out,io,rg,tx,fit,soft,kit,shirt,short,TAU,WH,label:lineLabel});
const ready=(async()=>{[IM.shade,IM.stad,IM.pitch]=await Promise.all(['shade','stadium','pitch'].map(n=>load(`/wrapped/assets/${n}.webp`)));await Promise.all(['italic 800 20px BC','500 16px Ba','700 16px Ba'].map(f=>document.fonts.load(f)));for(let i=0;i<8;i++)balls.push(football(mk(170,170),i*.9+.3,i*1.700));for(let i=0;i<24;i++)roll.push(football(mk(104,104),i/24*TAU,.5,1))})();
await ready;boot();prev=null;
/* za provjeru: ekran i u sekundi t */
window.__at=(i,t)=>{if(i!=k)show(i);prev=null;t0=performance.now()-t*1000;if(S[k].p2&&!sw&&t>S[k].at)swap();draw(t)};
if(!still)requestAnimationFrame(loop);
