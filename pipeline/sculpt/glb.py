"""Tiny GLB writer: skinned meshes, custom colours, bones."""
import numpy as np, json, struct
CT={np.dtype('float32'):5126,np.dtype('uint8'):5121,np.dtype('uint16'):5123,np.dtype('uint32'):5125}
def write(path,bones,meshes,extras=None):
    """bones: [(name,parent index,world pos)], meshes: [dict(name,v,n,f,c,w=(idx4,wt4),mat)]"""
    J=dict(asset=dict(version='2.0',generator='Cat Box sculpt kit'),scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],accessors=[],bufferViews=[],buffers=[],materials=[],skins=[]); B=bytearray()
    def acc(a,t,norm=False,target=None):
        a=np.ascontiguousarray(a); 
        while len(B)%4:B.append(0)
        bv=dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes); 
        if target: bv['target']=target
        B.extend(a.tobytes()); J['bufferViews'].append(bv); d=dict(bufferView=len(J['bufferViews'])-1,componentType=CT[a.dtype],count=len(a) if t!='MAT4' else len(a),type=t)
        if norm:d['normalized']=True
        if t=='VEC3' and a.dtype==np.float32: d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
        J['accessors'].append(d); return len(J['accessors'])-1
    P=np.array([b[2] for b in bones],float)
    for i,(n,p,_) in enumerate(bones):
        t=P[i]-(P[p] if p>=0 else 0); J['nodes'].append(dict(name=n,translation=[round(float(x),7) for x in t]))
    for i,(n,p,_) in enumerate(bones):
        if p>=0: J['nodes'][p].setdefault('children',[]).append(i)
    ib=np.tile(np.eye(4,dtype=np.float32),(len(bones),1,1)); ib[:,3,:3]=-P      # column major
    J['skins'].append(dict(joints=list(range(len(bones))),inverseBindMatrices=acc(ib.reshape(-1,16),'MAT4'),skeleton=0)); J['scenes'][0]['nodes'].append(0)
    mats={}
    for m in meshes:
        if m['mat'] not in mats: mats[m['mat']]=len(mats); J['materials'].append(dict(name=m['mat'],pbrMetallicRoughness=dict(baseColorFactor=[.2,.18,.22,1],metallicFactor=0,roughnessFactor=.8)))
        at=dict(POSITION=acc(m['v'].astype(np.float32),'VEC3',target=34962),NORMAL=acc(m['n'].astype(np.float32),'VEC3',target=34962))
        if m.get('c') is not None: at['COLOR_0']=acc((np.clip(m['c'],0,1)*255+.5).astype(np.uint8),'VEC4',True,34962)
        if m.get('uv') is not None: at['TEXCOORD_0']=acc(m['uv'].astype(np.float32),'VEC2',target=34962)
        at['JOINTS_0']=acc(m['w'][0].astype(np.uint8),'VEC4',target=34962); at['WEIGHTS_0']=acc(m['w'][1].astype(np.float32),'VEC4',target=34962)
        f=m['f'].astype(np.uint16 if len(m['v'])<65535 else np.uint32).ravel()
        J['meshes'].append(dict(name=m['name'],primitives=[dict(attributes=at,indices=acc(f,'SCALAR',target=34963),material=mats[m['mat']])]))
        J['nodes'].append(dict(name=m['name'],mesh=len(J['meshes'])-1,skin=0)); J['scenes'][0]['nodes'].append(len(J['nodes'])-1)
    if extras: J['extras']=extras
    while len(B)%4:B.append(0)
    J['buffers'].append(dict(byteLength=len(B))); j=json.dumps(J,separators=(',',':')).encode(); j+=b' '*(-len(j)%4)
    open(path,'wb').write(struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(B))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(B),b'BIN\0')+bytes(B))
