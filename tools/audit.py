"""Numbers for every move, through the page's real playback: slipping paws, paws under the floor, and pops (a bone that jerks between two pictures)."""
import sys; sys.path.insert(0,'.'); from tools.film import Page
JS='''mv=>{const an=CB.an,cat=CB.cat,B=cat.bones,M=an.moves[mv],L=M.loop||M.dur,dt=1/60;CB.play('stand');for(let i=0;i<60;i++)CB.step(dt);const V=B.head.position.clone(),toes=['fToeL','fToeR','hToeL','hToeR'],base={};const P=n=>{B[n].getWorldPosition(V);return [V.x*100,V.y*100,V.z*100]};cat.group.updateMatrixWorld(true);for(const f of toes)base[f]=P(f)[1];
CB.play(mv);const n=Math.ceil((M.loop?L*2+.5:L)/dt),names=Object.keys(B).filter(n=>!/tag|lid|eye|ear|jaw|lip|brow/.test(n));let slip=0,cnt=0,low=9,lk='',pq={},pw={},worst=[0,'',0];let pt={};
for(let i=0;i<n;i++){const s0=CB.stage.scroll;CB.step(dt);const ds=(CB.stage.scroll-s0)*100;cat.group.updateMatrixWorld(true);for(const f of toes){const p=P(f),y=p[1]-base[f];if(y<low){low=y;lk=f+' '+(i*dt).toFixed(2)}if(i>25&&pt[f]&&y<.12&&pt[f][1]-base[f]<.12){slip+=Math.abs(p[2]-pt[f][2]+ds);cnt++}pt[f]=p}
for(const k of names){const q=B[k].quaternion;if(pq[k]){const a=2*Math.acos(Math.min(1,Math.abs(q.dot(pq[k]))))*57.3;if(pw[k]!==undefined&&i>20){const j=Math.abs(a-pw[k]);if(j>worst[0])worst=[j,k,i*dt]}pw[k]=a}else pq[k]=q.clone();pq[k].copy(q)}}
return [mv,cnt?+(slip/cnt).toFixed(3):null,low.toFixed(2)+' '+lk,+worst[0].toFixed(1),worst[1],+worst[2].toFixed(2)]}'''
P=Page(400,300); mv=P.g.evaluate("Object.keys(CB.an.moves).filter(k=>CB.an.moves[k].group!=='Game')"); print('%-9s %14s %-20s   %s'%('move','slip cm/frame','lowest','biggest jerk (deg/frame), where, when'))
for m in mv:
    if len(sys.argv)>1 and m not in sys.argv[1:]: continue
    r=P.g.evaluate(JS,m); print('%-9s %14s %-20s   %s %s %s'%tuple(r))
P.close()
