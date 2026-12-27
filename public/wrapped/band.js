// FPL Wrapped, šesti ekran: jedna kapitenska traka koja se okreće. Ime se mijenja kolo po kolo
// i stane na najčešćem kapitenu (na oba ako su dva izjednačena), a ispod je spisak svih.
// H su crtački pomoćnici iz wrapped.js
export function band(H) {
const { c, mk, cl, seg, out, lg, tx, fit, fnt, soft, short, UP, TAU, PU } = H;
const sans=(s,x,y,z,col,al='left',w=500)=>{c.font=`${w} ${z}px Ba,sans-serif`;c.textAlign=al;c.fillStyle=col;c.fillText(s,x,y)};
const timesW=k=>k==1?'once':k==2?'twice':k+' times';
const topOf=L=>{const T=L.filter(x=>x[1]==L[0][1]).map(x=>x[0]);return T.length>2?null:T.join(' and ')};
const names=D=>D.captains.map(x=>[short(x.n),x.count]);
const capList=(L,y0,t,t0,ink,H)=>{const n=L.length,cols=n<4?1:n<13?2:3,rows=Math.ceil(n/cols),rh=Math.min(8.6,(H-y0)/rows),w=100/cols;L.forEach(([nm,k2],i)=>{const q=out(seg(t,t0+i*.07,.4));if(!q)return;const x=(i/rows|0)*w,y=y0+i%rows*rh+rh*.75,g=cols>1?5:0;c.save();c.globalAlpha=q;fit(nm,x,y,rh*.74,w-g-11,ink,'left');tx(k2,x+w-(((i/rows|0)<cols-1)?g:0)-.5,y,rh*.84,ink,'right');c.fillStyle=ink;c.globalAlpha=q*.16;c.fillRect(x,y+rh*.22,w-((i/rows|0)<cols-1?g:0),.3);c.restore()})};
return(D,T)=>{const TP=topOf(names(D)),S=D.armband,L=names(D),N=S.length,seq=[...S.map(s=>short(s.n)),TP?TP.replace(' and ',' & '):'No favourite'],PW=900,PH=330;let tex=null;const mkT=()=>{const have={};tex=seq.map(n=>have[n]??=(()=>{const e=mk(PW,PH),g=e.getContext('2d');g.fillStyle='#00e68a';g.fillRect(0,0,PW,PH);g.fillStyle='#ffffff';g.fillRect(0,0,PW,20);g.fillRect(0,PH-20,PW,20);g.fillStyle='#2c073a';g.fillRect(0,20,PW,10);g.fillRect(0,PH-30,PW,10);g.textAlign='center';g.fillStyle='#2c073a';let z=225;g.font=fnt(n,z);const w=g.measureText(UP(n)).width;if(w>760){z*=760/w;g.font=fnt(n,z)}g.fillText(UP(n),PW/2,PH/2+z*.35);return e})())};
 return{b:'#cbb5ee',f:PU,h:T.h,p:T.p,H:112,l:'One armband, passed around. Captains: '+D.captains.map(x=>x.n+' '+x.count).join(', '),d(t){tex||mkT();const e=out(seg(t,.1,.7)),dur=Math.min(3.8,.9+N*.22),u=cl((t-.6)/dur),pos=(N)*(1-(1-u)**2.2),R=47,H2=37,cy=32;const cur=Math.min(N,Math.round(pos)),fin=u>=1;
  c.save();c.globalAlpha=e;soft(50,64,44,4,.32);/* unutrašnja, zadnja strana trake */c.fillStyle='#0a7a4e';c.beginPath();c.ellipse(50,cy-H2/2,R,6.5,0,0,TAU);c.fill();c.fillStyle='#075c3a';c.beginPath();c.ellipse(50,cy-H2/2+1.6,R-1.6,5.2,0,0,TAU);c.fill();
  /* prednja strana: uske trake teksture po luku */const shape=()=>{c.beginPath();c.moveTo(50-R,cy-H2/2);c.ellipse(50,cy-H2/2,R,6.5,0,Math.PI,0,true);c.lineTo(50+R,cy+H2/2);c.ellipse(50,cy+H2/2,R,6.5,0,0,Math.PI);c.closePath()};c.save();shape();c.clip();const n=200,span=1.65;for(let i=0;i<n;i++){const a0=-Math.PI/2+i*Math.PI/n,a1=a0+Math.PI/n,x0=50+R*Math.sin(a0),x1=50+R*Math.sin(a1),am=(a0+a1)/2,v=pos+.5+am/Math.PI*span,k3=Math.floor(v),f=v-k3,y=cy-H2/2+6.5*Math.cos(am),im=tex[(k3%seq.length+seq.length)%seq.length];c.drawImage(im,cl(f,0,.999)*(PW-14),0,14,PH,x0,y-.6,x1-x0+.5,H2+1.2)}c.restore();
  shape();c.fillStyle=lg(50-R,0,50+R,0,'rgba(0,30,20,.62)',[.2,'rgba(0,30,20,.10)'],[.42,'rgba(255,255,255,.22)'],[.7,'rgba(0,30,20,.06)'],'rgba(0,30,20,.66)');c.fill();c.restore();
  c.save();c.globalAlpha=e;sans(fin?L.length==1?`${L[0][0]}, every time`:TP?`Most often: ${TP}, ${timesW(L[0][1])}${TP==L[0][0]?'':' each'}`:`Nobody had it more than ${timesW(L[0][1])}`:`Gameweek ${S[Math.min(N-1,cur)].gw}`,50,70,4.8,PU,'center',700);c.restore();
  capList(L,75,t,.8+dur,PU,112)}}};
}
