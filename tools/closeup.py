"""Close-ups of a move at given times, from the side and from below the front. python tools/closeup.py out.jpg jump:.2 jump:.3 sit:1.5"""
import sys,cv2,numpy as np; sys.path.insert(0,'.'); from tools.shots import Stage
def tile(I,c):
    while len(I)%c: I.append(np.zeros_like(I[0]))
    return np.vstack([np.hstack(I[i:i+c]) for i in range(0,len(I),c)])
if __name__=='__main__':
    with Stage() as s:
        I=[]
        for q in sys.argv[2:]:
            m,t=q.split(':'); t=float(t); b=s.p.evaluate("([m,t])=>{T.an.apply(T.an.sample(m,t));T.cat.group.updateMatrixWorld(true);const g=n=>{const p=T.cat.bones[n].getWorldPosition(T.cat.group.position.clone());return [p.x,p.y,p.z]};const a=g('hips'),b=g('chest');return [(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]}",[m,t])
            for d in([1,.05,.12],[.62,.12,.78]): 
                a=s.shot(w=620,h=440,pose=m,t=t,dots=1.0,c=[b[0],b[1]-.03,b[2]+.03],d=d); cv2.putText(a,q,(6,18),0,.5,(60,40,40),1); I.append(a)
        cv2.imwrite(sys.argv[1],tile(I,3 if len(I)%3==0 else 4),[1,88])
