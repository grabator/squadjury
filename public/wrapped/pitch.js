// FPL Wrapped, četvrti ekran: postava na čistom terenu. Veličina dresa i broja prati bodove, najbolji je u svjetlu.
// H su crtački pomoćnici iz wrapped.js
export function pitch(H) {
const { c, cl, seg, out, io, rg, tx, fit, soft, kit, shirt, short, TAU, WH, label } = H;
return (L,T)=>{const mx=Math.max(...L.xi.map(p=>p.pts),1),RW=L.rows;
/* mjere: širina dresa i veličina broja po igraču, pa redovi jedan ispod drugog bez preklapanja */
const SZ=RW.map(r=>{const S=r.map(p=>.82+.62*Math.sqrt(Math.max(0,p.pts)/mx)),sp=Math.min(27,96/S.reduce((a,b)=>a+b,0));return{S,sp,w:S.map(s=>Math.min(14*s,s*sp*.9)),z:S.map(s=>5.6+4.2*(s-.82)/.62)}});
const tall=(w,z)=>1.12*w+z*.86+5.8,need=SZ.map(o=>Math.max(...o.w.map((w,i)=>tall(w,o.z[i])))),sum=need.reduce((a,b)=>a+b,0),K1=Math.min(1,(125-3*(RW.length-1))/sum),gap=Math.min(12,(125-sum*K1)/Math.max(1,RW.length-1)),ys=[];
{let y=2+(125-sum*K1-gap*(RW.length-1))/2;need.forEach((h,j)=>{ys.push(y+.52*Math.max(...SZ[j].w)*K1);y+=h*K1+gap})}
return{b:'#0b7a43',f:WH,w:1,h:T.h,p:T.p,sm:T.sm,H:130,l:label(L),d(t){
  /* linije terena se iscrtaju */const e=io(seg(t,.1,1.3)),ln='rgba(255,255,255,.34)';c.save();c.beginPath();c.rect(-10,-1,120,132*e);c.clip();c.strokeStyle=ln;c.lineWidth=.45;c.strokeRect(.5,.5,99,129);c.strokeRect(24,.5,52,17);c.strokeRect(38,.5,24,6.4);c.beginPath();c.arc(50,17.5,9,.35,Math.PI-.35);c.stroke();c.beginPath();c.arc(50,129.5,15,Math.PI,TAU);c.stroke();c.restore();
  let n=0;RW.forEach((r,j)=>{const{S,sp}=SZ[j],tot=S.reduce((a,b)=>a+b,0);let x=50-tot*sp/2;r.forEach((p,i)=>{const s=S[i],X=x+s*sp/2;x+=s*sp;const q=seg(t,.7+n++*.10,.65);if(!q)return;const e2=out(q),top=p.pts==mx,al=p.pts<=2?.72:1,w=SZ[j].w[i]*K1,Y=ys[j];c.save();c.globalAlpha=cl(q*2.4);if(top){const g=.5+.5*Math.sin(t*1.8);c.save();c.globalCompositeOperation='screen';c.fillStyle=rg(X,Y,w*1.25,`rgba(180,255,215,${(.34+.10*g)*seg(t,1.9,.6)})`,'rgba(180,255,215,0)');c.fillRect(X-w*1.4,Y-w*1.4,w*2.8,w*2.8);c.restore()}soft(X,Y+w*.60,w*.5,w*.09,.45);c.globalAlpha*=al;shirt(kit(p.t,0),X,Y-w*.52+(1-e2)*-9,w);c.globalAlpha=cl(q*2.4)*(al<1?.8:1);const pz=SZ[j].z[i]*K1,v=Math.round(p.pts*out(seg(t,1+n*.10,.7)));tx(v,X,Y+w*.60+pz*.86,pz+1.2,top?'#ffe27a':WH);fit(short(p.n)+(p.cap?` (${p.cap})`:''),X,Y+w*.60+pz*.86+4.8,4.3,s*sp-1,'rgba(255,255,255,.86)');c.restore()})})}}};
}
