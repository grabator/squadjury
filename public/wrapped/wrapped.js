// FPL Wrapped: ekrani, animacije i pokretanje. Računanje je u stats.js, tekstovi u copy.js, slika za dijeljenje u card.js.
import { compute, playedGws } from './stats.js';
import { write, xText, many, ord, LOADING, ERRORS } from './copy.js';
import { drawCard, teamLines } from './card.js';
import { dressing } from './dressing.js';
import { tunnel } from './tunnel.js';
import { news } from './news.js';

/* samo boje dresova, bez grbova: tijelo, rukavi, rub, pruge (svih 20 klubova, XX je rezerva za nepoznat klub) */
const K={ME:['#00d882','#00d882','#2c073a'],MUN:['#d3141f','#d3141f','#fff'],ARS:['#dd1a26','#f4f4f4','#dd1a26'],SUN:['#e01c26','#e01c26','#151515','#f4f4f4'],BHA:['#1b5fd0','#1b5fd0','#fff','#f4f4f4'],MCI:['#7fc3ee','#7fc3ee','#fff'],BRE:['#dc1c26','#dc1c26','#151515','#f4f4f4'],CHE:['#1a3cc0','#1a3cc0','#fff'],TOT:['#f4f4f6','#1b2450','#1b2450'],EVE:['#1c4cc4','#1c4cc4','#fff'],CRY:['#1a4db8','#c91d2c','#c91d2c','#c91d2c'],BOU:['#cc1a26','#1a1a1a','#1a1a1a','#1a1a1a'],NEW:['#1b1b1d','#1b1b1d','#f4f4f4','#f4f4f4'],AVL:['#7a1239','#95bfe5','#95bfe5'],COV:['#79c0ea','#79c0ea','#12224f'],HUL:['#f29a1f','#f29a1f','#151515','#151515'],IPS:['#2256b8','#f4f4f4','#f4f4f4'],LEE:['#f6f6f4','#f6f6f4','#1d3f94'],NFO:['#d3202b','#d3202b','#f6f2ee'],XX:['#6b6478','#6b6478','#f4f4f4'],
 SIL:['#0d0114','#0d0114','#0d0114'],AVG:['#a59cb3','#8d849a','#f4f0fa'],FUL:['#f4f4f4','#1a1a1a','#1a1a1a'],LIV:['#c1101e','#c1101e','#f4e6b0']};
const PU='#2c073a',GR='#00e68a',LI='#cbb5ee',RE='#ff4a5f',WH='#fff';
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2;
const cv=$('cv');let c=cv.getContext('2d');const mk=(w,h)=>{const e=document.createElement('canvas');e.width=Math.max(1,w|0);e.height=Math.max(1,h|0);return e};
const load=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=s});
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,seg=(t,a,d)=>cl((t-a)/d),out=x=>1-(1-x)**4,io=x=>x<.5?4*x**3:1-(-2*x+2)**3/2,back=x=>1+2.4*(x-1)**3+1.4*(x-1)**2,mix=(a,b,x)=>a+(b-a)*x;
const bounce=x=>x<.62?(x/.62)**2:x<.86?1-.09*(1-((x-.74)/.12)**2):1-.018*Math.max(0,1-((x-.93)/.07)**2);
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
const BR=35,BW=1.300,RB=6.500,TH=.19,sim={t:-1,b:[]};
const simReset=()=>{sim.t=0;sim.b=Array.from({length:16},(_,i)=>{const a=i*2.399,q=[6,14,20][i%3];return{x:Math.cos(a)*q,y:14-(i/16)*22,z:Math.sin(a)*q,u:0,v:0,w:0,d:i*3.700,a:i*1.300,on:1}})};
const simTo=t=>{if(sim.t<0||t<sim.t-.05)simReset();if(t-sim.t>12)sim.t=t-12;const h=1/120,lim=BR-BW-RB*1.060;while(sim.t<t){sim.t+=h;const T=sim.t,stir=T<3.200?seg(T,.25,.6):0;for(const[i,b]of sim.b.entries()){if(!b.on)continue;b.v+=120*h;if(stir){const R0=Math.hypot(b.x,b.z)||1,om=5.200+1.400*Math.sin(i*2.100);b.u+=((-b.z*om-b.u)*3.200-b.x*3)*h*stir;b.w+=((b.x*om-b.w)*3.200-b.z*3)*h*stir;b.v-=(120+95*Math.sin(T*(3.100+i%4*.7)+i*1.900))*h*stir*.92}const f=Math.exp(-(stir?.35:1.500)*h);b.u*=f;b.w*=f;b.v*=Math.exp(-.35*h);b.x+=b.u*h;b.y+=b.v*h;b.z+=b.w*h;b.d+=Math.hypot(b.u,b.v,b.w)*h}
 for(let k2=0;k2<4;k2++){for(let i=0;i<16;i++)for(let j=i+1;j<16;j++){const A=sim.b[i],B=sim.b[j];if(!A.on||!B.on)continue;const x=B.x-A.x,y=B.y-A.y,z=B.z-A.z,m=Math.hypot(x,y,z)||.01,o=2*RB-m;if(o>0){const nx=x/m,ny=y/m,nz=z/m,p=o/2;A.x-=nx*p;A.y-=ny*p;A.z-=nz*p;B.x+=nx*p;B.y+=ny*p;B.z+=nz*p;const rv=(B.u-A.u)*nx+(B.v-A.v)*ny+(B.w-A.w)*nz;if(rv<0){const J=-rv*.78;A.u-=nx*J;A.v-=ny*J;A.w-=nz*J;B.u+=nx*J;B.v+=ny*J;B.w+=nz*J}}}
  for(const b of sim.b){if(!b.on)continue;const m=Math.hypot(b.x,b.y,b.z);if(m>lim){const nx=b.x/m,ny=b.y/m,nz=b.z/m;b.x=nx*lim;b.y=ny*lim;b.z=nz*lim;const vn=b.u*nx+b.v*ny+b.w*nz;if(vn>0){b.u-=1.450*vn*nx;b.v-=1.450*vn*ny;b.w-=1.450*vn*nz}}if(b.y<-4){b.y=-4;if(b.v<0)b.v*=-.3}}}}};
const proj=b=>{const y=b.y*Math.cos(TH)+b.z*Math.sin(TH),z=b.z*Math.cos(TH)-b.y*Math.sin(TH);return[50+b.x,60+y,z/BR]};
const rball=(b,x,y,q,g=c)=>{const im=roll[((b.d/(TAU*RB)*24|0)%24+24)%24];g.save();g.translate(x,y);g.rotate(b.a);g.drawImage(im,-q,-q,2*q,2*q);g.restore();/* light stays top left whatever the spin */g.fillStyle=rg(x-q*.35,y-q*.45,q*1.500,'rgba(255,255,255,.20)',[.35,'rgba(255,255,255,0)'],[.7,'rgba(16,2,28,.16)'],'rgba(16,2,28,.62)');g.beginPath();g.arc(x,y,q*.99,0,TAU);g.fill()};
/* LED panel: text rasterised to a grid, one glowing dot per cell */
const lc=mk(8,8),ledc=new Map,led=(s,x,y,w,h,rows,col,al=1)=>{if(s.length>3&&/^-?\d+$/.test(s))rows=Math.round(rows*1.36);const cols=Math.round(rows*w/h),key=[s,x,y,w,h,rows].join();let[on,of]=ledc.get(key)||[];if(!on){lc.width=cols;lc.height=rows;const g=lc.getContext('2d',{willReadFrequently:true});g.font=`700 ${rows*1.16}px Ba,sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#fff';const m=g.measureText(s).width,sx=Math.min(1,cols*.985/m);g.setTransform(sx,0,0,1,cols/2,0);g.fillText(s,0,rows*.92);g.setTransform(1,0,0,1,0,0);const d=g.getImageData(0,0,cols,rows).data,q=w/cols;on=new Path2D;of=new Path2D;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const p=d[(j*cols+i)*4+3]>115?on:of,X=x+(i+.5)*q,Y=y+(j+.5)*q;p.moveTo(X+q*.4,Y);p.arc(X,Y,q*.4,0,TAU)}if(ledc.size>240)ledc.clear();ledc.set(key,[on,of])}c.fillStyle='rgba(255,255,255,.055)';c.fill(of);c.save();c.globalAlpha*=al;c.fillStyle=col;c.shadowColor=col;c.shadowBlur=9*cv.width/500;c.fill(on);c.shadowBlur=0;c.globalAlpha*=.45;c.fillStyle='#fff';c.scale(1,1);c.restore()};
const box=(x,y,w,h,r)=>{c.save();c.shadowColor='#0009';c.shadowBlur=26;c.shadowOffsetY=12;c.fillStyle=lg(0,y,0,y+h,'#3a3541','#17131c',[1,'#0c0910']);rr(x,y,w,h,r);c.fill();c.restore();c.lineWidth=.5;c.strokeStyle=lg(0,y,0,y+h,'#ffffff70','#ffffff10');rr(x+.25,y+.25,w-.5,h-.5,r);c.stroke()};
const conf=(t,x,y,n=90)=>{if(t<=0||t>4.500)return;n=n*FX|0;for(let i=0;i<n;i++){const a=i*2.399,v=38+(i*37%60),T=t,X=x+Math.cos(a)*v*(1-Math.exp(-2.200*T))*.9,Y=y+Math.sin(a)*v*(1-Math.exp(-2.200*T))*.8-22*(1-Math.exp(-3*T))+11*T*T;c.save();c.globalAlpha=cl((4.500-t)/1.2);c.translate(X,Y);c.rotate(a+T*(2+i%5));c.scale(1,Math.cos(T*(5+i%4)+i));c.fillStyle=[GR,LI,RE,WH,'#ffd34d'][i%5];c.fillRect(-1.100,-.6,2.200,1.200);c.restore()}};
const beam=(x,y,a,l,w,o)=>{c.save();c.translate(x,y);c.rotate(a);c.globalCompositeOperation='screen';c.fillStyle=lg(0,0,0,l,'rgba(225,210,255,0)',[.10,`rgba(225,210,255,${o})`],'rgba(225,210,255,0)');c.globalAlpha*=.30;for(const k2 of[1.120,.92,.72,.50]){c.beginPath();c.moveTo(-2*k2,0);c.lineTo(-w*k2,l);c.lineTo(w*k2,l);c.lineTo(2*k2,0);c.fill()}c.restore()};
const plate=(n,p,x,y,w,hot)=>{c.save();c.shadowColor='#0008';c.shadowBlur=6;c.shadowOffsetY=2;c.fillStyle='#fff';rr(x-w/2,y,w,w*.55,1);c.fill();c.restore();c.save();rr(x-w/2,y,w,w*.55,1);c.clip();c.fillStyle=lg(0,y+w*.25,0,y+w*.55,hot?'#2bf5a6':'#451058',hot?'#00cf7b':'#2c073a');c.fillRect(x-w/2,y+w*.255,w,w*.3);c.restore();fit(n,x,y+w*.205,Math.min(w*.235,w*1.750/n.length),w*.94,PU);if(p!==null)tx(p,x,y+w*.49,w*.275,hot?PU:WH)};
const team=(rows,t,wet)=>{const a=out(seg(t,.1,.9)),H=110;c.save();c.globalAlpha*=a;c.translate(50,H);c.scale(mix(1.250,1,a),mix(.55,1,a));c.translate(-50,-H);c.drawImage(IM.pitch,-4,0,108,H);if(wet){c.save();c.globalCompositeOperation='multiply';c.fillStyle='rgba(60,70,120,.55)';c.beginPath();c.moveTo(9,0);c.lineTo(91,0);c.lineTo(106,H);c.lineTo(-6,H);c.fill();c.restore()}c.restore();let n=0;
 rows.forEach((r,j)=>r.forEach(([nm,tm,p,cp],i)=>{const z=.9+j*.035,x=50+(i-(r.length-1)/2)*(r.length>4?20.300:r.length>3?23:27),y=2.500+j*26.500,s=seg(t,.8+n++*.13,.75);if(!s)return;const b=bounce(s);soft(x,y+16.500,8.500,2.600,.55*b);const big=cp=='TC'?1+.05*Math.sin(t*4)*seg(t,3.200,.5):1;if(cp=='TC'&&t>3){c.save();c.globalCompositeOperation='screen';c.fillStyle=rg(x,y+8,19,'rgba(0,230,138,.55)','rgba(0,230,138,0)');c.fillRect(x-20,y-12,40,40);c.restore()}at(x,y+8-(1-b)*70,()=>shirt(kit(tm,0),0,-8,15.500),z*big,0,cl(s*4));const q=out(seg(t,1.350+n*.13,.4));if(q)at(x,y+15,()=>{c.scale(1,q);plate(nm,p,0,0,18.300,p>8)},z);if(cp&&q)at(x+7,y+2.500,()=>{c.fillStyle='#12021a';c.beginPath();c.arc(0,0,3.400,0,TAU);c.fill();c.lineWidth=.6;c.strokeStyle='#fff';c.stroke();tx(cp,-.2,1.500,cp=='TC'?3.700:4.500,WH)},back(q))}))};
const cloth=(x,y,w,n,cnt,s,mark)=>{const hot=cnt>1,h=w*.50,g=hot?['#006b41','#00d882','#43f7b4','#00b86e','#005f3a']:['#12021a','#4b1360','#6d2688','#360a47','#0e0214'];c.save();c.translate(x,y);c.scale(s,1);
 c.fillStyle=lg(-w/2,0,w/2,0,g[4],g[0],g[4]);c.beginPath();c.ellipse(0,0,w/2,w*.11,0,0,TAU);c.fill();
 const P=()=>{c.beginPath();c.moveTo(-w/2,0);c.quadraticCurveTo(-w*.46,w*.125,0,w*.135);c.quadraticCurveTo(w*.46,w*.125,w/2,0);c.lineTo(w*.485,h);c.quadraticCurveTo(w*.44,h+w*.125,0,h+w*.135);c.quadraticCurveTo(-w*.44,h+w*.125,-w*.485,h);c.closePath()};
 soft(0,h+w*.17,w*.5,w*.07,.45);P();c.fillStyle=lg(-w/2,0,w/2,0,...g);c.fill();c.save();P();c.clip();c.strokeStyle='#fff';c.lineWidth=.14;c.globalAlpha=.13;for(let i=-16;i<17;i++){const X=Math.sin(i/16*1.500)*w/2;c.beginPath();c.moveTo(X,-2);c.lineTo(X*.98,h+6);c.stroke()}c.globalAlpha=1;c.lineWidth=w*.035;c.strokeStyle=hot?PU:LI;for(const o of[w*.06,h-w*.03]){c.beginPath();c.moveTo(-w/2,o);c.quadraticCurveTo(-w*.46,o+w*.125,0,o+w*.135);c.quadraticCurveTo(w*.46,o+w*.125,w/2,o);c.stroke()}c.restore();tx(mark||'C',-.3,h*.5+w*.225,w*.40,hot?PU:WH);c.restore();fit(n+(hot?' x'+cnt:''),x,y+h+w*.36,w*.235,w*1.14,PU)};
let bp=null;
const arrow=(x,y,r,col,d)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.fillStyle='#12021a';c.beginPath();c.moveTo(x,y-r*.58*d);c.lineTo(x+r*.56,y+r*.12*d);c.lineTo(x+r*.2,y+r*.12*d);c.lineTo(x+r*.2,y+r*.56*d);c.lineTo(x-r*.2,y+r*.56*d);c.lineTo(x-r*.2,y+r*.12*d);c.lineTo(x-r*.56,y+r*.12*d);c.fill()};
/* two confetti cannons, then a slow fall that keeps going */
const PC=[GR,LI,RE,WH,'#ffd34d','#ff9ad0'];
const piece=(x,y,a,f,i,z)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(1,Math.cos(f));c.fillStyle=PC[i%6];if(i%5==0){c.beginPath();c.arc(0,0,1.150*z,0,TAU);c.fill()}else if(i%7==0){c.strokeStyle=PC[i%6];c.lineWidth=.7*z;c.beginPath();for(let j=0;j<7;j++)c.lineTo(j*1.200*z-3.600*z,Math.sin(j*1.600+f)*1.100*z);c.stroke()}else c.fillRect(-1.500*z,-.8*z,3*z,1.600*z);c.restore()};
const cannon=(t,y0,n=130)=>{if(t<=0||t>5)return;n=n*FX|0;for(let i=0;i<n;i++){const L=i%2?1:-1,h=(i*.6180339)%1,h2=(i*.7548777)%1,v=95+h*125,an=.35+h2*.62,dr=1-Math.exp(-1.900*t),x=50-L*62+L*Math.cos(an*1.350)*v*dr*.62+Math.sin(t*2.500+i)*2,y=y0-Math.sin(an*1.350)*v*dr*.95+19*t*t*(.7+h2*.5);c.globalAlpha=cl((5-t)/1.200)*(t>.7?cl((y0-8-y)/9):1);piece(x,y,i+t*(2+i%4),t*(5+i%5)+i,i,1+.5*h);c.globalAlpha=1}};
const fallc=(t,H,n=46)=>{if(t<=0)return;n=n*FX|0;for(let i=0;i<n;i++){const h=(i*.6180339)%1,sp=11+h*13,y=((i*37.700+t*sp)%(H+30));if(t*sp<y-0&&t*sp<(H+30))if(t*sp-y+i*.0<-0)continue;const x=(i*61.800%112)-6+Math.sin(t*1.300+i)*4;c.globalAlpha=.9*cl(t);piece(x,y-15,i+t*(1+i%3),t*(3+i%4)+i,i,.75+.5*h);c.globalAlpha=1}};
const fog=(t,y,o)=>{c.save();c.globalCompositeOperation='screen';for(let i=0;i<9;i++){const x=50+Math.sin(t*.22+i*2.100)*58,Y=y+Math.sin(t*.4+i*1.700)*4,R0=26+i%3*8;c.fillStyle=rg(x,Y,R0,`rgba(150,95,205,${o*.30})`,'rgba(120,60,180,0)');c.save();c.translate(0,Y*.62);c.scale(1,.38);c.beginPath();c.arc(x,Y,R0,0,TAU);c.fill();c.restore()}c.restore()};

const UP=s=>s.toUpperCase().replace(/^MCG/,'McG');
const sign=n=>(n>0?'+':n<0?'-':'')+many(Math.abs(n),'point');
/* duga imena sa crticom: Maitland-Niles je M.-Niles */
const short=n=>n.length>10&&n.includes('-')?n[0]+'.-'+n.slice(n.indexOf('-')+1):n;
const rowsOf=L=>L.rows.map(r=>r.map(p=>[short(p.n),p.t,p.pts,p.cap]));
const lineLabel=L=>`Your gameweek ${L.gw} line-up, ${many(L.points,'point')}: `+L.xi.map(p=>p.n+' '+p.pts).join(', ');
const rankLabel=D=>{if(D.ranks.length<2)return'';const b=D.ranks.reduce((a,x)=>x.rank<a.rank?x:a),w=D.ranks.reduce((a,x)=>x.rank>a.rank?x:a);return`Overall rank: best ${ord(b.rank)} after gameweek ${b.gw}, worst ${ord(w.rank)} after gameweek ${w.gw}, ${ord(D.rank)} after gameweek ${D.last}. ${many(D.green,'green arrow')}, ${many(D.red,'red arrow')}, ${many(D.streak,'green arrow')} in a row`};
/* natpisi na grafikonu: najbolji iznad, najgori ispod, a trenutni tamo gdje ne pokriva ni liniju ni druge natpise */
const rankTags=(D,P)=>{const n=P.length,ks=D.ranks.map(r=>r.rank),bi=ks.indexOf(Math.min(...ks)),wi=ks.indexOf(Math.max(...ks)),now=n-1,gwn=i=>'GW'+D.ranks[i].gw;
 const wid=s=>{c.save();c.setTransform(1,0,0,1,0,0);c.font=fnt(s,84);const w=c.measureText(s).width/10;c.restore();return w},boxOf=T=>{const w=Math.max(wid(T.s),wid(T.g)*.6),x=T.al=='left'?T.x:T.al=='right'?T.x-w:T.x-w/2;return[x,T.y-6.6,x+w,T.y+6]},hitB=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
 const line=[];for(let i=0;i<n-1;i++)for(let j=0;j<=12;j++)line.push([mix(P[i][0],P[i+1][0],j/12),mix(P[i][1],P[i+1][1],j/12)]);
 const cost=(T,o)=>{const b=boxOf(T);let v=0;for(const q of o)v+=hitB(b,boxOf(q))*4;for(const[x,y]of line)if(x>b[0]-.8&&x<b[2]+.8&&y>b[1]-.6&&y<b[3]+.6)v+=3;const[x,y]=P[now];if(T.j!=now-.5||1){const dx=Math.max(b[0]-x,0,x-b[2]),dy=Math.max(b[1]-y,0,y-b[3]);if(Math.hypot(dx,dy)<4.4)v+=30}v+=Math.max(0,-1-b[0])*50+Math.max(0,b[2]-101)*50+Math.max(0,b[3]-94.5)*40+Math.max(0,-b[1]-1)*40;return v};
 const best=(L,o)=>L.map((T,i)=>[cost(T,o)+i*.4,T]).sort((a,b)=>a[0]-b[0])[0][1],tags=[];
 {const[x,y]=P[bi],s=ord(ks[bi]),g=bi==now?'Now, your best':gwn(bi),B={j:bi==now?now-.5:bi,s,g,col:GR};tags.push(best([{...B,x:x+5.7,y:y-5.8,al:'left'},{...B,x:x-5.7,y:y-5.8,al:'right'},{...B,x:Math.min(99,x+3),y:y-11.5,al:x>60?'right':'center'},{...B,x:Math.max(1,x-4),y:y-11.5,al:'left'}],[]))}
 {const[x,y]=P[wi],s=ord(ks[wi]),g=wi==now?'Now':gwn(wi),w=wid(s)/2,B={j:wi==now?now-.5:wi,s,g,col:RE};tags.push(best([{...B,x:cl(x+1.2,w,100-w),y:y+10.9,al:'center'},{...B,x:cl(x+1.2,w,100-w),y:y+12.4,al:'center'},{...B,x:x-6,y:y+3,al:'right'},{...B,x:x+6,y:y+3,al:'left'}],tags))}
 if(bi!=now&&wi!=now){const y=P[now][1],B={j:now-.5,s:ord(ks[now]),g:'Now',col:ks[now]<=ks[now-1]?GR:RE,x:99,al:'right'};tags.push(best([-14.5,12.5,-18,16,-22,20,-28,26,-34,32].map(d=>({...B,y:y+d})),tags))}
 return tags};
const rankScene=D=>{const K2=D.ranks.map(r=>r.rank),N=K2.length-1;if(N<1)return()=>{};const L=Math.log10;let lo=L(Math.min(...K2)*.776),hi=L(Math.max(...K2)*1.247);if(hi-lo<.6){const m=(.6-hi+lo)/2;lo-=m;hi+=m}
 const P=K2.map((r,i)=>[4+i*91.95/N,13+(L(r)-lo)/(hi-lo)*63]),dot=.95*Math.min(1,Math.sqrt(20/N));let tags=null;return t=>{tags??=rankTags(D,P);const q=io(seg(t,.6,4.200))*N,i=Math.min(N-1,q|0),f=q-i,bx=mix(P[i][0],P[i+1][0],f),by=mix(P[i][1],P[i+1][1],f);c.strokeStyle='#ffffff1c';c.lineWidth=.25;for(let g=0;g<5;g++){c.beginPath();c.moveTo(0,13+g*16);c.lineTo(100,13+g*16);c.stroke()}
 const pa=()=>{c.beginPath();c.moveTo(...P[0]);for(let j=1;j<=i;j++)c.lineTo(...P[j]);c.lineTo(bx,by)};pa();c.lineTo(bx,90);c.lineTo(P[0][0],90);c.fillStyle=lg(0,13,0,90,'rgba(0,230,138,.42)','rgba(0,230,138,0)');c.fill();c.lineJoin=c.lineCap='round';for(let j=0;j<=i;j++){const up=K2[j+1]<=K2[j];c.beginPath();c.moveTo(...P[j]);c.lineTo(...(j<i?P[j+1]:[bx,by]));c.strokeStyle=up?GR:RE;c.shadowColor=up?GR:RE;c.shadowBlur=14;c.lineWidth=1.500;c.stroke()}c.shadowBlur=0;P.forEach(([x,y],j)=>{if(j<=q){c.fillStyle='#fff';c.beginPath();c.arc(x,y,dot,0,TAU);c.fill()}});
 bp??=mk(110,110);football(bp,.4,q*2.600);soft(bx,by+4.300,4,1,.5);c.drawImage(bp,bx-4,by-4,8,8);const tg=({j,s,g,x,y,col,al})=>{const a=back(seg(q,j-.1,.7));if(q>j-.1)at(x,y,()=>{tx(s,0,0,8.400,col,al);tx(g,0,5.600,5,WH,al)},cl(a,0,1.1))};tags.forEach(tg);
 let g=0,rd=0,ru=0,bs=0;const J=Math.floor(q+.02);for(let j=1;j<=J;j++){if(K2[j]<K2[j-1]){g++;ru++;bs=Math.max(bs,ru)}else{if(K2[j]>K2[j-1])rd++;ru=0}}const last=J>0&&K2[J]<=K2[J-1],pu=J>0&&J<N?1+.10*(1-cl((q-J)*3)):1,en=out(seg(t,.4,.7));
 [[g,g==1?'green arrow':'green arrows',GR,1,last],[rd,rd==1?'red arrow':'red arrows',RE,-1,!last],[bs,bs==1?'green in a row':'greens in a row','#ffd34d',1,0]].forEach(([n,lb,col,dir,hit],m)=>{const fin=m==2?1+.06*Math.sin(t*4)*seg(t,5,.4):1;at(16+m*34,108+(1-en)*14,()=>{c.fillStyle='#ffffff14';rr(-16,-12,32,25,3.500);c.fill();c.lineWidth=.5;c.strokeStyle=col+'90';c.stroke();c.save();c.shadowColor=col;c.shadowBlur=16;arrow(-7.200,-2.300,5,col,dir);c.restore();tx(n,6,3,16.500,WH);tx(lb,0,10,4.700,col)},(hit?pu:1)*fin,0,en)})}};
/* trake kapitena: 1 do 3 su veće, preko 9 se skupljaju u devetu */
const capsScene=D=>{const L=D.captains.length>9?[...D.captains.slice(0,8).map(x=>[x.n,x.count]),[`+${D.captains.length-8} more`,1,'+'+(D.captains.length-8)]]:D.captains.map(x=>[x.n,x.count]),n=L.length;
 const at1=n==1?[[50,14,66]]:n==2?[[26,24,44],[74,24,44]]:n==3?[[26,6,40],[74,6,40],[50,54,40]]:n==4?[[27,8,36],[73,8,36],[27,54,36],[73,54,36]]:L.map((_,i)=>[17+i%3*33,(n<7?22:5)+(i/3|0)*34,28]);if(n==5)at1.splice(3,2,[33.5,56,28],[66.5,56,28]);
 return t=>L.forEach(([m,q,k2],i)=>{const s=seg(t,.4+i*.24,.9);if(!s)return;const e=out(s),[x,y,w]=at1[i];c.save();c.globalAlpha=cl(s*3);cloth(x,y+(1-e)*-16,w,m,q,Math.cos((1-e)*Math.PI*2.500+Math.sin(t*.9+i)*.10),k2);c.restore()})};
/* gol: pogođena kola u mreži, ostala pored ili preko; što ih je više, lopte su manje */
const goalPlan=D=>{const H=D.perfect.map(x=>x.gw),miss=D.gws.filter(g=>!H.includes(g)),n=H.length,m=miss.length;
 let pos=[[7,13],[21,6],[35.500,11],[50,4],[64.500,11],[79,6],[93,13],[4,31],[96,31],[4,48],[96,48],[5,64],[95,64],[50,16]],mr=4;
 if(m>14){mr=m>26?2.7:3.2;pos=[];const cols=m>26?10:8;for(let r=0;r<3;r++)for(let i=0;i<cols;i++)pos.push([mix(5,95,(i+(r%2?.5:0))/(cols-.5)),3+r*(m>26?7.2:7.6)]);for(const y of[33,45,57,68])pos.push([4.5,y],[95,y])}
 const r=n<=2?8.5:n==3?7.2:n<=6?5.6:n<=8?5.2:n<=12?4.2:n<=20?3.2:2.6,cols=n<=3?n:n<=6?3:n<=12?4:n<=20?5:8,rows=Math.ceil(n/cols)||1,dt=Math.min(.8,2.4/Math.max(1,n-1)),rowH=42/rows;
 const hits=H.map((g,i)=>{const R0=i/cols|0,k2=R0==rows-1?n-cols*(rows-1):cols,gap=n==2?34:Math.min(60/cols,24);return[50+(i%cols-(k2-1)/2)*gap,rows==1?46:28+R0*rowH+(rowH-3.05*r)/2+r,g,2.900+i*dt,r]});return{miss,pos,hits,mr}};
/* klupa: najbolji u sredini, pa lijevo i desno */
const seats=B=>[3,1,0,2,4].map(i=>B[i]?[short(B[i].n),B[i].t,B[i].pts,B[i].gw]:[]);
const boards=D=>[D.moves.best,D.moves.worst].filter(Boolean).map(m=>['GAMEWEEK '+m.gw,UP(m.out.n),m.out.pts,UP(m.in.n),m.in.pts]);
const clues=D=>[[D.star.starts,D.star.starts==1?'start':'starts'],D.star.caps?[D.star.caps,D.star.caps==1?'armband':'armbands']:[D.star.owned,D.star.owned==1?'week in your squad':'weeks in your squad'],[D.star.top,'points in one week']].map(([a,b])=>[String(a),b]);
/* čipovi: iskorišteni sa pečatom, a oni koji još čekaju su blijedi */
const CH={bboost:['BB','Bench Boost','#7b4fd0','#c9aef7'],'3xc':['3x','Triple Captain','#b8860b','#ffe48a'],freehit:['FH','Free Hit','#a3122a','#ff7487'],wildcard:['WC','Wildcard','#134a9c','#7cc4ff']};
const chipCards=(D,left)=>{const half=g=>D.last<20||g>=20,used=D.chips.map(x=>[...(CH[x.chip]||['?','Chip','#4a4256','#a59cb3']),x.gw]),rest=left?Object.entries(CH).filter(([k2])=>!D.chips.some(x=>x.chip==k2&&half(x.gw))).map(([,v])=>[v[0],v[1],'#2a1a38','#6f5a86',0]):[];return[...used,...rest].slice(0,8).map(([a,n,d1,d2,g])=>[a,n,g,d1,d2])};
const chipScene=(D,left)=>{const cards=chipCards(D,left),n=cards.length,z=n>4?.66:1,rows=Math.ceil(n/3),X=i=>{if(n<5)return 25.5+i%2*49;const m=(i/3|0)==rows-1?n-3*(rows-1):3;return 50+(i%3-(m-1)/2)*33},Y=i=>n>4?52+((i/3|0)-(rows-1)/2)*36:26+(i/2|0)*53,dl=n>4?.16:.28;return t=>{cards.forEach(([a,n,g,d1,d2],i)=>{const s=seg(t,.3+i*dl,.9);if(!s)return;const e=out(s),x=X(i),y=Y(i),fl=Math.cos((1-e)*Math.PI*1.500);at(mix(50,x,e),mix(140,y,e),()=>{c.scale(Math.abs(fl)*z||.01,z);if(!g)c.globalAlpha*=.62;c.save();c.shadowColor='#0008';c.shadowBlur=22;c.shadowOffsetY=10;c.fillStyle=lg(-22,-24,22,24,d2,d1,'#12021a');rr(-23,-24.500,46,49,4);c.fill();c.restore();c.save();rr(-23,-24.500,46,49,4);c.clip();const ga=c.globalAlpha;c.globalAlpha*=.14;c.strokeStyle='#fff';c.lineWidth=.5;for(let j=-12;j<13;j++){c.beginPath();c.moveTo(j*4-24,-26);c.lineTo(j*4+24,26);c.stroke()}c.globalAlpha=ga;const sh=((t*.35+i*.2)%1.600)*110-65;c.fillStyle=lg(sh-14,0,sh+14,0,'#fff0','#ffffff66','#fff0');c.fillRect(-24,-25,48,50);c.restore();c.lineWidth=.6;c.strokeStyle='#ffffff90';rr(-21.500,-23,43,46,3);c.stroke();tx(a,-.5,9,23,WH);tx(n,0,18.500,6.800,WH)},1,(1-e)*.6+[-.03,.02,.02,-.03][i%4]);const q=seg(t,1.900+i*dl*1.25,.22);if(q&&g)at(x+4*z,y-16.500*z,()=>{c.fillStyle='#fff';rr(-14.500,-5,29,10,1.500);c.fill();c.strokeStyle=RE;c.lineWidth=.9;rr(-13.500,-4,27,8,1);c.stroke();tx('USED GW'+g,0,2.200,6.300,'#d8203a')},mix(3,1,q)*z,-.13,q)})}};
const TYPES=['The Sheep','The Tinkerer','The Hoarder','The Ghost','The Accountant','The Gambler'];
const cardLabel=D=>`Your summary card: ${D.team}, ${D.type}, ${many(D.total,'point')}`+(D.top?`, top ${D.top}% overall`:'')+`, best gameweek ${D.best.points}, ${D.bench} left on the bench, ${many(D.captains.length,'captain')}, ${D.star.n} ${D.star.pts} points`;
/* ekrani: b je pozadina, f boja teksta, w bijelo dugme, H visina crteža u prostoru širokom 100 */
const story=(D,T)=>[
{b:'#2c073a',f:WH,...T.intro,n:'Kick off',H:112,l:`${D.name} walks down a red carpet past trophies and pictures, and out into a full stadium`,d:hall.scene(D)},
page(D,T.avg),
T.rank&&{b:'#2c073a',f:WH,...T.rank,H:121,l:rankLabel(D),d:rankScene(D)},
{b:'#00d882',f:PU,...T.best,H:112,l:lineLabel(D.best),d(t){team(rowsOf(D.best),t)}},
{b:'#1b0326',f:WH,...T.worst,H:112,l:lineLabel(D.worst)+', in the rain',d(t){team(rowsOf(D.worst),t,1);c.lineCap='round';for(let i=0;i<120*FX;i++){const z=.5+(i%7)/9,y=((i*53.700+t*150*z)%140)-20,x=(i*37.300%130)-10-y*.16;if(y>108)continue;c.strokeStyle=`rgba(205,220,255,${.13+.2*(z-.5)})`;c.lineWidth=.22*z;c.beginPath();c.moveTo(x,y);c.lineTo(x-1.100*z,y+7*z);c.stroke()}for(let i=0;i<16*FX;i++){const u=(t*1.700+i*.377)%1,x=12+(i*41+Math.floor(t*1.700+i*.377)*29)%78,y=30+(i*23+Math.floor(t*1.700+i*.377)*17)%74;c.strokeStyle=`rgba(225,235,255,${.4*(1-u)})`;c.lineWidth=.25;c.beginPath();c.ellipse(x,y,2.400*u,.8*u,0,0,TAU);c.stroke()}}},
{b:'#cbb5ee',f:PU,...T.caps,H:102,l:'Captains: '+D.captains.map(x=>x.n+' '+x.count).join(', '),d:capsScene(D)},
(G=>({b:'#0e6b3a',f:WH,...T.perfect,w:1,H:92,l:D.perfect.length?`In the goal: gameweek ${D.perfect.map(x=>x.gw+' with '+x.n).join(', ')}. The other ${D.weeks-D.perfect.length} wide or over.`:`Nothing in the goal, all ${D.weeks} wide or over`,d(t){
 const{miss,pos,hits,mr}=G;
 c.save();c.beginPath();c.moveTo(-10,73);c.lineTo(110,73);c.lineTo(120,100);c.lineTo(-20,100);c.clip();c.drawImage(IM.pitch,0,500,880,360,-14,72,128,28);c.fillStyle=lg(0,73,0,100,'#0e6b3a00',[.45,'#0e6b3a30'],'#0e6b3a');c.fillRect(-20,72,140,29);c.restore();
 const W=(x,y)=>{let d=0;for(const[X,Y,,h]of hits){const s=t-h-.55;if(s>0)d+=Math.exp(-((x-X)**2+(y-Y)**2)/190)*(1.200*Math.exp(-s*2.200)*Math.cos(s*9)+.5)}return[x+(x-50)*-.05*d,y+d*2.600]};
 c.strokeStyle='rgba(255,255,255,.50)';c.lineWidth=.28;for(let i=0;i<=20;i++){c.beginPath();for(let j=0;j<=12;j++){const x=mix(17,83,i/20),y=mix(26,70,j/12),p=W(x+(50-x)*.07*(1),y);j?c.lineTo(...p):c.moveTo(...p)}c.stroke()}for(let j=0;j<=13;j++){c.beginPath();for(let i=0;i<=20;i++){const x=mix(17,83,i/20),y=mix(26,70,j/13),p=W(x+(50-x)*.07,y);i?c.lineTo(...p):c.moveTo(...p)}c.stroke()}
 c.strokeStyle='rgba(255,255,255,.35)';for(const s of[-1,1])for(let j=0;j<9;j++){c.beginPath();c.moveTo(50+s*35,26+j*5.800);c.lineTo(50+s*30.700,26+j*5.500);c.stroke()}
 soft(15,74,5,1.200,.6);soft(85,74,5,1.200,.6);const po=(x,y,w,h,v)=>{c.fillStyle=v?lg(0,y,0,y+h,'#fff','#e9eef5','#8f9bab'):lg(x,0,x+w,0,'#aab4c2','#fff','#fff','#8f9bab');rr(x,y,w,h,.8);c.fill()};po(13.500,24,2.800,50);po(83.700,24,2.800,50);po(13.500,23,73,2.800,1);
 const kick=(x,y,g,s,hit,i)=>{const q=seg(t,s,.6);if(!q)return;const e=1-(1-q)**2,X=mix(50,x,e),Y=mix(104,y,e)-Math.sin(q*Math.PI)*8,r=mix(12,hit?hit:mr,e);const set=hit&&t>s+.6?Math.sin(Math.min(1,(t-s-.6)*1.500)*Math.PI/2)*1.500:0;at(X,Y+set,()=>c.drawImage(balls[i%8],-r,-r,2*r,2*r),1,(1-e)*9);if(q==1){const a=back(seg(t,s+.6,.3));hit?at(x,y+13*hit/8.5+set,()=>{c.fillStyle=GR;rr(-8.500,-4.400,17,8.800,4.400);c.fill();tx('GW'+g,0,2.400,7,PU)},a*Math.max(hit/8.5,.4)):at(x+5.200*mr/4,y+mr,()=>{c.fillStyle='#12021a';c.beginPath();c.arc(0,0,2.700,0,TAU);c.fill();tx(g,-.2,1.400,4,WH)},a*mr/4)}};
 miss.forEach((g,i)=>kick(...pos[i],g,.5+i*Math.min(.14,1.96/miss.length),0,i));hits.forEach((h,i)=>kick(h[0],h[1],h[2],h[3],h[4],i+3))}}))(goalPlan(D)),
{b:'#cbb5ee',f:PU,...T.bench,H:92,l:D.benchTop.length?'Benched: '+D.benchTop.map(x=>`${x.n} ${x.pts} in gameweek ${x.gw}`).join(', '):'An empty dugout',d(t){const e=out(seg(t,.1,.9));c.save();c.globalAlpha=e;c.translate(0,(1-e)*14);
 c.save();c.beginPath();c.moveTo(-20,74);c.lineTo(120,74);c.lineTo(120,98);c.lineTo(-20,98);c.clip();c.drawImage(IM.pitch,0,560,880,300,-20,72,140,26);c.fillStyle=lg(0,74,0,98,'#cbb5ee00',[.35,'#cbb5ee20'],'#cbb5ee');c.fillRect(-20,73,140,26);c.restore();
 c.fillStyle=lg(0,4,0,74,'#1c0a28','#2e1440','#150620');c.beginPath();c.moveTo(1,74);c.lineTo(1,24);c.quadraticCurveTo(1,5,20,5);c.lineTo(80,5);c.quadraticCurveTo(99,5,99,24);c.lineTo(99,74);c.fill();
 for(let i=0;i<5;i++){const x=14.500+i*17.750,on=seg(t,1+i*.45,.25);c.save();c.globalCompositeOperation='screen';c.globalAlpha*=on;c.fillStyle=lg(0,12,0,70,'rgba(210,190,255,.55)','rgba(210,190,255,0)');c.beginPath();c.moveTo(x-2.500,12);c.lineTo(x+2.500,12);c.lineTo(x+10,72);c.lineTo(x-10,72);c.fill();c.restore();
  const g=(a,b)=>lg(x-8,0,x+8,0,a,b,b,a);c.fillStyle=g('#0f0a14','#3b3345');rr(x-7.900,24,15.800,40,[6,6,2,2]);c.fill();c.fillStyle=g('#241d2c','#5a5066');rr(x-6.100,25.500,12.200,36,[5,5,1,1]);c.fill();c.strokeStyle='#ffffff2e';c.lineWidth=.3;c.setLineDash([.9,.7]);rr(x-5.300,26.500,10.600,34,[4.500,4.500,1,1]);c.stroke();c.setLineDash([]);c.fillStyle=lg(0,61,0,70,'#6a6078','#2a2333','#120c18');c.beginPath();c.moveTo(x-7.300,61);c.lineTo(x+7.300,61);c.lineTo(x+8.600,68);c.quadraticCurveTo(x,71,x-8.600,68);c.fill()}
 c.fillStyle=lg(0,70,0,74,'#8d849a','#2a2333');c.fillRect(3,70.500,94,2.200);c.restore();
 seats(D.benchTop).forEach(([n,tm,p,g],i)=>{if(!n)return;const x=14.500+i*17.750,s=seg(t,1.150+i*.45,.7);if(!s)return;const b=bounce(s);at(x,30-(1-b)*50,()=>shirt(kit(tm,0),0,0,17.300),1,(1-b)*.4,cl(s*4));const q=out(seg(t,1.700+i*.45,.4));if(q)at(x,50,()=>{c.scale(1,q);plate(n,p,0,0,16.400,1)});if(q)at(x,66.700,()=>tx('GW'+g,0,0,4.800,WH),1,0,q)});
 c.save();c.globalAlpha=e;c.lineWidth=2;c.strokeStyle=lg(0,3,0,74,'#f4f0fa','#8d849a','#4a4256');c.beginPath();c.moveTo(1,74);c.lineTo(1,24);c.quadraticCurveTo(1,5,20,5);c.lineTo(80,5);c.quadraticCurveTo(99,5,99,24);c.lineTo(99,74);c.stroke();c.fillStyle='rgba(255,255,255,.10)';c.beginPath();c.moveTo(20,6);c.lineTo(46,6);c.lineTo(24,72);c.lineTo(3,72);c.lineTo(3,24);c.quadraticCurveTo(3,6,20,6);c.fill();c.restore();const u=seg(t,.7,.3);if(u)led('SUBSTITUTES',19,8.300,62,8.300,13,'#1dffa2',u)}},
T.moves&&{b:'#e8344b',f:WH,...T.moves,w:1,H:106,l:boards(D).map(b=>`${b[0]}: ${b[1]} out ${b[2]}, ${b[3]} in ${b[4]}`).join('. '),d(t){boards(D).forEach(([g,o,a,n,b],i,A)=>{const s=seg(t,.3+i*2.300,.9);if(!s)return;const e=back(s);at(50,54*i+(A.length>1?25:52)+(1-e)*70,()=>{c.fillStyle=lg(-6,0,6,0,'#2a2430','#8d849a','#2a2430');rr(-11,-26,22,8,4);c.fill();c.fillStyle='#e8344b';rr(-7.500,-23.800,15,5,2.500);c.fill();box(-49,-22,98,47,5);tx(g,0,-14,6.200,WH);c.fillStyle='#07050a';rr(-46,-11.500,45,33.500,2);c.fill();rr(1,-11.500,45,33.500,2);c.fill();fit('OUT '+o,-23.500,-4.500,6.600,42,'#ff8593');fit('IN '+n,23.500,-4.500,6.600,42,'#5cf5b8');const T=t-1.100-i*2.300,q=out(cl(T/1.200)),v=T>0;led(v?Math.round(a*q)+'':'',-43,-2,39,21.500,20,'#ff4a5f',cl(T*4));led(v?Math.round(b*q)+'':'',4,-2,39,21.500,20,'#1dffa2',cl(T*4))},1,(1-e)*.16,cl(s*4))})}},
{b:'#1b0326',f:WH,...T.var,at:5.600,ml:'5.6em',H:104,l:`Without any changes you would have ${D.untouched} points. You have ${D.total}, so the difference is ${sign(D.gain)}.`,d(t){const W=D.moves.all?'transfers':'calls',G=D.gain>0?[`Decision: ${W} stand`,GR,'#00b86e','#008f56','0,230,138',PU]:D.gain<0?[`Decision: ${W} overturned`,RE,'#c22138','#a3122a','255,74,95',WH]:['Decision: no clear error',LI,'#9a7fd0','#7a5cb0','203,181,238',PU],top=Math.max(D.total,D.untouched,1)*1.008;
 const e=back(seg(t,.2,.9));at(0,(1-e)*-80,()=>{c.fillStyle=lg(46,0,54,0,'#2a2430','#a59cb3','#2a2430');c.fillRect(46.500,74,7,24);c.fillStyle=lg(0,96,0,101,'#8d849a','#1c1622');rr(28,96,44,5,2);c.fill();soft(50,102,32,3,.6);box(-1,0,102,76,5);c.fillStyle='#050308';rr(3,4,94,66,2.500);c.fill();
 c.save();rr(3,4,94,66,2.500);c.clip();const on=seg(t,1,.12);if(on){const dec=t>5.300,ck=t<5.300;c.fillStyle=lg(0,4,0,70,'#1d0b33','#0c0418');c.fillRect(3,4,94,66);c.fillStyle=lg(0,4,0,17,dec?G[1]:'#6d2ae0',dec?G[2]:'#4a14a8');c.fillRect(3,4,94,13);tx('VAR',9,14,11,dec?G[5]:WH,'left');const dots='.'.repeat(1+Math.floor(t*3)%3);fit(dec?G[0]:'Checking'+dots,31,13.200,dec?7:7.600,64,dec?G[5]:WH,'left');
 if(t<2.900){const a=seg(t,1.200,.3);c.globalAlpha=a;tx('Possible',50,38,12,WH);tx('waste of time',50,50,12,WH);c.globalAlpha=1}else{[[D.first==1?'Untouched August team':'Untouched first team',D.untouched,LI,'#7a5cb0'],['Your team',D.total,D.gain<0?RE:GR,D.gain<0?'#a3122a':'#008f56']].forEach(([n,v,c1,c2],i)=>{const q=out(seg(t,3+i*.7,1.300)),y=24+i*16.500;c.globalAlpha=seg(t,2.900+i*.7,.25);tx(n,8,y,5.600,WH,'left');c.fillStyle='#ffffff14';rr(8,y+1.800,66,7.600,1.200);c.fill();c.fillStyle=lg(8,0,74,0,c2,c1);rr(8,y+1.800,Math.max(1,66*Math.max(0,v)/top*q),7.600,1.200);c.fill();tx(Math.round(v*q),93,y+9,9.500,c1,'right');c.globalAlpha=1});const w=seg(t,5.300,.35);if(w)at(50,64.500,()=>tx(sign(D.gain),0,0,12.500,G[1]),mix(2,1,out(w)),0,w)}
 if(ck){const y=4+((t*34)%74);c.fillStyle=lg(0,y-9,0,y,'rgba(203,181,238,0)','rgba(203,181,238,.20)');c.fillRect(3,y-9,94,9);c.fillStyle='rgba(230,215,255,.55)';c.fillRect(3,y,94,.35)}c.fillStyle='rgba(0,0,0,.16)';for(let y=4;y<70;y+=1.300)c.fillRect(3,y,94,.45);const f=1-seg(t,5.300,.5);if(dec&&f>0){c.fillStyle=`rgba(${G[4]},${.55*f})`;c.fillRect(3,4,94,66)}}
 c.fillStyle='rgba(255,255,255,.055)';c.beginPath();c.moveTo(3,4);c.lineTo(48,4);c.lineTo(20,70);c.lineTo(3,70);c.fill();c.restore()})}},
{b:'#2c073a',f:WH,...T.star,at:5.300,H:108,l:`Player of the season: ${T.star.h2.join(' ')}, ${many(D.star.pts,'point')} in ${many(D.star.starts,'start')}`,d(t){
 const X=5.100,hit=t-X,re=seg(t,4.050,1),beat=Math.max(0,Math.sin(t*5.200))**10;
 if(t<4.200){clues(D).forEach(([n,l],i)=>{const s0=.5+i*1.200,q=seg(t,s0,.28),o=seg(t,s0+(i==2?1.150:1),.22);if(!q||o==1)return;at(50,52,()=>{c.save();c.shadowColor='#b98cff';c.shadowBlur=40;tx(n,0,8,56,WH);c.restore();fit(l,0,22,10.500,92,GR)},mix(1.900,1,out(q))+(t-s0)*.05,0,Math.min(q,1-o))});beam(50,-24,0,150,30,.16+.18*beat)}
 fog(t,96,.7+.6*seg(t,4,1));
 if(re>0){const n=7;for(let i=0;i<n;i++){const s=(i-3)/3,sp=hit<0?mix(1.250,.10,io(re)):mix(.10,1,out(seg(t,X,.7)));beam(50+s*46*(hit<0?1:mix(1,.55,out(seg(t,X,.7)))),-24,-s*.52*sp+(hit>0?Math.sin(t*.9+i*1.200)*.09:0),158,hit<0?8:15,hit<0?.10+.22*re:.30)}
  const im=kit(D.star.t,1,UP(D.star.n),null,D.star.caps>0),pop=hit<0?mix(.80,.92,io(re)):hit<.5?mix(1.160,1,out(hit/.5)):1+.008*Math.sin(t*2),w=96*pop,sz=w/480,shk=hit>0&&hit<.45?Math.sin(hit*70)*(1-hit/.45)*1.600:0,y=3+(1-pop)*50;
  if(hit>0){c.save();c.globalCompositeOperation='screen';c.translate(50,54);const gl=.55+.12*Math.sin(t*2.200);c.fillStyle=rg(0,0,74,`rgba(255,196,90,${gl*.62})`,[.45,`rgba(255,80,90,${gl*.32})`],'rgba(255,60,90,0)');c.fillRect(-80,-80,160,160);c.rotate(t*.10);for(let i=0;i<16;i++){c.rotate(TAU/16);c.fillStyle=lg(0,0,0,96,'rgba(255,222,150,.16)','rgba(255,222,150,0)');c.beginPath();c.moveTo(0,0);c.lineTo(-8,96);c.lineTo(8,96);c.fill()}c.restore()}
  soft(50,104,36,4.500,.7);c.save();c.globalAlpha=hit<0?re:1;shirt(im,50+shk,y,w);if(hit<0){shirt(kit('SIL',1),50,y,w);c.globalCompositeOperation='screen';c.globalAlpha=re*.35;c.strokeStyle='#d9b8ff';c.translate(50-240*sz,y);c.scale(sz,sz);c.lineWidth=5;c.stroke(SL);c.stroke(SR)}c.restore();
  if(hit>0){const n=Math.round(D.star.pts*out(seg(t,X+.35,1.700)));c.save();c.translate(50+shk-240*sz,y);c.scale(sz,sz);tx(n,238,372,190,ink(D.star.t));c.save();c.globalAlpha=.5;c.beginPath();c.rect(120,215,240,175);c.clip();c.drawImage(IM.shade,0,0);c.restore();const p=((t-X)*.42%1.700)*900-300;c.save();const all=new Path2D(BODY);all.addPath(SL);all.addPath(SR);c.clip(all);c.globalCompositeOperation='screen';c.fillStyle=lg(p-90,0,p+90,80,'rgba(255,255,255,0)','rgba(255,240,220,.38)','rgba(255,255,255,0)');c.fillRect(0,0,480,500);c.restore();c.restore();
   for(const d of[0,.16]){const q=seg(t,X+d,.9);if(q>0&&q<1){c.strokeStyle=`rgba(255,235,200,${.8*(1-q)})`;c.lineWidth=2.600*(1-q)+.2;c.beginPath();c.ellipse(50,56,95*out(q),70*out(q),0,0,TAU);c.stroke()}}
   for(let i=0;i<34;i++){const u=((t*.24+i*.0618*4.700)%1),x=8+(i*47%84)+Math.sin(t*1.500+i)*3,Y=104-u*104;c.fillStyle=`rgba(255,214,120,${.85*Math.sin(u*Math.PI)*(.5+.5*Math.sin(t*7+i))})`;c.beginPath();c.arc(x,Y,.35+.35*(i%3)/2,0,TAU);c.fill()}
   cannon(hit-.05,112,170);cannon(hit-1.500,112,90);fallc(hit-2.600,124);const f=1-seg(t,X,.45);if(f>0){c.fillStyle=`rgba(255,250,240,${.82*f})`;c.fillRect(-60,-120,220,340)}}}
 const v=hit<0?.5*seg(t,.1,.5):0;if(v){c.save();c.globalCompositeOperation='multiply';c.fillStyle=rg(50,52,110,'rgba(255,255,255,1)',`rgba(${255-200*v|0},${255-215*v|0},${255-190*v|0},1)`);c.fillRect(-60,-120,220,340);c.restore()}}},
{b:'#00d882',f:PU,...T.chips,H:104,l:chipCards(D,T.chips.left).map(x=>x[2]?`${x[1]} in gameweek ${x[2]}`:`${x[1]} not used`).join(', '),d:chipScene(D,T.chips.left)},
{b:'#2c073a',f:WH,...T.type,at:6,H:106,l:`A draw from a glass bowl reveals: ${D.type}`,d(t){
 const up=io(seg(t,3.500,.85)),go=io(seg(t,4.350,.6)),op=seg(t,5.300,.45),bo=1-seg(t,4.350,.5),ch=()=>sim.b[4];beam(50,-24,0,150,34,.34+.14*seg(t,3.500,.8));
 if(t<3.500||sim.t<0||t<sim.t-.05){simTo(Math.min(t,3.500));}if(t>=3.500){if(ch().on){if(sim.t<3.490)simTo(3.500);ch().on=0;const P0=proj(ch());sim.p=P0}simTo(Math.min(t,9))}
 const cx=50,cy=60,an=Math.asin(13/BR),rx=BR*Math.cos(an);let py=0;
 if(bo>0){c.save();c.globalAlpha=bo;c.translate(0,(1-bo)*34);
  soft(50,103,34,4.500,.75);c.fillStyle=lg(32,0,68,0,'#1b0326','#6c4b92','#f3eaff','#a583cf','#4b2a6b','#1b0326');c.beginPath();c.moveTo(41,93);c.quadraticCurveTo(42,98,33,100.500);c.quadraticCurveTo(32,103,34,103);c.quadraticCurveTo(50,106.500,66,103);c.quadraticCurveTo(68,103,67,100.500);c.quadraticCurveTo(58,98,59,93);c.fill();c.fillStyle='#ffffff50';c.beginPath();c.ellipse(50,100.700,16.500,1.600,0,0,TAU);c.fill();
  const G=e=>{c.beginPath();c.arc(cx,cy,BR-e,-an,Math.PI+an)};
  c.save();G(0);c.ellipse(cx,cy-13,rx,rx*TH,0,Math.PI,TAU);c.closePath();c.fillStyle=rg(cx,cy,BR,'rgba(190,150,240,.05)',[.78,'rgba(190,150,240,.08)'],[.93,'rgba(220,200,255,.20)'],'rgba(255,255,255,.42)');c.fill();c.restore();
  c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=.8;c.beginPath();c.ellipse(cx,cy-13,rx,rx*TH,0,Math.PI,TAU);c.stroke();
  const Q=sim.b.filter(v=>v.on).map(v=>[...proj(v),v]);if(t>=3.500&&t<4.350&&sim.p){const[x0,y0]=sim.p,e1=io(seg(t,3.500,.45));Q.push([mix(x0,50,e1),mix(y0,33,up),mix(sim.p[2],0,e1),ch(),1])}Q.sort((p,q)=>p[2]-q[2]);
  /* everything that is still in the bowl is also masked by the glass outline */
  const inside=v=>!v[4]||v[1]>cy-13;for(const v of Q){const q=RB*(1+.060*v[2]);c.save();if(!v[4]){G(BW*.5);c.ellipse(cx,cy-13,rx-BW*.5,rx*TH,0,Math.PI,TAU);c.clip()}c.fillStyle='rgba(10,0,20,.20)';c.beginPath();c.ellipse(v[0]+.9,v[1]+1.500,q*1.050,q*1.050,0,0,TAU);c.fill();rball(v[3],v[0],v[1],q);if(v[2]<0){c.fillStyle=`rgba(44,7,58,${-.5*v[2]})`;c.beginPath();c.arc(v[0],v[1],q,0,TAU);c.fill()}c.restore()}
  /* front glass */
  G(0);c.fillStyle=rg(cx-9,cy-12,BR*1.350,'rgba(255,255,255,0)',[.70,'rgba(255,255,255,.02)'],'rgba(255,255,255,.20)');c.fill();c.lineCap='round';c.lineWidth=BW;c.strokeStyle=lg(0,47,0,95,'rgba(255,255,255,.80)',[.55,'rgba(230,215,255,.40)'],'rgba(255,255,255,.85)');G(BW/2);c.stroke();
  c.save();c.globalCompositeOperation='screen';c.lineWidth=3;c.strokeStyle=lg(0,52,0,86,'rgba(255,255,255,.05)','rgba(255,255,255,.55)','rgba(255,255,255,.02)');c.beginPath();c.arc(cx,cy,BR-4.600,2.420,3.080);c.stroke();c.lineWidth=1.100;c.strokeStyle='rgba(255,255,255,.40)';c.beginPath();c.arc(cx,cy,BR-3.800,.30,.92);c.stroke();c.fillStyle='rgba(255,255,255,.09)';c.beginPath();c.moveTo(66,57);c.quadraticCurveTo(73,57.500,76,55.500);c.quadraticCurveTo(76.500,63,74,69);c.quadraticCurveTo(70,70,66.500,69);c.fill();c.restore();
  c.lineWidth=1.700;c.strokeStyle=lg(cx-rx,0,cx+rx,0,'#fff','#d9c6ff',[.62,'#fff'],'#cdb6f5');c.beginPath();c.ellipse(cx,cy-13,rx,rx*TH,0,0,Math.PI);c.stroke();c.lineWidth=.5;c.strokeStyle='rgba(70,20,110,.55)';c.beginPath();c.ellipse(cx,cy-12.100,rx-.4,rx*TH,0,.1,Math.PI-.1);c.stroke();c.restore()}
 if(t<4.200){const i=Math.floor(t<2.400?t*7:16.800+(t-2.400)*3.400),f=(t<2.400?t*7:16.800+(t-2.400)*3.400)%1,a=(1-seg(t,3.700,.5))*seg(t,.3,.3);c.save();c.beginPath();c.rect(-6,12,112,18);c.clip();c.globalAlpha=a;const e=out(cl(f*1.700));tx(TYPES[i%6]+'?',50,26-(1-e)*-16,13,LI);c.restore()}
 if(t>=4.350){const x=50,y=mix(33,43,go),r=mix(RB,21,go),sk=seg(t,4.900,.1)*(1-op)*Math.sin(t*55)*.9;
  if(op>0){c.save();c.globalCompositeOperation='screen';const R2=30+op*70;c.fillStyle=rg(x,y,R2,`rgba(150,255,215,${.95*(1-seg(t,5.500,1.200))})`,'rgba(0,230,138,0)');c.fillRect(x-R2,y-R2,2*R2,2*R2);c.restore();c.save();c.translate(x,y);c.globalCompositeOperation='screen';for(let i=0;i<14;i++){c.rotate(TAU/14);c.fillStyle=lg(0,0,0,95,`rgba(170,255,220,${.20*op})`,'rgba(170,255,220,0)');c.beginPath();c.moveTo(0,0);c.lineTo(-7,95);c.lineTo(7,95);c.rotate(t*.0);c.fill()}c.restore()}
  const o=out(op),im=balls[2];for(const s of[-1,1])at(x+sk+s*o*2,y+s*o*27,()=>{c.save();c.beginPath();c.rect(-r*1.100,s<0?-r*1.100:0,r*2.200,r*1.100);c.clip();c.drawImage(im,-r,-r,2*r,2*r);c.restore();if(o>.05){c.fillStyle='#1b0326';c.beginPath();c.ellipse(0,0,r*.985,r*.17,0,0,TAU);c.fill();c.strokeStyle='#ffffffb0';c.lineWidth=.6;c.stroke()}},1,s*o*.10-(1-go)*2.600);
  const u=out(seg(t,5.450,.6));if(u)at(x,y,()=>{c.scale(u,1);c.save();c.shadowColor='#0009';c.shadowBlur=26;c.shadowOffsetY=8;c.fillStyle=lg(0,-13,0,13,'#fff','#ece4f7','#fff');c.fillRect(-49,-13,98,26);c.restore();c.fillStyle=lg(-49,0,49,0,'#0003','#0000','#0000','#0003');c.fillRect(-49,-13,98,26);fit(UP(D.type),-.5,6.200,18,92,PU)});conf(t-5.450,x,y,130);cannon(t-5.550,112,110);fallc(t-7,124,30)}}},
{b:'#cbb5ee',f:PU,h:[],p:T.card.p,n:'Play again',H:100,l:cardLabel(D),d(t){const h=R.h/R.w*100;c.translate(0,(100-h)/2*1);fallc(t-.5,h+20,40)},card:1}].filter(Boolean);

/* ---------- pozadina, mjerenje, crtanje ---------- */
let S=[],D=null,T=null,mode='start',sw=0,blob=null;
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

const poster=()=>{const st=(a,b)=>el('div','',el('b','',a),el('span','',b)),arr=el('div','ar'),NS='http://www.w3.org/2000/svg';
 for(const a of D.arrows){const s=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');s.setAttribute('viewBox','0 0 10 10');s.setAttribute('aria-hidden','true');p.setAttribute('d',a.dir>0?'M5 1l4 4.500H6.600V9H3.400V5.500H1z':a.dir<0?'M5 9l4-4.500H6.600V1H3.400v3.500H1z':'M1.500 3.800h7v2.400h-7z');p.setAttribute('fill',a.dir>0?GR:a.dir<0?RE:LI);s.append(p);arr.append(s)}
 const tn=el('b','tn',...teamLines(D.team).map(l=>{const e=el('span','',l);e.dir='auto';return e}));
 return el('div','pw',el('div','poster',el('header','',tn,el('strong','',D.type)),
  el('div','stt',st(D.total.toLocaleString('en-GB'),D.total==1?'point':'points'),D.top?st(`Top ${D.top}%`,'overall'):st(String(D.weeks),D.weeks==1?'gameweek':'gameweeks'),st(String(D.best.points),'best gameweek'),st(String(D.bench),'left on the bench'),st(String(D.captains.length),D.captains.length==1?'captain':'different captains'),st(short(D.star.n),many(D.star.pts,'point'))),
  D.arrows.length?el('div',D.arrows.length>22?'str two':'str',arr,el('span','',D.streak>1?el('b','',`${D.streak} green arrows in a row. `):null,`${D.green} green, ${D.red} red.`)):null,
  el('footer','',el('span','','squadjury.com/wrapped'),el('span','','@fpl_graba'))))};

const swap=()=>{const s=S[k];sw=1;if(s.h2)lines($('view').querySelector('h2'),s.h2);const p=$('view').querySelector('p');para(p,s.p2,s.sm);p.classList.remove('u');void p.offsetWidth;p.style.setProperty('--d',.5);p.classList.add('u')};
const theme=s=>{const st=$('st').style,dk=s.f==WH;cv.setAttribute('aria-label',s.l);st.setProperty('--c',s.f);st.setProperty('--nb',dk?(s.w?'#fff':GR):PU);st.setProperty('--nf',dk?PU:'#fff')};
const keep=()=>{if(cv.width>1&&IM.stad&&t0){prev??=mk(cv.width,cv.height);prev.getContext('2d').drawImage(cv,0,0)}};
const go=s=>{theme(s);measure();t0=performance.now();if(still){if(s.p2)swap();draw(99)}};
const show=i=>{keep();k=(i+S.length)%S.length;const s=S[k];sw=0;const p=el('p','u'),sec=el('section','s');
 if(s.h.length)sec.append(el('h2'));
 if(s.card){const a=el('a','',`Try another team`);a.href='/wrapped/';const sh=el('button','cp','Share card'),cp=el('button','cp ol','Copy text for X');sh.id='sh';cp.id='cp';sec.append(poster(),el('div','acts',sh,cp),p);p.append(el('span','sm',s.p+' ',a))}
 else{sec.append(el('div','art'),p);para(p,s.p,s.p2?'':s.sm)}
 $('view').replaceChildren(sec);if(s.h.length)lines(sec.querySelector('h2'),s.h);if(s.p2)p.style.minHeight=s.ml||'4.02em';
 if(s.card){shrink(sec.querySelectorAll('.tn span,.stt b'));makeCard()}
 $('pv').hidden=!k;$('nx').textContent=s.n||'Next';$('pg').textContent=`${k+1} of ${S.length}`;[...$('bars').children].forEach((e,j)=>e.className=j<=k?'on':'');go(s)};

/* ako telefon ne stiže 45 slika u sekundi, smanji konfete, kišu i rezoluciju */
let fr=0,f0=0,lv=0;
const pace=n=>{if(!f0||n-f0>4000){f0=n;fr=0;return}fr++;if(n-f0<1500)return;const fps=fr*1000/(n-f0);f0=n;fr=0;if(fps<45&&lv<3){lv++;[FX,Q]=[[1,2],[.6,1.5],[.4,1.2],[.25,1]][lv];measure()}};
const loop=n=>{const t=(n-t0)/1000;draw(Math.max(0,t));if(S[k].p2&&!sw&&t>S[k].at)swap();pace(n);requestAnimationFrame(loop)};
addEventListener('visibilitychange',()=>{f0=0});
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
  if(me!=run)return;clearInterval(tick);D=d;T=write(D);hall.prepare();S=story(D,T);mode='story';blob=null;chrome(true);$('bars').replaceChildren(...S.map(()=>el('i')));document.title=`${D.team}: FPL Wrapped 26/27`;show(0)
 }catch(e){if(me!=run)return;clearInterval(tick);if(e.why=='missing'||e.why=='none'){history.replaceState(null,'','/wrapped/');start(e.why,String(id))}else{if(!e.why)console.error(e);down(id)}}};

/* ---------- dijeljenje ---------- */
const makeCard=async()=>{if(blob)return blob;const d=D,e=mk(1080,1350);drawCard(e,D,{fit,tx,stad:IM.stad});return blob=await new Promise(r=>e.toBlob(b=>r(d==D?b:null),'image/png'))};
const save=b=>{const a=el('a'),u=URL.createObjectURL(b);a.href=u;a.download='fpl-wrapped.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)};
const shareCard=async btn=>{const b=await makeCard();if(!b)return;const file=new File([b],'fpl-wrapped.png',{type:'image/png'});
 if(navigator.canShare?.({files:[file]}))try{await navigator.share({files:[file]});return}catch(e){if(e.name=='AbortError')return}save(b);btn.textContent='Image saved'};
$('view').addEventListener('click',async e=>{if(e.target.id=='sh')shareCard(e.target);if(e.target.id=='cp')try{await navigator.clipboard.writeText(xText(D));e.target.textContent='Copied'}catch{e.target.textContent='Copy is blocked here'}});

/* ---------- pokretanje ---------- */
$('nx').onclick=next;$('pv').onclick=back1;addEventListener('resize',()=>{measure();if(mode=='story')shrink($('view').querySelectorAll('h2 i,.tn span,.stt b'));if(still)draw(99)});
addEventListener('keydown',e=>{if(mode!='story'||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key=='ArrowRight'&&k<S.length-1)next();if(e.key=='ArrowLeft')back1()});
let x0=null;$('st').addEventListener('pointerdown',e=>x0=e.clientX);addEventListener('pointercancel',()=>x0=null);addEventListener('pointerup',e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(mode!='story')return;if(d<-50&&k<S.length-1)next();if(d>50)back1()});
const boot=()=>{const q=new URLSearchParams(location.search).get('id');run++;clearInterval(tick);if(q===null)return start();const id=parseId(q);typeof id=='string'?start(id=='empty'?null:id):open(id)};
addEventListener('popstate',boot);
/* tunel dobija iste pomoćnike za crtanje */
const hall=tunnel({cv,c,mk,cl,seg,out,lg,rg,tx,fit,soft,beam,box,cannon,fallc,kit,shirt,IM,UP,TAU,GR,golden,balls,fx:()=>FX});
const page=news({c,mk,cl,seg,out,back,mix,lg,at,fit,kit,IM,UP,TAU,PU,stand:hall.stand});
const ready=(async()=>{[IM.shade,IM.stad,IM.pitch]=await Promise.all(['shade','stadium','pitch'].map(n=>load(`/wrapped/assets/${n}.webp`)));await Promise.all(['italic 800 20px BC','500 16px Ba','700 16px Ba'].map(f=>document.fonts.load(f)));for(let i=0;i<8;i++)balls.push(football(mk(170,170),i*.9+.3,i*1.700));for(let i=0;i<24;i++)roll.push(football(mk(104,104),i/24*TAU,.5,1))})();
await ready;boot();prev=null;
/* za provjeru: ekran i u sekundi t */
window.__at=(i,t)=>{if(i!=k)show(i);prev=null;t0=performance.now()-t*1000;if(S[k].p2&&!sw&&t>S[k].at)swap();draw(t)};
if(!still)requestAnimationFrame(loop);
