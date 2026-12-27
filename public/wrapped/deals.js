// FPL Wrapped, deveti ekran: najbolji i najgori transfer kao dvije kartice, zelena i crvena.
// Ako postoji samo jedan od njih, kartica je jedna. H su crtački pomoćnici iz wrapped.js
export function deals(H) {
const { c, seg, out, rr, tx, fit, kit, shirt, short, WH, PU } = H;
const sans=(s,x,y,z,col,al='left',w=500)=>{c.font=`${w} ${z}px Ba,sans-serif`;c.textAlign=al;c.fillStyle=col;c.fillText(s,x,y)};
const mvL=D=>[D.moves.best,D.moves.worst].filter(Boolean),mvT=D=>mvL(D).map(m=>`Gameweek ${m.gw}: ${m.out.n} out ${m.out.pts}, ${m.in.n} in ${m.in.pts}`).join('. ');
return(D,T)=>{const M=mvL(D),HH=59;return{b:'#1b0326',f:WH,h:T.h,p:T.p,sm:T.sm,H:M.length>1?120:59,l:mvT(D),d(t){M.forEach((m,i)=>{const s=seg(t,.3+i*1.5,.7);if(!s)return;const e=out(s),good=m.diff>0,y=i*(HH+2),X=(1-e)*(i?-130:130),ink=good?PU:WH;c.save();c.translate(X,0);c.fillStyle=good?'#00e08a':'#e8344b';rr(0,y,100,HH,4);c.fill();c.translate(0,y);const n=Math.round(m.diff*out(seg(t,.8+i*1.5,.9)));tx((n>0?'+':'')+n,5,29,30,ink,'left');sans(`${good?'Best':'Worst'} move, gameweek ${m.gw}`,95,9.4,4.4,ink,'right',700);
  const Y=HH-26;const one=(p,x,lab,a)=>{c.save();c.globalAlpha*=a;shirt(kit(p.t,0),x+8.5,Y,18);sans(`${lab} ${p.pts}`,x+20,Y+7.6,4.5,ink,'left',700);fit(short(p.n),x+20,Y+15,7.4,25,ink,'left');c.restore()};c.save();c.globalAlpha=out(seg(t,.9+i*1.5,.5));one(m.out,4,'Out',.8);one(m.in,51,'In',1);c.restore();c.restore()})}}};
}
