// FPL Wrapped, jedanaesti ekran: sličica za album. Na poleđini su tri traga, pa se okrene i pokaže
// igrača sezone sa bodovima na leđima. H su crtački pomoćnici iz wrapped.js
export function sticker(H) {
const { c, cl, seg, out, io, mix, lg, rr, tx, fit, soft, shirt, kit, ink, IM, UP, many, fallc, WH, GR, PU } = H;
const clues=D=>[[D.star.starts,D.star.starts==1?'start':'starts'],D.star.caps?[D.star.caps,D.star.caps==1?'armband':'armbands']:[D.star.owned,D.star.owned==1?'week in your squad':'weeks in your squad'],[D.star.top,'points in one week']].map(([a,b])=>[String(a),b]);
const sans=(s,x,y,z,col,al='left',w=500)=>{c.font=`${w} ${z}px Ba,sans-serif`;c.textAlign=al;c.fillStyle=col;c.fillText(s,x,y)};
const starL=(D,T)=>`Player of the season: ${T.h2.join(' ')}, ${many(D.star.pts,'point')} in ${many(D.star.starts,'start')}`;
/* dres sa imenom i brojem bodova */
const hero=(D,x,y,w,n)=>{shirt(kit(D.star.t,1,UP(D.star.n),null,D.star.caps>0),x,y,w);if(n==null)return;const sz=w/480;c.save();c.translate(x-240*sz,y);c.scale(sz,sz);fit(String(n),238,372,190,214,ink(D.star.t));c.save();c.globalAlpha*=.5;c.beginPath();c.rect(120,215,240,175);c.clip();c.drawImage(IM.shade,0,0);c.restore();c.restore()};
return(D,T)=>{const C=clues(D),A=4.4;return{b:'#00d882',f:PU,...T,at:A,H:106,l:starL(D,T),d(t){const e=out(seg(t,.1,.7)),f=io(seg(t,A-.45,.9)),sx=Math.cos(f*Math.PI),back1=sx>0,W=70,HH=100,hit=t-A;c.save();c.globalAlpha=e;c.translate(50,53+(1-e)*30);c.rotate(-.025*(1-f)+.02*f);soft(0,HH/2+2,30*Math.abs(sx)+4,2.6,.3);c.scale(Math.max(.02,Math.abs(sx)),1);c.save();c.shadowColor='rgba(44,7,58,.4)';c.shadowBlur=22;c.shadowOffsetY=9;c.fillStyle='#fff';rr(-W/2,-HH/2,W,HH,4);c.fill();c.restore();
  if(back1){c.fillStyle='#2c073a';rr(-W/2+3,-HH/2+3,W-6,HH-6,2.4);c.fill();C.forEach(([n,l],i)=>{const q=out(seg(t,.7+i*1.05,.5));if(!q)return;const y=-22+i*29;c.save();c.globalAlpha*=q;tx(n,0,y,20,GR);fit(l,0,y+7,5.4,W-14,WH);c.restore()})}
  else{c.fillStyle=lg(0,-HH/2,0,HH/2,'#ffd95e','#f3a81c');rr(-W/2+3,-HH/2+3,W-6,HH-6,2.4);c.fill();c.save();rr(-W/2+3,-HH/2+3,W-6,HH-6,2.4);c.clip();c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.moveTo(-W/2,-HH/2+58);c.lineTo(W/2,-HH/2+18);c.lineTo(W/2,HH/2);c.lineTo(-W/2,HH/2);c.fill();c.restore();hero(D,0,-HH/2+8,56,Math.round(D.star.pts*out(seg(t,A+.2,1.3))));c.fillStyle='#2c073a';rr(-W/2+3,HH/2-29,W-6,26,2.4);c.fill();fit(UP(D.star.n),0,HH/2-17,11.5,W-14,WH);{const s=`${D.star.pts} points for ${D.team}`;c.font='700 4.4px Ba,sans-serif';const m=c.measureText(s).width;sans(s,0,HH/2-9.4,m>W-14?4.4*(W-14)/m:4.4,'#ffd95e','center',700)}}
  c.restore();if(hit>.3)fallc(hit-.3,112)}}};
}
