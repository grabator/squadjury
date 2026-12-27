// FPL Wrapped, sedmi ekran: meta. Svako kolo je jedan pogodak; što je kapiten bio dalje od najboljeg
// igrača u timu, to je dalje od sredine. Preko 7 pogodaka u sredini piše samo njihov broj.
// H su crtački pomoćnici iz wrapped.js
export function target(H) {
const { c, cl, seg, out, mix, tx, soft, short, TAU, WH, GR, PU } = H;
const sans=(s,x,y,z,col,al='left',w=500)=>{c.font=`${w} ${z}px Ba,sans-serif`;c.textAlign=al;c.fillStyle=col;c.fillText(s,x,y)};
const near=D=>D.shots.filter(s=>!s.hit).sort((a,b)=>a.gap-b.gap||b.top-a.top)[0];
return(D,T)=>{const S=D.shots,N=S.length,H0=S.filter(s=>s.hit),m=H0.length,cx=50,cy=48,dr=N<=20?3.9:3,rad=g=>g<=0?0:12+Math.min(1,(g-1)/16)**.8*33,pl2=[];let hi=0;S.forEach((s,i)=>{let b=null;if(s.hit){const a=hi*2.399,r=m<2?0:Math.min(8.5-dr*.7,1.9*Math.sqrt(hi+.4)*(dr*.62));hi++;b=[cx+Math.cos(a)*r,cy+Math.sin(a)*r]}else{let bd=-1;for(let q=0;q<48;q++){const a=q/48*TAU+i*.7,x=cx+Math.cos(a)*rad(s.gap),y=cy+Math.sin(a)*rad(s.gap),d=Math.min(30,...pl2.map(p=>Math.hypot(p[0]-x,p[1]-y)));if(d>bd+.01){bd=d;b=[x,y]}}}pl2.push(b)});const nr=near(D);
 return{b:'#1b0326',f:WH,h:T.h,p:T.p,sm:T.sm,H:108,l:`A target. In the middle: ${H0.map(s=>`gameweek ${s.gw} with ${s.n}`).join(', ')||'nothing'}. Closest miss: ${nr?`gameweek ${nr.gw}, ${nr.gap} off`:'none'}.`,d(t){const e=out(seg(t,.1,.8));c.save();c.globalAlpha=e;c.translate(cx,cy);c.scale(mix(.9,1,e),mix(.9,1,e));[[48,'#3a1450'],[37.5,'#cbb5ee'],[27.5,'#5d2886'],[18,'#f4effb'],[9.4,GR]].forEach(([r,k2])=>{c.fillStyle=k2;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()});c.restore();
  const dl=Math.min(.17,2.6/N);S.forEach((s,i)=>{const q=seg(t,.9+i*dl,.32);if(!q)return;const[x,y]=pl2[i],z=mix(3.4,1,out(q));c.save();c.globalAlpha=cl(q*3);c.translate(x,y);c.scale(z,z);soft(.3,.7,dr,dr*.8,.35);c.fillStyle=s.hit?'#ffd24a':'#14031f';c.beginPath();c.arc(0,0,dr,0,TAU);c.fill();c.lineWidth=.45;c.strokeStyle=s.hit?'#2c073a':'#fff';c.stroke();tx(s.gw,-.2,dr*.42,dr*1.2,s.hit?PU:WH);c.restore()});
  if(m>7){const n=S.filter((s,i)=>s.hit&&t>.9+i*dl+.3).length;c.fillStyle='#ffd24a';c.beginPath();c.arc(cx,cy,9.4,0,TAU);c.fill();tx(n,cx-.4,cy+4,11.5,PU)}const f=out(seg(t,1.2+N*dl,.6));if(f&&nr){c.save();c.globalAlpha=f;sans(`Closest miss: GW${nr.gw}, ${nr.gap} ${nr.gap==1?'point':'points'} behind ${short(nr.best)}`,50,105.5,4.9,WH,'center',700);c.restore()}}}};
}
