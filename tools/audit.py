"""Numbers for every move: planted paws must not slide, nothing goes under the floor, the head stays calm."""
import sys; sys.path.insert(0,'.'); from tools.shots import Stage
JS='''()=>{const out=[],B=T.cat.bones,V=B.head.position.clone();const P=n=>{B[n].getWorldPosition(V);return [V.x*100,V.y*100,V.z*100]};const rest={};T.an.rest();T.cat.group.updateMatrixWorld(true);for(const f of ['fToeL','fToeR','hToeL','hToeR','head'])rest[f]=P(f);
for(const k in AnimM){const m=AnimM[k],L=m.loop||m.dur,n=Math.max(60,Math.round(L*120)),v=(m.v||0)*100;let slip=0,cnt=0,low=9,hy=[1e9,-1e9],jump=0,prev={};for(let i=0;i<=n;i++){const t=Math.min(L*i/n,L-1e-4);T.an.apply(T.an.sample(k,t));T.cat.group.updateMatrixWorld(true);const h=P('head');hy=[Math.min(hy[0],h[1]),Math.max(hy[1],h[1])];for(const f of ['fToeL','fToeR','hToeL','hToeR']){const p=P(f),y=p[1]-rest[f][1];low=Math.min(low,y);if(prev[f]){const dt=L/n;if(m.v&&y<.12&&prev[f][1]-rest[f][1]<.12){slip+=Math.abs((p[2]-prev[f][2])/dt+v)*dt;cnt+=dt}jump=Math.max(jump,Math.hypot(p[0]-prev[f][0],p[1]-prev[f][1],p[2]-prev[f][2])/dt/100)}prev[f]=p}}
// loop seam
let seam=0;if(m.loop){const a=m.fn(0),b=m.fn(L-1e-5);for(let i=0;i<a.length;i++)seam=Math.max(seam,Math.abs(a[i]-b[i]))}
out.push([k,m.v?+(slip/cnt/v*100).toFixed(1):null,+low.toFixed(1),+(hy[1]-hy[0]).toFixed(1),+jump.toFixed(1),+seam.toFixed(1)])}return out}'''
with Stage() as s:
    r=s.p.evaluate(JS); print('%-9s %8s %8s %8s %8s %6s'%('move','slip %','lowest','head','paw m/s','seam'))
    for a in r: print('%-9s %8s %8s %8s %8s %6s'%tuple(a))
