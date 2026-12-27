"""Review sheets: drawing on top, model below. python tools/review.py turn|face|angles out.jpg"""
import sys,cv2,numpy as np; sys.path.insert(0,'.'); from tools.shots import Stage
S=.25/317;X0,G=512,447; pt=lambda x,y,z=0:[-z*S,(G-y)*S,(X0-x)*S]
T=cv2.imread('reference/cat-turnaround.png');F=cv2.imread('reference/cat-faces.png')
fz=lambda x:(298-x)/2.13; fy=lambda y:119+(y-242)/2.13; sx=lambda x:165+(x-113)/2.13; sy=lambda y:117+(y-715)/2.13
def turn(s,**k):
    k=k or dict(pose='guide');a=s.shot(w=885,h=684,dots=1/1.5,c=pt(445,228),d=[1,0,0],**k);b=s.shot(w=270,h=684,dots=1/1.5,c=pt(300,228),d=[0,0,1],**k);c=s.shot(w=270,h=684,dots=1/1.5,c=pt(300,228),d=[0,0,-1],**k)
    r=np.hstack([cv2.resize(T[0:456,x0:x1] if i<2 else T[501:957,x0:x1],None,fx=1.5,fy=1.5,interpolation=cv2.INTER_CUBIC) for i,(x0,x1) in enumerate(((150,740),(1125,1305),(1106,1286)))]); return np.vstack([r,np.hstack([a,b,c])])
def face(s,**k):
    W,H=480,580;d=1/2.13/(W/364); ref=np.hstack([cv2.resize(F[10:450,115:479],(W,H),interpolation=cv2.INTER_CUBIC),cv2.resize(F[495:935,100:464],(W,H),interpolation=cv2.INTER_CUBIC)])
    a=s.shot(w=W,h=H,dots=d,c=pt(230,fy(230)),d=[0,0,1],**k);b=s.shot(w=W,h=H,dots=d,c=pt(sx(282),sy(715)),d=[1,0,0],**k)
    c1=s.shot(w=W,h=H,dots=d,c=pt(225,100),d=[.6,0,.8],**k);c2=s.shot(w=W,h=H,dots=d,c=pt(225,100),d=[-.45,-.35,.9],**k); return np.vstack([ref,np.hstack([a,b]),np.hstack([c1,c2])])
def angles(s,**k):
    I=[s.shot(w=640,h=480,persp=p,at=[0,.15,-.03],fov=30,**k) for p in([.75,.32,.75],[.95,.5,-.5],[-.5,.25,1.0],[.05,.55,-1.15],[.6,.05,.95],[.05,1.3,.05])]; return np.vstack([np.hstack(I[:3]),np.hstack(I[3:])])
def poses(s):
    P=cv2.imread('reference/cat-poses.png'); k=1/1.409; out=[]
    #       crop in the drawing (x0,y0,x1,y1), ground line y, drawing x that is rest x=512, move, time
    for nm,(x0,y0,x1,y1),gy,ox,mv,t in(('walk',(130,0,690,340),308,389,'walk',WALK_T),('stalk',(790,120,1500,340),302,1040,'stalk',STALK_T),('crouch',(130,340,690,660),622,330,'KP.crouch',0),('leap',(720,330,1470,660),622,1010,'KP.leap',0),('land',(130,650,690,1000),975,330,'KP.reach',0),('rail',(790,650,1500,1000),930,1060,'rail',RAIL_T)):
        W,H=x1-x0,y1-y0; a=s.shot(w=W,h=H,dots=1.409,c=pt(512+((x0+x1)/2-ox)*1.409,447-(gy-(y0+y1)/2)*1.409),d=[1,0,0],**({'raw':mv[3:]} if mv.startswith('KP') else dict(pose=mv,t=t))); r=np.vstack([P[y0:y1,x0:x1],a]); r=cv2.resize(r,(620,int(r.shape[0]*620/r.shape[1]))); out.append(r)
    h=max(o.shape[0] for o in out); out=[cv2.copyMakeBorder(o,0,h-o.shape[0],0,0,cv2.BORDER_CONSTANT,value=(200,200,200)) for o in out]; return np.vstack([np.hstack(out[:3]),np.hstack(out[3:])])
WALK_T,STALK_T,RAIL_T=.74*.55,1.35*.22,.92*.1
if __name__=='__main__':
    with Stage() as s: cv2.imwrite(sys.argv[2],globals()[sys.argv[1]](s))
