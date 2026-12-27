// FPL Wrapped, osmi ekran: račun za bodove sa klupe. Štampa se red po red: pet najboljih sa klupe,
// svi ostali zajedno i ukupno. Zbir redova je uvijek isti kao ukupno.
// H su crtački pomoćnici iz wrapped.js
export function receipt(H) {
const { c, cl, seg, io, rr, tx, short, PU } = H;
const sans=(s,x,y,z,col,al='left',w=500)=>{c.font=`${w} ${z}px Ba,sans-serif`;c.textAlign=al;c.fillStyle=col;c.fillText(s,x,y)};
const benchL=D=>D.benchTop.length?`${D.bench} points on the bench. Benched: `+D.benchTop.map(x=>`${x.n} ${x.pts} in gameweek ${x.gw}`).join(', '):'An empty bench';
return(D,T)=>{const R=D.benchTop.map(x=>['GW'+x.gw,x.n,x.pts]),rest=D.bench-R.reduce((a,x)=>a+x[2],0);if(rest>0)R.push(['',R.length?'Everybody else':'Everybody',rest]);if(!R.length)R.push(['','Nothing to declare',0]);const HP=54+R.length*8.2,y0=(118-HP)/2,bars=[...Array(46)].map((_,i)=>[(i*7919+13)%3+1,(i*104729+5)%2+1]);
 return{b:'#cbb5ee',f:PU,h:T.h,p:T.p,H:120,l:'A receipt. '+benchL(D),d(t){const n=R.length+4,q=seg(t,.3,2.6),st=Math.floor(q*n),f=cl((q*n-st)*2.2),k2=q>=1?1:(st+io(f))/n,vis=HP*k2,x0=7,w=86;
  c.save();c.translate(0,y0);/* otvor iz kojeg izlazi */c.fillStyle='#2c073a';rr(x0-6,-3.4,w+12,4.6,2.3);c.fill();c.beginPath();c.rect(-10,-1.2,120,HP+30);c.clip();c.translate(0,vis-HP);
  c.save();c.shadowColor='rgba(44,7,58,.35)';c.shadowBlur=20;c.shadowOffsetY=8;c.fillStyle='#fffdf7';c.beginPath();c.moveTo(x0,-10);c.lineTo(x0+w,-10);c.lineTo(x0+w,HP-2);const Z=19;for(let i=1;i<=Z;i++){c.lineTo(x0+w-(i-.5)*w/Z,HP+.4);c.lineTo(x0+w-i*w/Z,HP-2)}c.closePath();c.fill();c.restore();
  const dash=y=>{c.save();c.strokeStyle='rgba(44,7,58,.45)';c.lineWidth=.35;c.setLineDash([1.4,1.1]);c.beginPath();c.moveTo(x0+5,y);c.lineTo(x0+w-5,y);c.stroke();c.restore()};
  tx('POINTS NOT USED',50,10,8,PU);sans(D.first==D.last?`Gameweek ${D.last}`:`Gameweeks ${D.first} to ${D.last}`,50,15.6,4,'rgba(44,7,58,.7)','center');dash(19);let y=25.5;for(const[g,nm,p]of R){sans(g,x0+5,y,4.3,'rgba(44,7,58,.62)');const s=short(nm);c.font='500 5px Ba,sans-serif';sans(s,g?x0+18:x0+5,y,5,PU);sans(p,x0+w-5,y,5,PU,'right',700);y+=8.2}dash(y-3.6);tx('TOTAL',x0+5,y+6.4,9,PU,'left');tx(D.bench,x0+w-5,y+7.4,13,PU,'right');
  let bx=x0+5;const by=y+12.6,tot=bars.reduce((a,b)=>a+b[0]+b[1],0),u=(w-10)/tot;c.fillStyle=PU;for(const[a,b]of bars){c.fillRect(bx,by,a*u,8);bx+=(a+b)*u}sans('No refunds.',50,by+12.6,4.4,PU,'center',700);c.restore()}}};
}
