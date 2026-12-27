"""Clay preview next to the drawing. python preview.py out.png [turn|face|angles]"""
import sys,numpy as np,cv2; from cat import *
R=os.path.join(H,'../../')
V={'side':((458,231),(1,0,0),(0,-1,0)),'front':((0,231),(0,0,-1),(0,-1,0)),'back':((0,231),(0,0,1),(0,-1,0))}
def shade(o,amber=True):
    n=o[...,1:]; hit=o[...,0]>=0
    return n,hit
def lit(o,r,u,base=(.46,.45,.50)):
    n=o[...,1:].astype(np.float32);hit=o[...,0]>=0; r=np.array(r,float);r/=np.linalg.norm(r);u=np.array(u,float);u-=r*(u@r);u/=np.linalg.norm(u);f=np.cross(u,r)
    k=(-.45*r+.75*u-.55*f);k/=np.linalg.norm(k); d=np.clip(n@k*.5+.5,0,1)**1.6; rim=np.clip(1-np.abs(n@f),0,1)**3
    c=np.array(base)[None,None]*(.18+1.0*d[...,None])+rim[...,None]*.12
    img=np.full(o.shape[:2]+(3,),.79,np.float32); img[hit]=c[hit]; return (np.clip(img,0,1)*255).astype(np.uint8)[...,::-1]
def eyeball(o,cam,rg):pass
def shot(w,h,c,r,u,s,dist=0):
    o=view(w,h,c,r,u,s,dist); img=lit(o,r,u)
    r=np.array(r,float);r/=np.linalg.norm(r);u=np.array(u,float);u-=r*(u@r);u/=np.linalg.norm(u);f=np.cross(u,r)
    X,Y=np.meshgrid((np.arange(w)-w*.5)*s,(h*.5-np.arange(h))*s); P=np.array(c,float)+X[...,None]*r+Y[...,None]*u-f*450
    e=EYE
    for sg in(1,-1):
        S=np.array([1,1,sg]);ec=np.array(e['c'])*S; q=P-ec; b=q@f; d2=(q*q).sum(-1)-b*b; hit=d2<e['R']**2; t=-b-np.sqrt(np.maximum(0,e['R']**2-d2)); vis=hit&((o[...,0]<0)|(t<o[...,0]))
        fr=frame(ec,-np.array(e['axis'])*S,e['up'])[1]; g=fr[2]*(sg) if fr[2][0]*sg<0 else -fr[2]*sg
        g=np.array([-.93,.0,.30*sg]);g/=np.linalg.norm(g); n=(P+t[...,None]*f-ec)/e['R']; ax=np.cross(g,[0,1,0]);ax/=np.linalg.norm(ax); lx=n@ax;ly=n@np.cross(ax,g)
        col=np.where(((np.abs(lx)/.17)**2+(ly/.55)**2<1)[...,None],np.array([20,16,16]),np.array([40,190,235])*(.75+.25*np.clip(-(n[...,1:2])*-1+.3,0,1)))
        img[vis]=col[vis]
    return img
def iou(a,b): return (a&b).sum()/max(1,(a|b).sum())
if __name__=='__main__':
    out=sys.argv[1];mode=sys.argv[2] if len(sys.argv)>2 else 'turn'
    if mode=='turn':
        build(jaw=0).load(); im=cv2.imread(R+'reference/cat-turnaround.png');m=cv2.imread(R+'work/cat-turnaround_mask.png',0)>0
        rows=[]
        for nm,(x0,x1,y0,y1),c,r in(('side',(150,740,0,456),(445,228,0),(1,0,0)),('front',(1125,1305,0,456),(300,228,0),(0,0,-1)),('back',(1106,1286,501,957),(500,228,0),(0,0,1))):
            w,h=x1-x0,y1-y0; o=view(w,h,c,r,(0,-1,0),1.); a=lit(o,r,(0,-1,0)); ref=im[y0:y1,x0:x1].copy(); mk=m[y0:y1,x0:x1]; hit=o[...,0]>=0
            print(nm,'overlap %.3f'%iou(hit,mk)); cn,_=cv2.findContours(mk.astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE); b=a.copy(); cv2.drawContours(b,cn,-1,(0,0,255),1); rows.append((ref,b))
        t=np.hstack([x for x,_ in rows]);b=np.hstack([x for _,x in rows]); cv2.imwrite(out,cv2.resize(np.vstack([t,b]),None,fx=1.5,fy=1.5,interpolation=cv2.INTER_AREA if False else cv2.INTER_LINEAR))
    if mode=='face':
        build(jaw=0).load(); im=cv2.imread(R+'reference/cat-faces.png'); s=1/2.13/1.1
        W,Hh=400,484
        ref=np.hstack([cv2.resize(im[10:450,115:479],(W,Hh)),cv2.resize(im[495:935,100:464],(W,Hh))])
        a=shot(W,Hh,(230,fy(230),0),(0,0,-1),(0,-1,0),s); b=shot(W,Hh,(sx(282),sy(715),0),(1,0,0),(0,-1,0),s)
        q=(-.62,0,-.78); c1=shot(W,Hh,(225,100,0),(.6,0,-.8),(0,-1,0),s); c2=shot(W,Hh,(225,100,0),(.35,.0,-.94),(-.4,-1,0),s)
        cv2.imwrite(out,np.vstack([ref,np.hstack([a,b]),np.hstack([c1,c2])]))
    if mode=='angles':
        build(jaw=0).load(); I=[]
        for r,u in(((.8,0,-.6),(0,-1,0)),((.8,0,-.6),(-.3,-1,-.4)),((-.8,0,.6),(.1,-1,.13)),((1,0,0),(0,0,-1)),((.5,0,-.86),(-.2,-1,0)),((-.4,0,.9),(.6,-1,.27))):
            I.append(shot(560,400,(480,235,0),r,u,1.25))
        cv2.imwrite(out,np.vstack([np.hstack(I[:3]),np.hstack(I[3:])]))
