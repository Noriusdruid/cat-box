"""Animation strips. python tools/strip.py out.jpg move [move...] [--n 8] [--view side|front|34|back] [--w 250]"""
import sys,cv2,numpy as np,argparse; sys.path.insert(0,'.'); from tools.shots import Stage
V=dict(side=[1,0,0],front=[0,.1,1],back=[0,.35,-1],q=[.7,.3,.75],qb=[.6,.45,-.8])
def strip(s,mv,n=8,view='side',w=250,h=190,dots=2.6,t0=0,t1=None,c=None):
    d=s.p.evaluate('m=>{const x=AnimM[m];return [x.loop||0,x.dur||0]}',mv); L=d[0] or d[1]; t1=L if t1 is None else t1
    T=[t0+(t1-t0)*i/(n if d[0] else n-1) for i in range(n)]; I=[]
    for t in T:
        a=s.shot(w=w,h=h,pose=mv,t=t,dots=dots,c=c or [0,.17,-.03],d=V[view]); cv2.putText(a,'%s %.2f'%(mv,t),(4,12),0,.36,(60,40,40),1); I.append(a)
    return np.hstack(I)
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('out');a.add_argument('moves',nargs='+');a.add_argument('--n',type=int,default=8);a.add_argument('--view',default='side');a.add_argument('--w',type=int,default=236);a.add_argument('--h',type=int,default=150);a.add_argument('--dots',type=float,default=3.7);a.add_argument('--cy',type=float,default=.17);a.add_argument('--cz',type=float,default=-.02);a=a.parse_args()
    with Stage() as s:
        R=[strip(s,m,a.n,v,a.w,a.h,a.dots,c=[0,a.cy,a.cz]) for m in a.moves for v in a.view.split(',')]; cv2.imwrite(a.out,np.vstack(R),[1,88])
