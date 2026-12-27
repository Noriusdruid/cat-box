"""Review sheets: drawing on top, model below. python tools/review.py turn|face|angles out.jpg"""
import sys,cv2,numpy as np; sys.path.insert(0,'.'); from tools.shots import Stage
S=.25/317;X0,G=512,447; pt=lambda x,y,z=0:[-z*S,(G-y)*S,(X0-x)*S]
T=cv2.imread('reference/cat-turnaround.png');F=cv2.imread('reference/cat-faces.png')
fz=lambda x:(298-x)/2.13; fy=lambda y:119+(y-242)/2.13; sx=lambda x:165+(x-113)/2.13; sy=lambda y:117+(y-715)/2.13
def turn(s,**k):
    a=s.shot(w=885,h=684,dots=1/1.5,c=pt(445,228),d=[1,0,0],**k);b=s.shot(w=270,h=684,dots=1/1.5,c=pt(300,228),d=[0,0,1],**k);c=s.shot(w=270,h=684,dots=1/1.5,c=pt(300,228),d=[0,0,-1],**k)
    r=np.hstack([cv2.resize(T[0:456,x0:x1] if i<2 else T[501:957,x0:x1],None,fx=1.5,fy=1.5,interpolation=cv2.INTER_CUBIC) for i,(x0,x1) in enumerate(((150,740),(1125,1305),(1106,1286)))]); return np.vstack([r,np.hstack([a,b,c])])
def face(s,**k):
    W,H=480,580;d=1/2.13/(W/364); ref=np.hstack([cv2.resize(F[10:450,115:479],(W,H),interpolation=cv2.INTER_CUBIC),cv2.resize(F[495:935,100:464],(W,H),interpolation=cv2.INTER_CUBIC)])
    a=s.shot(w=W,h=H,dots=d,c=pt(230,fy(230)),d=[0,0,1],**k);b=s.shot(w=W,h=H,dots=d,c=pt(sx(282),sy(715)),d=[1,0,0],**k)
    c1=s.shot(w=W,h=H,dots=d,c=pt(225,100),d=[.6,0,.8],**k);c2=s.shot(w=W,h=H,dots=d,c=pt(225,100),d=[-.45,-.35,.9],**k); return np.vstack([ref,np.hstack([a,b]),np.hstack([c1,c2])])
def angles(s,**k):
    I=[s.shot(w=640,h=480,persp=p,at=[0,.15,-.03],fov=30,**k) for p in([.75,.32,.75],[.95,.5,-.5],[-.5,.25,1.0],[.05,.55,-1.15],[.6,.05,.95],[.05,1.3,.05])]; return np.vstack([np.hstack(I[:3]),np.hstack(I[3:])])
if __name__=='__main__':
    with Stage() as s: cv2.imwrite(sys.argv[2],globals()[sys.argv[1]](s))
