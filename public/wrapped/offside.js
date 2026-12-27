// FPL Wrapped, deseti ekran: VAR povlači dvije ofsajd linije. Jedna je tvoj tim, druga isti tim bez ijednog
// transfera; razmak je razlika u bodovima. Linije se prvo traže, pa stanu kad stigne odluka.
// H su crtački pomoćnici iz wrapped.js
export function offside(H) {
const { c, cl, seg, out, mix, rr, tx, fnt, sign, WH, GR, PU, LI } = H;
const sans=(s,x,y,z,col,al='left',w=500)=>{c.font=`${w} ${z}px Ba,sans-serif`;c.textAlign=al;c.fillStyle=col;c.fillText(s,x,y)};
const first=D=>D.first==1?'August':'first';
const dec=D=>{const w=D.moves.all?'Transfers':'Calls';return D.gain>0?[`${w} stand`,GR,PU]:D.gain<0?[`${w} overturned`,'#ff4a5f',WH]:['No clear error',LI,PU]};
const pill=(s,x,y,z,bg,ink,q)=>{if(!q)return;c.save();c.translate(x,y);const e=mix(1.5,1,out(q));c.scale(e,e);c.globalAlpha*=cl(q*2.5);c.font=fnt(s,z);const w=c.measureText(s).width+z*1.5;c.fillStyle=bg;rr(-w/2,-z*.92,w,z*1.5,z*.35);c.fill();tx(s,0,z*.19,z,ink);c.restore()};
const sg=n=>(n>0?'+':'')+n;
const varL=D=>`Without any changes you would have ${D.untouched} points. You have ${D.total}, so the difference is ${sign(D.gain)}.`;
return(D,T)=>{const K=dec(D),g=D.gain,mg=g?Math.max(17,Math.min(52,Math.abs(g)/Math.max(D.total,D.untouched,1)*150)):0,mid=54,ya=mid-Math.sign(g)*mg/2,yb=mid+Math.sign(g)*mg/2;
 return{b:'#0b7a43',f:WH,w:1,...T,at:4.6,ml:'5.6em',H:108,l:varL(D),d(t){const e=out(seg(t,.1,.6));c.save();c.globalAlpha=e;for(let i=0;i<9;i+=2){c.fillStyle='rgba(255,255,255,.055)';c.fillRect(-12,i*12,124,12)}
  /* linije se traže, pa stanu */const jig=(s,a)=>{const k2=1-seg(t,1.2,2.8);return Math.sin(t*2.6+s)*a*k2*k2},q1=out(seg(t,.7,.7)),q2=out(seg(t,1.3,.7)),A=ya+jig(0,15),B=yb+jig(2.4,15),fin=seg(t,4.6,.5);
  if(fin&&g){c.fillStyle=g>0?`rgba(0,230,138,${.30*fin})`:`rgba(226,40,64,${.72*fin})`;c.fillRect(-12,Math.min(A,B),124,Math.abs(A-B))}
  const line=(y,q,col,n,v,up)=>{c.fillStyle=col;c.fillRect(-12,y-.5,124*q,1);c.save();c.globalAlpha*=q;const yy=up?y-3.4:y+7.4;sans(n,0,yy,4.9,col,'left',700);tx(fin?v:'?',100,up?y-3:y+9.6,10,col,'right');c.restore()};
  line(B,q1,LI,`Untouched ${first(D)} team`,D.untouched,B<A);line(A,q2,g<0?'#ffb3bc':'#5cffc0','Your team',D.total,A<=B);
  if(fin&&g){const m=(A+B)/2;c.save();c.globalAlpha=e*fin;const z=Math.min(26,mg*.8);tx(sg(Math.round(g*out(seg(t,4.7,.9)))),50,m+z*.35,z,WH);c.restore()}pill(K[0],50,98.5,7.4,K[1],K[2],fin);c.restore()}}};
}
