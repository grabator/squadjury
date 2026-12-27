// FPL Wrapped, dvanaesti ekran: čipovi kao žetoni na zelenom stolu. Iskorišteni su u boji i piše kolo,
// a oni koji još čekaju su sivi. H su crtački pomoćnici iz wrapped.js
export function chips(H) {
const { c, cl, seg, out, mix, tx, fit, soft, WH, TAU } = H;
const sans=(s,x,y,z,col,al='left',w=500)=>{c.font=`${w} ${z}px Ba,sans-serif`;c.textAlign=al;c.fillStyle=col;c.fillText(s,x,y)};
const CH={BB:['Bench Boost','#7b4fd0'],'3x':['Triple Captain','#d79a12'],FH:['Free Hit','#d42a45'],WC:['Wildcard','#1b62c9']},AB={bboost:'BB','3xc':'3x',freehit:'FH',wildcard:'WC'};
/* [oznaka, ime, kolo]; left kaže koliko ih je ostalo u ovoj polovini sezone */
const cards=(D,left)=>{const half=g=>D.last<20||g>=20,used=D.chips.map(x=>[AB[x.chip]||'?',CH[AB[x.chip]]?.[0]||'Chip',x.gw]),rest=left?Object.keys(CH).filter(k=>!D.chips.some(x=>AB[x.chip]==k&&half(x.gw))).map(k=>[k,CH[k][0],0]):[];return[...used,...rest].slice(0,8)};
return(D,T)=>{const L=cards(D,T.left),n=L.length,cols=n<=4?Math.min(2,n):n<=6?3:4,rows=Math.ceil(n/cols),r=n<=4?17.4:n<=6?14.6:11.4,cw=n<=4?49:100/cols,rh=n<=4?53:n<=6?46:42;
 return{b:'#0b6b3e',f:WH,w:1,...T,H:106,l:L.map(x=>x[2]?`${x[1]} in gameweek ${x[2]}`:`${x[1]} not used`).join(', '),d(t){L.forEach(([a,nm,gw],i)=>{const s=seg(t,.4+i*.28,.8);if(!s)return;const R0=i/cols|0,k2=R0==rows-1?n-cols*(rows-1):cols,x=50+(i%cols-(k2-1)/2)*cw,y0=(106-rows*rh)/2+R0*rh+r+1,e=out(s),y=mix(y0-70,y0,s<.55?(s/.55)**2:1-.05*Math.sin((s-.55)/.45*Math.PI)),fl=s<.7?Math.cos((1-s/.7)*Math.PI*3):1,col=gw?CH[a]?.[1]||'#4a4256':'#5d7a6b';c.save();c.globalAlpha=cl(s*4);soft(x,y0+r*.98,r*.8*(.4+.6*e),r*.13,.4*e);c.translate(x,y);c.scale(1,Math.max(.06,Math.abs(fl)));if(!gw)c.globalAlpha*=.6;
   c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(0,r*.07,r,0,TAU);c.fill();c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.fillStyle='#fff';for(let j=0;j<8;j++){const m=j*TAU/8;c.beginPath();c.arc(0,0,r,m-.16,m+.16);c.arc(0,0,r*.78,m+.16,m-.16,true);c.fill()}c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=r*.025;c.beginPath();c.arc(0,0,r*.70,0,TAU);c.stroke();c.fillStyle='rgba(0,0,0,.16)';c.beginPath();c.arc(0,0,r*.66,0,TAU);c.fill();tx(a,-.3,r*.27,r*.78,WH);c.restore();
   const q=out(seg(t,1+i*.28,.4));if(q){c.save();c.globalAlpha=q*(gw?1:.7);fit(nm,x,y0+r*1.36+(n>4?.8:.4),n<=4?6:4.9,cw-2,WH);sans(gw?'Gameweek '+gw:'Not used yet',x,y0+r*1.36+(n<=4?5.4:5.2),n<=4?4.3:3.5,'rgba(255,255,255,.82)','center');c.restore()}})}}};
}
