"""Real cat on top, our cat below, both walking to the right.
python3 tools/compare.py out.jpg walk [--n 8 --cols 4 --from 1.5]"""
import sys,os,argparse,cv2,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import film
R=film.R; REF=dict(walk='walk',stalk='walk',trot='trot',sprint='gallop',jump='gallop')
LOOP=dict(walk=.66,trot=.38,sprint=.33,stalk=1.25,jump=1.35)
a=argparse.ArgumentParser(); a.add_argument('out'); a.add_argument('move'); a.add_argument('--n',type=int,default=12); a.add_argument('--cols',type=int,default=4); a.add_argument('--w',type=int,default=500); a.add_argument('--h',type=int,default=310); a.add_argument('--from',dest='t0',type=float,default=None); a.add_argument('--secs',type=float,default=0); a.add_argument('--noref',action='store_true'); a.add_argument('--view',default='side'); a=a.parse_args()
P=film.Page(a.w,a.h); T=a.secs or LOOP.get(a.move,1); t0=a.t0 if a.t0 is not None else (0 if a.move=='jump' else 1.5)
cam=dict(side=([-1.25,.15,.02],[0,.135,.02]),q=([-.85,.3,1.0],[0,.14,.03]))[a.view]
if a.move=='jump': cam=([-1.7,.2,0],[0,.2,0]) if a.view=='side' else ([-1.2,.4,1.3],[0,.18,0])
I=P.film(a.move,a.view,t0,T,a.n,cam=cam); P.close(); S=film.sheet(I,a.cols)
if not a.noref:
    r=cv2.imread(f'{R}/reference/muybridge/{REF[a.move]}.jpg'); r=cv2.resize(r,None,fx=S.shape[1]/r.shape[1],fy=S.shape[1]/r.shape[1],interpolation=cv2.INTER_AREA if S.shape[1]<r.shape[1] else cv2.INTER_CUBIC); S=np.vstack([r,S])
cv2.imwrite(a.out,S,[1,86]); print(S.shape)
