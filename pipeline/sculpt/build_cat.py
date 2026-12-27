"""Sculpt -> game mesh -> bones and weights -> assets/cat.glb"""
import sys, time, json, numpy as np, scipy.sparse as sp, scipy.sparse.linalg as sl
from scipy.spatial import cKDTree
from cat import *; import glb
S=.25/317; X0=512.                                   # 25 cm at the shoulder
def G2(p): p=np.asarray(p,float); return np.stack([-p[...,2],G-p[...,1],X0-p[...,0]],-1)*S      # drawing -> game (Y up, +Z forward, +X = cat's left)
def GN(n): return np.stack([-n[...,2],-n[...,1],-n[...,0]],-1)
T0=time.time(); log=lambda *a:print('%5.1fs'%(time.time()-T0),*a)
TRIS=int(sys.argv[1]) if len(sys.argv)>1 else 26000
EDGE=8.2
# ---------- skeleton (drawing dots, z>0 side; mirrored below)
t=TAIL; tp=lambda s:tuple(np.array(t['b'])+np.array(t['d'])*s)
C=[('root',None,(X0,G,0)),('hips','root',(622,168,0)),('spine1','hips',(560,166,0)),('spine2','spine1',(490,172,0)),('chest','spine2',(415,178,0)),('neck1','chest',(332,176,0)),('neck2','neck1',(292,136,0)),('head','neck2',(256,102,0)),('jaw','head',JAW['h'])]
C+=[('tail%d'%i,'tail%d'%(i-1) if i else 'hips',tp(6+i*41.)) for i in range(8)]+[('tag','neck2',(252,172,0))]
D=[('ear','head',EAR['b']),('earTip','ear',tuple(np.array(EAR['b'])*.5+np.array(EAR['t'])*.5)),('eye','head',EYE['c']),('lidU','head',EYE['c']),('lidD','head',EYE['c']),('lip','head',(186,122,10)),('brow','head',(200,80,14)),
   ('fScap','chest',(368,146,30)),('fBris','chest',(350,280,20)),('fUpper','fScap',(298,212,36)),('fElb','fUpper',(366,292,32)),('fLower','fUpper',(366,292,32)),('fWri','fLower',(342,399,26)),('fPaw','fLower',(342,399,26)),('fToe','fPaw',(322,437,25.5)),
   ('hHip','hips',(645,166,30)),('hThigh','hips',(645,166,30)),('hKnee','hThigh',(604,288,40)),('hShin','hThigh',(604,288,40)),('hHock','hShin',(706,352,34)),('hFoot','hShin',(706,352,34)),('hToe','hFoot',(698,433,37))]
bones=[];idx={}
def add(n,p,pos): idx[n]=len(bones); bones.append((n,idx[p] if p else -1,pos))
for n,p,pos in C: add(n,p,pos)
for sd,sg in(('L',-1),('R',1)):
    for n,p,pos in D: add(n+sd,p+sd if p+sd in idx else p,(pos[0],pos[1],pos[2]*sg))
BP={b[0]:np.array(b[2],float) for b in bones}
SEG={'hips':[(BP['hips'],(660,160,0)),(BP['hips'],BP['spine1'])],'spine1':[(BP['spine1'],BP['spine2'])],'spine2':[(BP['spine2'],BP['chest'])],'chest':[(BP['chest'],BP['neck1']),((400,235,0),(300,235,0))],'neck1':[(BP['neck1'],BP['neck2'])],'neck2':[(BP['neck2'],BP['head'])],'head':[(BP['head'],(185,112,0)),((235,85,0),(215,85,0))]}
for i in range(8): SEG['tail%d'%i]=[(tp(6+i*41.),tp(6+(i+1)*41.))]
for s in 'LR':
    z=lambda p:(p[0],p[1],p[2]*(-1 if s=='L' else 1))
    SEG['fBris'+s]=[(BP['fBris'+s],BP['fBris'+s]+np.array([1.,0,0]))];SEG['fScap'+s]=[(BP['fScap'+s],BP['fUpper'+s])];SEG['fUpper'+s]=[(BP['fUpper'+s],BP['fLower'+s])];SEG['fLower'+s]=[(BP['fLower'+s],BP['fPaw'+s])];SEG['fPaw'+s]=[(BP['fPaw'+s],BP['fToe'+s])];SEG['fToe'+s]=[(BP['fToe'+s],z((308,438,25.5)))]
    SEG['hThigh'+s]=[(BP['hThigh'+s],BP['hShin'+s])];SEG['hShin'+s]=[(BP['hShin'+s],BP['hFoot'+s])];SEG['hFoot'+s]=[(BP['hFoot'+s],BP['hToe'+s])];SEG['hToe'+s]=[(BP['hToe'+s],z((676,439,37)))]
# ---------- surface
import hashlib; key=hashlib.md5((open(H+'/cat.py').read()+open(H+'/sdf.c').read()+open(H+'/kit.py').read()+str((TRIS,EDGE))).encode()).hexdigest()[:10]; cache=os.path.join(H,'../../work/surface_%s.npz'%key)
if os.path.exists(cache): z_=np.load(cache); v,f,nr=z_['v'],z_['f'],z_['nr']; build().load(); log('surface from cache')
else:
    build().load(); v,q=mesh((155,5,-78),(962,455,78),.85); f=np.vstack([q[:,[0,1,2]],q[:,[0,2,3]]]); log('dense',len(v),'verts')
    import scipy.sparse.csgraph as cg
    n,l=cg.connected_components(sp.coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(len(v),)*2)); k=np.bincount(l).argmax(); keep=l==k; mp=np.cumsum(keep)-1; f=mp[f[keep[f[:,0]]]]; v=v[keep]
    v,_=project(v,2)
    import pymeshlab
    w=np.ones(len(v)); hd=np.exp(-np.clip(v[:,0]-250,0,None)/14)*(v[:,1]<152)
    def near(c,r,s): return np.exp(-np.clip(np.linalg.norm(np.stack([v[:,0],v[:,1],np.abs(v[:,2])],1)-c,axis=1)-r,0,None)/s)
    w=1+6*hd+22*near(np.array(EYE['c']),16,5)+26*near(np.array((186,130,6.)),20,7)+5*near(np.array((325,436,26.)),20,8)+5*near(np.array((692,438,37.)),20,8)
    m=pymeshlab.MeshSet(verbose=False); m.add_mesh(pymeshlab.Mesh(v.astype(float),f,v_scalar_array=w))
    m.meshing_decimation_quadric_edge_collapse(targetfacenum=TRIS,qualitythr=.6,qualityweight=True,preservenormal=True,planarquadric=True,planarweight=.004,optimalplacement=True)
    # even triangles on everything that bends (trunk, legs, tail); the face keeps its detail
    m.compute_selection_by_condition_per_vertex(condselect='((x>268)||(y>158))&&(y<418)'); m.compute_selection_transfer_vertex_to_face(inclusive=True)
    m.meshing_isotropic_explicit_remeshing(iterations=10,targetlen=pymeshlab.PureValue(EDGE),selectedonly=True,checksurfdist=False,featuredeg=80)
    M=m.current_mesh(); v=M.vertex_matrix(); f=M.face_matrix(); v,nr=project(v,3); bodyq=(v[f].mean(1)[:,0]>268)|(v[f].mean(1)[:,1]>158); log('game mesh',len(v),'verts',len(f),'tris,',int(bodyq.sum()),'on the body, off the sculpt by at most %.2f dots'%np.abs(dist(v)).max())
    os.makedirs(os.path.dirname(cache),exist_ok=True); np.savez(cache,v=v,f=f,nr=nr)
fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); flip=(fn*nr[f].mean(1)).sum(1).mean()<0
if flip: f=f[:,[0,2,1]]
# hidden inside of the eye sockets
for sg in(1,-1):
    c=np.array(EYE['c'])*(1,1,sg); g=np.array([-.88,.02,.47*sg]); g/=np.linalg.norm(g); r=v-c; ins=(np.linalg.norm(r,axis=1)<EYE['R']+1.6)&(r@g<EYE['R']*.35); f=f[~ins[f].all(1)]
u,inv=np.unique(f,return_inverse=True); v,nr=v[u],nr[u]; f=inv.reshape(-1,3); az=np.abs(v[:,2]); va=np.stack([v[:,0],v[:,1],az],1); N=len(v)
# ---------- weights: bone heat on the surface, trunk and legs apart
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def segd(p,a,b): a=np.array(a,float);b=np.array(b,float);d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);c=a+t[:,None]*d;return np.linalg.norm(p-c,axis=1),c
names=list(SEG); Dm=np.zeros((N,len(names))); 
for j,nm in enumerate(names):
    best=np.full(N,1e9)
    for a,b in SEG[nm]:
        d,c=segd(v,a,b); vis=np.max([dist(v*(1-u)+c*u) for u in(.15,.35,.6)],0); d=d*(1+np.clip(vis-.5,0,20)*.35)
        best=np.minimum(best,d)
    side=1.
    if nm[-1] in 'LR' and nm not in('L',): best=best+np.where(v[:,2]*(-1 if nm[-1]=='L' else 1)<-1,60,0)
    if nm.startswith('neck') : best=best*.82
    if nm.startswith('fScap'): best=best*1.12
    Dm[:,j]=best
def lap():
    I=[];Jx=[];W=[]
    for a,b,c in((0,1,2),(1,2,0),(2,0,1)):
        e1=v[f[:,a]]-v[f[:,c]];e2=v[f[:,b]]-v[f[:,c]];ct=np.clip((e1*e2).sum(1)/(np.linalg.norm(np.cross(e1,e2),axis=1)+1e-9),.02,8)*.5
        I+=[f[:,a],f[:,b]];Jx+=[f[:,b],f[:,a]];W+=[ct,ct]
    A=sp.coo_matrix((np.concatenate(W),(np.concatenate(I),np.concatenate(Jx))),(N,N)).tocsr(); return sp.diags(np.asarray(A.sum(1)).ravel())-A
Lp=lap(); ar=np.zeros(N); a3=np.linalg.norm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),axis=1)/6
for i in range(3): np.add.at(ar,f[:,i],a3)
def heat(cols,k):
    D=Dm[:,cols]; mn=D.min(1); P=(D<=mn[:,None]*1.02+.05).astype(float); P/=P.sum(1,keepdims=True); h=ar*k/np.maximum(mn,3)**2
    W=np.maximum(0,sl.splu((Lp+sp.diags(h)).tocsc()).solve(P*h[:,None])); return W/W.sum(1,keepdims=True)
W=np.zeros((N,len(names))); leg=[j for j,n in enumerate(names) if n[-1] in 'LR' and n[0] in 'fh' and n[1].isupper()]; tr=[j for j in range(len(names)) if j not in leg]
W[:,tr]=heat(tr,.07); va32=va.astype(np.float32)
def only(fn): q=Prog(); fn(q); q.load(); return dist(va32)
jn=lambda n:names.index(n); back=['hips','spine1','spine2','chest']; rest_=W[:,[jn(n) for n in back]].sum(1); sx_=v[:,0]+(v[:,1]-175)*.10                # share of the trunk, handed out along the back
c1,c2,c3=sm(616,504,sx_),sm(545,435,sx_),sm(470,360,sx_); W[:,jn('hips')]=rest_*(1-c1); W[:,jn('spine1')]=rest_*(c1-c2).clip(0); W[:,jn('spine2')]=rest_*(c2-c3).clip(0); W[:,jn('chest')]=rest_*c3
dT=only(trunk); dF=only(lambda q:foreleg(q,0,16)); dH=only(lambda q:hindleg(q,0)); build().load()
x_,y_=va[:,0],va[:,1]; names=[n for n in names if not(n[-1] in 'LR' and n[0] in 'fh' and n[1].isupper())]; W=W[:,tr]; legW={}
def bend(p,n,w): n=np.array(n,float);n/=np.linalg.norm(n); return sm(-w,w,(x_-p[0])*n[0]+(y_-p[1])*n[1])        # 0 above the joint, 1 below
def split(w): return np.maximum(0,1-2*w),1-np.abs(2*w-1),np.maximum(0,2*w-1)                                      # parent, half-way bone, child
hind=(v[:,0]>=470)&(x_<722)&~((y_<260)&(x_>690)); fore=v[:,0]<470
fem=((x_-645)*(604-645)+(y_-166)*(288-166))/((604-645)**2+(288-166)**2.)                                          # how far down the thigh
memH=np.where(y_>296,1.,np.clip(sm(-26,28,dT-dH),0,1)*sm(34,6,dH)); memF=np.where(y_>304,1.,sm(-3,13,dT-dF)*sm(26,6,dF))                      # the arm's skin starts where the arm leaves the chest; belly skin stays on the belly
hip=sm(-.12,.62,fem)*memH; kn=bend((604,288),(-.14,.99),32); hk=bend((706,352),(.435,.9),17); to=bend((706,427),(-.45,.89),7)
sho=sm(176,272,y_)*memF; el=bend((363,291),(.12,.99),27); wr=bend((342,399),(-.12,.99),16); tf=bend((334,427),(-.45,.89),7)
for s,sg in(('L',-1),('R',1)):
    side=sm(-6,6,v[:,2]*sg); P0,H0,C0=split(hip); P1,H1,C1=split(kn); P2,H2,C2=split(hk); on=hind*side
    legW['hHip'+s]=on*H0; T=on*C0; legW['hThigh'+s]=T*P1; legW['hKnee'+s]=T*H1; S_=T*C1; legW['hShin'+s]=S_*P2; legW['hHock'+s]=S_*H2; legW['hFoot'+s]=S_*C2*(1-to); legW['hToe'+s]=S_*C2*to
    on=fore*side; blade=on*memF*sm(120,165,y_)*.5; up=on*sho; legW['fScap'+s]=np.maximum(0,blade-up*.5); P1,H1,C1=split(el); legW['fUpper'+s]=up*P1; legW['fElb'+s]=up*H1; L1=up*C1; P2,H2,C2=split(wr); legW['fLower'+s]=L1*P2; legW['fWri'+s]=L1*H2; legW['fPaw'+s]=L1*C2*(1-tf); legW['fToe'+s]=L1*C2*tf
# the front of the chest: the pull of a reaching arm fades out softly, so chest and leg make one curve
Af=sp.diags(ar); fade=sl.splu((Af+900.*Lp).tocsc()); soft=fore*sm(366,322,x_)*sm(160,205,y_)*sm(384,318,y_)
for n in legW:
    if n[:2] in('fS','fU','fE','fL'): legW[n]=legW[n]+(np.clip(fade.solve(ar*legW[n]),0,1)-legW[n])*soft
tot=sum(legW.values()); full=np.where(fore,1+(1/np.maximum(tot,.2)-1)*sm(272,356,y_)*sm(-6,8,dT-dF),1.)                      # below the chest the leg is all leg again
for n in legW: legW[n]=legW[n]*full
bl=.56*sm(88,-8,np.hypot((x_-382)*.74,(y_-138)*.9))                                                                      # over the top of the blade the skin rides on it
bris=np.where(x_<340,sm(330,290,y_),1.)*np.where(x_<372,sm(230,292,y_),sm(200,274,y_))*np.where(x_<300,sm(236,284,y_),1.)*sm(250,330,x_)*sm(590,372,x_)*.92                                                                 # the chest between the arms gives way when an elbow folds up beside it
tot=sum(legW.values()); left=np.clip(1-tot,0,1)
for s,sg in(('L',-1),('R',1)): side=sm(-30,30,v[:,2]*sg); legW['fScap'+s]=legW['fScap'+s]+left*bl*sm(-2,16,v[:,2]*sg); legW['fBris'+s]=left*bris*side
tot=sum(legW.values()); W*=np.clip(1-tot,0,1)[:,None]
Wf=np.zeros((N,len(bones)))
for j,nm in enumerate(names): Wf[:,idx[nm]]=W[:,j]
for nm in legW: Wf[:,idx[nm]]=legW[nm]
log('heat weights')
# ---------- face weights, by hand
def give(name,w,frm=('head','neck2')):
    """move weight w (0..1) from the listed bones to 'name'"""
    tot=sum(Wf[:,idx[b]] for b in frm); 
    for b in frm: Wf[:,idx[b]]*=1-w
    Wf[:,idx[name]]+=tot*w
hx=sm(262,238,v[:,0])*sm(160,146,v[:,1]); give('head',hx,('neck1','neck2','chest'))
J=np.array(JAW['h'],float); vj=rot(va,J,JAW['open'])                    # unopened jaw frame
# signed: below the mouth plane (which runs from hinge to the lip corner, rotated half open)
ang=np.degrees(np.arctan2(va[:,1]-J[1],J[0]-va[:,0])); fwd=J[0]-va[:,0]
cut=ang-(14.5-JAW['open']*.0)                                         # degrees below horizontal
inmouth=(va[:,0]<207)
jawc=dist_j=None
q=Prog()
Rj=np.stack([rot(e,np.zeros(3),-JAW['open']) for e in np.eye(3)]); Jp=lambda p:rot(p,J,-JAW['open'])
q.ell(Jp((189.6,138.0,0)),(11.8,8.4,9.8),Rj);q.ell(Jp((203,134.2,4)),(21,9.2,9.5),Rj).uni(9);q.load();dj=dist(v.astype(np.float32)); build().load()
front=np.where(dj<1.3,1.,0.)*sm(212,200,va[:,0])
soft=sm(4,34,fwd)*sm(8,32,ang)*sm(158,146,va[:,1])
jw=np.maximum(front,soft*sm(190,205,va[:,0])*.95); 
Adj=sp.diags(1/np.asarray((Lp<0).sum(1)).ravel())@(Lp<0).astype(float)
for _ in range(3): jw=np.where((va[:,0]<197),jw,.5*jw+.5*(Adj@jw))
give('jaw',jw)
earf=frame(EAR['b'],np.array(EAR['t'])-np.array(EAR['b']),EAR['face']); e=(va-earf[0])@earf[1].T; Lh=np.linalg.norm(np.array(EAR['t'])-np.array(EAR['b']))
q=Prog(); ears(q); q.load(); de=dist(va32); build().load(); ew=sm(-5,13,e[:,0])*sm(7,1.5,de); et=sm(.36,.66,e[:,0]/Lh)*(ew>.5)
ef=frame(EYE['c'],-np.array(EYE['axis']),EYE['up']); r=(va-ef[0])@ef[1].T; ph=np.degrees(np.arctan2(r[:,1],r[:,2])); rr=np.linalg.norm(r,axis=1); fa=np.clip(1-(r[:,0]/(EYE['A']*1.12))**2,0,1)**.5
nearb=sm(EYE['R']+9,EYE['R']+3.2,rr); up=ph>-4+0*ph
lu=fa*nearb*np.where(ph>0,sm(82,EYE['tu']+3,ph),0)*(r[:,2]>-1); ld=fa*nearb*np.where(ph<=0,sm(-86,-EYE['tl']-3,ph),0)*(r[:,2]>-1)
wh=np.linalg.norm((va-np.array((183,123,11)))/np.array((19,13,15)),axis=1); lipw=sm(1.15,.35,wh)*(1-np.clip(jw*3,0,1)); bw=sm(1.1,.2,np.linalg.norm((va-np.array((197,81,15)))/np.array((17,10,17)),axis=1))
for s,sg in(('L',-1),('R',1)):
    on=(v[:,2]*sg>=0); give('ear'+s,ew*on,('head','neck2','neck1','jaw')); give('earTip'+s,et*on,('ear'+s,))
    give('brow'+s,bw*on*.9); give('lidU'+s,lu*on,('head','brow'+s)); give('lidD'+s,ld*on,('head','brow'+s)); give('lip'+s,lipw*on*sm(0,3,az)+0*az)
# only root of neighbours smoothing on the body
body=~((v[:,0]<250)&(v[:,1]<150)); 
torso=(sm(300,275,v[:,1])*sm(262,300,v[:,0])*sm(720,690,v[:,0]))[:,None]          # broad soft blends on the trunk, haunch and shoulder; crisp on the legs
for it in range(9): Ws=Adj@Wf; a_=np.where(body[:,None],(.5 if it<3 else .5*torso),0); Wf=Wf*(1-a_)+Ws*a_
five=np.sort(Wf,axis=1)[:,-5][:,None]; Wf=np.maximum(0,Wf-five)                 # at most four bones each, without a jump between neighbours
o=np.argsort(-Wf,axis=1)[:,:4]; w4=np.take_along_axis(Wf,o,1); w4/=w4.sum(1,keepdims=True)
# ---------- painted masks: r=shade, g=inner ear, b=mouth inside, a=lid rim
ao=np.ones(N)
for h,k in((3,.35),(8,.26),(18,.24),(34,.2)): ao-=k*np.clip(1-dist(v+nr*h)/h,0,1)
q=Prog(); ear_hollow(q); q.load(); inner=sm(1.7,.9,dist(va.astype(np.float32)))*(ew>.3)*(e[:,0]>-6); build().load()
build(jaw=0).load(); vc=va+(rot(va,J,JAW['open'])-va)*np.minimum(1,jw)[:,None]; hid=sm(-.35,-1.1,dist(vc.astype(np.float32)))*(va[:,0]<214)*(az<17)*(va[:,1]>122)*(va[:,1]<156)
q=Prog(); q.ell(Jp((192.5,130.6,0)),(11.5,4.6,7.2),Rj); q.ell((194,131.0,0),(12,6,8.2)).uni(0); q.load(); cav=sm(1.0,.3,dist(va.astype(np.float32)))*(va[:,0]>181); build().load(); mouth=np.maximum(hid,cav)
for _ in range(3): mouth=.4*mouth+.6*(Adj@mouth)                                # an even lip line
rim=sm(EYE['R']+3.0,EYE['R']+1.7,rr)*(r[:,2]>0)*np.clip(sm(EYE['tu']+12,EYE['tu']+3,ph)*sm(-EYE['tl']-6,-EYE['tl'],ph),0,1)*(np.abs(r[:,0])<EYE['A']+3)
col=np.stack([np.clip(ao,0,1),inner,mouth,rim],1)
MS=[dict(name='body',v=G2(v),n=GN(nr),f=f,c=col,w=(o,w4),mat='fur')]
log('masks: ear %d mouth %d rim %d'%((inner>.5).sum(),(mouth>.5).sum(),(rim>.5).sum()))
# ---------- parts
def rigid(n,b): i=np.zeros((n,4),int);i[:,0]=idx[b];w=np.zeros((n,4));w[:,0]=1;return i,w
def grid_f(a,b,wrap=False):
    F=[]
    for i in range(a-1):
        for j in range(b-(0 if wrap else 1)): p,q_=i*b+j,i*b+(j+1)%b; F+=[(p,q_,p+b),(q_,q_+b,p+b)]
    return np.array(F)
def normals(v,f):
    n=np.zeros_like(v);c=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    for i in range(3): np.add.at(n,f[:,i],c)
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def part(name,v,f,w,mat,uv=None,c=None,n=None):
    g=G2(v); nn=normals(g,f) if n is None else GN(n); MS.append(dict(name=name,v=g,n=nn,f=f,w=w,mat=mat,uv=uv,c=c))
def outward(v,f,cen):
    n=np.cross(G2(v)[f[:,1]]-G2(v)[f[:,0]],G2(v)[f[:,2]]-G2(v)[f[:,0]]); return f if ((G2(v)[f].mean(1)-G2(cen))*n).sum()>0 else f[:,[0,2,1]]
def ball(c,R,nu=26,nv=18,ax=None):
    th=np.linspace(0,np.pi,nv)[:,None];p=np.linspace(0,2*np.pi,nu,endpoint=False)[None]; x=np.stack([np.cos(th)*np.ones_like(p),np.sin(th)*np.cos(p),np.sin(th)*np.sin(p)],-1).reshape(-1,3); return np.array(c)+x*R,grid_f(nv,nu,True),x
for s,sg in(('L',-1),('R',1)):                       # eyes: pole looks along the gaze, shader reads the rest normal
    c=np.array(EYE['c'])*(1,1,sg); V,Fc,x=ball(c,EYE['R']); part('ball'+s,V,outward(V,Fc,c),rigid(len(V),'eye'+s),'eye',n=x)
def tube(path,rad,ns=5,flat=1.):
    path=np.array(path,float); tn=np.gradient(path,axis=0); tn/=np.linalg.norm(tn,axis=1,keepdims=True); ref=np.array([.3,.2,.93]); a=np.cross(tn,ref); a/=np.linalg.norm(a,axis=1,keepdims=True); b=np.cross(tn,a); p=np.linspace(0,2*np.pi,ns,endpoint=False)
    V=(path[:,None]+np.array(rad)[:,None,None]*(np.cos(p)[None,:,None]*a[:,None]+flat*np.sin(p)[None,:,None]*b[:,None])).reshape(-1,3); return V,grid_f(len(path),ns,True)
def merge(L):
    V=[];Fc=[];n=0
    for a,b in L: V.append(a);Fc.append(b+n);n+=len(a)
    return np.vstack(V),np.vstack(Fc)
# whiskers: root on the pad, three rows, long sweep back; reads off the face sheet
for s,sg in(('L',-1),('R',1)):
    Lw=[];rng=np.random.RandomState(4)
    for rx,ry,ln,rise,back in((177,121.5,56,.10,.55),(181,120.5,66,.20,.72),(177,125,60,-.10,.5),(181.5,125,72,-.02,.7),(178,128.5,52,-.36,.52),(182.5,129,62,-.28,.72)):
        p0=np.array([[rx,ry,12.*1.]]); 
        for _ in range(12): pp=np.array([[p0[0,0],p0[0,1],p0[0,2]+.6]]); p0=pp if dist(pp)[0]<-.6 else p0
        d=np.array([back,-rise,1.]);d/=np.linalg.norm(d); t_=np.linspace(0,1,9)[:,None]; path=p0+d*ln*t_+np.array([.16,.30,-.02])*ln*t_**2.2
        path[:,2]*=sg; Lw.append(tube(path,(.40*(1-t_[:,0])**.7+.05),4))
    for bx,by,bz,ln,o_ in((197,74,13,25,-.4),(199,73.5,16,30,.0)):
        t_=np.linspace(0,1,8)[:,None]; path=np.array([[bx,by,bz]])+np.array([-.25+o_*.2,-.86,.42+o_*.2])*ln*t_+np.array([.35,.10,.12])*ln*t_**2; path[:,2]*=sg; Lw.append(tube(path,(.30*(1-t_[:,0])**.7+.05),4))
    V,Fc=merge(Lw); part('whiskers'+s,V,Fc,rigid(len(V),'lip'+s),'whisker'); k=len(V)-2*8*4; MS[-1]['w'][0][k:,0]=idx['brow'+s]
# teeth and tongue
def fang(p,d,l,r): t_=np.linspace(0,1,6)[:,None]; path=np.array([p])+np.array([d])*l*t_+np.array([[.18,0,0]])*l*t_**2; return tube(path,r*(1-t_[:,0]**1.7*.94),6)
L_=[fang((181.2,130.6,sg*5.7),(.05,1,0),8.0,1.6) for sg in(1,-1)]+[fang((179.2,132.0,z),(0,1,0),1.9,.75) for z in(-3.4,-2.05,-.7,.7,2.05,3.4)]
V,Fc=merge(L_); part('teethUp',V,Fc,rigid(len(V),'head'),'tooth')
L_=[fang(Jp((184.5,133.8,sg*4.2)),(-.1,-.97,0),5.6,1.3) for sg in(1,-1)]+[fang(Jp((184,133.6,z)),(-.1,-.97,0),1.3,.6) for z in(-2.6,-1.3,0,1.3,2.6)]
V,Fc=merge(L_); part('teethLow',V,Fc,rigid(len(V),'jaw'),'tooth')
V,Fc,x=ball((0,0,0),1.,16,10); V=V*np.array([10.5,2.0,5.8]); V[:,1]+=np.where(np.abs(V[:,2])<2,.5,0); V=np.array([Jp(p+np.array([196.,132.6,0])) for p in V]); part('tongue',V,outward(V,Fc,Jp((194.5,132.2,0))),rigid(len(V),'jaw'),'tongue')
# collar: a band that follows the neck it sits on
tr=cKDTree(v); build().load()
cn=np.array((286,143.5,0.)); a=np.array(NECK['a'])/np.linalg.norm(NECK['a']); b=np.array((.775,-.63,0))/np.linalg.norm((.775,-.63,0)); z_=np.array((0,0,1.)); K=44
R_=[]
for p in np.linspace(0,2*np.pi,K,endpoint=False):
    d=b*np.cos(p)+z_*np.sin(p); lo,hi=20.,75.
    for _ in range(22): md=(lo+hi)/2; lo,hi=(md,hi) if dist((cn+d*md)[None])[0]<0 else (lo,md)
    R_.append(lo)
R_=np.array(R_)
prof=[(-4.9,-.8),(-5.2,1.1),(-4.4,2.3),(0,2.7),(4.4,2.3),(5.2,1.1),(4.9,-.8)]                 # along the neck, out from the skin
V=np.array([cn+(b*np.cos(p)+z_*np.sin(p))*(R_[i]+o_)+a*s_ for s_,o_ in prof for i,p in enumerate(np.linspace(0,2*np.pi,K,endpoint=False))]); Fc=outward(V,grid_f(len(prof),K,True),cn)
near_=tr.query(np.array([cn+(b*np.cos(p)+z_*np.sin(p))*R_[i] for i,p in enumerate(np.linspace(0,2*np.pi,K,endpoint=False))]),k=6)[1]; Wr=Wf[near_].mean(1); Wr=.4*Wr+.6*Wr.mean(0); oi=np.argsort(-Wr,1)[:,:4]; wi=np.take_along_axis(Wr,oi,1); wi/=wi.sum(1,keepdims=True)
uv=np.array([(i/K,j/(len(prof)-1)) for j in range(len(prof)) for i in range(K)]); part('collar',V,Fc,(np.tile(oi,(len(prof),1)),np.tile(wi,(len(prof),1))),'collar',uv=uv)
tagp=cn-b*(R_[K//2]+2.2); BP['tag'][:]=tagp; i=idx['tag']; bones[i]=('tag',bones[i][1],tuple(tagp))
ring=[tagp+np.array([np.sin(p)*.9-1.0,2.2-np.cos(p)*4.0+.6,np.cos(p)*0+np.sin(p)*2.2]) for p in np.linspace(0,2*np.pi,15)]; V1=tube(ring,np.full(15,.8),6)
def disc(c,rx,th,ns=22):
    P=[]
    for x_,r_ in((-th,.0),(-th,.80),(-th*.75,.86),(-th*1.25,.93),(-th*.6,1.),(th*.6,1.),(th*1.25,.93),(th*.75,.86),(th,.80),(th,.0)): P+=[c+np.array([x_,rx*r_*np.sin(p),rx*r_*np.cos(p)]) for p in np.linspace(0,2*np.pi,ns,endpoint=False)]
    P=np.array(P); return P,outward(P,grid_f(10,ns,True),c)
V,Fc=merge([V1,disc(tagp+np.array([-1.2,14.6,0]),8.4,1.0)]); part('charm',V,Fc,rigid(len(V),'tag'),'brass')
ex=dict(scale=S,eyeAxis=[EYE['axis'],EYE['up'],EYE['tu'],EYE['tl'],EYE['R'],EYE['A']],jawOpen=JAW['close'],earFrame=[list(earf[0])]+earf[1].tolist(),earLen=float(Lh),x0=X0,ground=G)
out=os.path.join(H,'../../assets'); os.makedirs(out,exist_ok=True); glb.write(out+'/cat.glb',[(n_,p_,G2(np.array(c_))) for n_,p_,c_ in bones],MS,ex); log('wrote cat.glb %d KB, %d tris in all'%(os.path.getsize(out+'/cat.glb')//1024,sum(len(m['f']) for m in MS)))
if '--lids' in sys.argv:
    k=(v[:,2]>0)&(rr<EYE['R']+9)&(r[:,2]>0)&(ph>EYE['tu']-12)&(ph<EYE['tu']+30)
    for a0 in np.linspace(-11,11,12):
        s_=k&(np.abs(r[:,0]-a0)<1.1)
        if s_.sum(): j=np.where(s_)[0][np.argsort(ph[s_])]; print('a %.0f'%a0,' '.join('%.0f/%.1f/%.2f'%(ph[i],rr[i]-EYE['R'],Wf[i,idx['lidUR']]) for i in j[:9]))
