"""Leg angles through a gait, next to measured cats (walk: thigh 9-52 ahead of vertical, knee 67-108, ankle 70-115). python tools/legs.py walk"""
import sys; sys.path.insert(0,'.'); from tools.shots import Stage
JS='''m=>{const L=T.an.rig.legs,o=[],n=20,M=AnimM[m];for(let i=0;i<=n;i++){T.an.apply(T.an.sample(m,M.loop*Math.min(i/n,.9999)));const r=[i/n];for(const k of ['HL','FL']){const q=L[k].out;r.push(q.th,q.knee,q.ank,q.m)}o.push(r.map(x=>+x.toFixed(2)))}return o}'''
with Stage() as s:
    for m in sys.argv[1:]:
        r=s.p.evaluate(JS,m); print(m,'phase | thigh knee ankle paw | upperarm elbow wrist paw')
        for q in r: print('%.2f | %5.0f %5.0f %5.0f %5.0f | %5.0f %5.0f %5.0f %5.0f'%tuple(q))
        for i,n in enumerate(['thigh','knee','ankle','','uparm','elbow','wrist']): 
            if n: c=[q[i+1] for q in r]; print(n,round(min(c)),'to',round(max(c)),end='; ')
        print()
