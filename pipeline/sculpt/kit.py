"""Soft-shape sculpting kit. Coordinates are the drawing's own dots: x right, y DOWN (as read off the sheet), z sideways."""
import ctypes as C, numpy as np, subprocess, os
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
H=os.path.dirname(os.path.abspath(__file__)); NT=128
so=H+'/_sdf.so'
if not os.path.exists(so) or os.path.getmtime(so)<os.path.getmtime(H+'/sdf.c'):
    subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-shared','-fPIC','-o',so,H+'/sdf.c','-lm','-lpthread'])
L=C.CDLL(so); L.sdf.restype=C.c_float
F=C.c_float
class Op(C.Structure): _fields_=[('type',C.c_int),('n',C.c_int),('M',F*12),('k',F),('k2',F),('x0',F),('x1',F),('s0',F),('s1',F),('T',(F*6)*NT)]
assert L.op_size()==C.sizeof(Op)
fp=lambda a:a.ctypes.data_as(C.POINTER(F))
def frame(o,a,up=None):
    """local frame: first axis a, second axis 'up' made square to it, third the cross product"""
    a=np.array(a,float);a/=np.linalg.norm(a); up=np.array(up if up is not None else (0,-1,0),float); b=up-a*(up@a); b/=np.linalg.norm(b); c=np.cross(a,b)
    return np.array(o,float),np.stack([a,b,c])
IDF=(np.zeros(3),np.eye(3))
class Prog:
    def __init__(s): s.ops=[]
    def _op(s,t,fr=IDF):
        o=Op(); o.type=t; R=fr[1]; tr=-R@fr[0]
        for i in range(3):
            for j in range(3): o.M[4*i+j]=R[i,j]
            o.M[4*i+3]=tr[i]
        return o
    def ell(s,c,r,fr=None):
        f=(np.array(c,float),np.eye(3) if fr is None else fr); o=s._op(1,f); o.k,o.k2,o.x0=r; s.ops.append(o); return s
    def cone(s,a,b,ra,rb,flat=1.,up=None):
        a=np.array(a,float);b=np.array(b,float); f=frame(a,b-a,up if up is not None else (0,-1,0) if abs((b-a)[1])<.9*np.linalg.norm(b-a) else (1,0,0)); o=s._op(3,f); o.k,o.k2,o.x0,o.x1=ra,rb,np.linalg.norm(b-a),flat; s.ops.append(o); return s
    def lune(s,c,axis,up,tu,tl,A,R):
        o=s._op(4,frame(c,-np.array(axis,float),up)); o.k,o.k2,o.x0=np.radians(tu),np.radians(tl),A; o.x1=R; s.ops.append(o); return s
    def loft(s,st,fr=IDF,axis=0,sm=4.):
        """st rows: s, uLo,uHi, vLo,vHi, p[, egg]   (u = second local axis, v = third; egg>0 = wider towards uHi)"""
        if axis==1: fr=(np.zeros(3),np.array([[0,1,0],[1,0,0],[0,0,1.]]))
        st=np.array([tuple(r)+(0,)*(7-len(r)) for r in st],float); st=st[np.argsort(st[:,0])]; o=s._op(2,fr); o.s0,o.s1=st[0,0],st[-1,0]
        t=np.linspace(o.s0,o.s1,NT); v=PchipInterpolator(st[:,0],st[:,1:])(t); q=gaussian_filter1d(v,sm,axis=0,mode='nearest'); e=np.minimum(np.arange(NT),np.arange(NT)[::-1])[:,None]/(3.*sm); e=np.clip(e,0,1); v=v*(1-e)+q*e
        for i in range(NT):
            for j in range(6): o.T[i][j]=v[i,j]
        s.ops.append(o); return s
    def uni(s,k): o=s._op(10); o.k=k; s.ops.append(o); return s
    def sub(s,k): o=s._op(11); o.k=k; s.ops.append(o); return s
    def inter(s,k): o=s._op(12); o.k=k; s.ops.append(o); return s
    def unix(s,k0,k1,x0,x1): o=s._op(13); o.k,o.k2,o.x0,o.x1=k0,k1,x0,x1; s.ops.append(o); return s
    def load(s):
        A=(Op*len(s.ops))(*s.ops); L.set_prog(A,len(s.ops)); return s
def view(w,h,centre,right,up,scale=1.,dist=0.,far=900.):
    """returns depth+normal image. scale = drawing dots per pixel. dist>0 = perspective"""
    r=np.array(right,float);r/=np.linalg.norm(r);u=np.array(up,float);u-=r*(u@r);u/=np.linalg.norm(u);f=np.cross(u,r)
    c=np.array(centre,float)-(0 if dist else 1)*f*far/2
    cam=np.concatenate([c,r,u,f,[scale,dist,far+dist]]).astype(np.float32); out=np.zeros((h,w,4),np.float32); L.render(fp(cam),w,h,fp(out)); return out
def mesh(lo,hi,h):
    lo=np.array(lo,np.float32); n=[int((b-a)/h)+2 for a,b in zip(lo,hi)]; V=C.POINTER(F)();Q=C.POINTER(C.c_int)();nv=C.c_int();nq=C.c_int()
    L.nets(fp(lo),F(h),*n,C.byref(V),C.byref(nv),C.byref(Q),C.byref(nq)); v=np.ctypeslib.as_array(V,(nv.value,3)).copy();q=np.ctypeslib.as_array(Q,(nq.value,4)).copy();L.freep(V);L.freep(Q);return v,q
def project(v,it=3):
    v=np.ascontiguousarray(v,np.float32).copy();n=np.zeros_like(v);L.project(fp(v),fp(n),len(v),it);return v,n
def dist(v):
    v=np.ascontiguousarray(v,np.float32);d=np.zeros(len(v),np.float32);L.eval_pts(fp(v),len(v),fp(d));return d
