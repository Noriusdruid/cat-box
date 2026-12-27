"""Drives the demo: real key presses, clock stepped by hand. python3 tools/drive.py out.jpg 'W:1.2 W+Shift:1 W+Space:.8' [n per leg]"""
import sys,cv2,numpy as np,base64; sys.path.insert(0,'tools'); import film
from film import Page
W,H=640,400; P=Page(W,H); g=P.g; g.evaluate("()=>{const c=CB.cam;CB.enter()}"); I=[]; log=[]
N=dict(W='KeyW',A='KeyA',S='KeyS',D='KeyD',Shift='ShiftLeft',Space='Space',C='KeyC',X='KeyX',R='KeyR')
n=int(sys.argv[3]) if len(sys.argv)>3 else 3
side=len(sys.argv)>4 and sys.argv[4]=='side'
for leg in sys.argv[2].split():
    if leg[0]=='@':
        x,y,z,h=map(float,leg[1:].split(',')); g.evaluate("([x,y,z,h])=>{const G=CB.game(),p=G.pl;p.reset();p.p.set(x,y,z);p.seen=y;p.head=h;G.yaw=h;G.at.set(x,y+.22,z);p.gait='stand'}",[x,y,z,h]); continue
    k,t=leg.split(':'); ks=[N[x] for x in k.split('+') if x in N]; fr=round(float(t)*60)
    g.evaluate("ks=>{for(const c of ks)dispatchEvent(new KeyboardEvent('keydown',{code:c}))}",ks)
    for i in range(n):
        a=fr*(i+1)//n-fr*i//n; r=g.evaluate("([a,sd])=>{const G=CB.game();for(let i=0;i<a;i++)G.step(1/60,1);const p=G.pl;if(sd){const s=Math.sin(p.head),c=Math.cos(p.head);const b=CB.cam.position.clone(),q=CB.cam.quaternion.clone();CB.cam.position.set(p.p.x-c*1.5,p.seen+.35,p.p.z+s*1.5);CB.cam.lookAt(p.p.x,p.seen+.15,p.p.z)}CB.render2();return [document.querySelector('#view').toDataURL('image/jpeg',.9),p.gait,p.p.x,p.p.y,p.p.z,p.sp,p.head].map(v=>typeof v==='number'?+v.toFixed(2):v)}",[a,side]); d=r.pop(0)
        im=cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]),np.uint8),1); cv2.putText(im,f"{k} {r[0]} y{r[2]} v{r[4]}",(8,20),0,.55,(255,255,255),2,cv2.LINE_AA); I.append(im); log.append(r)
    g.evaluate("ks=>{for(const c of ks)dispatchEvent(new KeyboardEvent('keyup',{code:c}))}",ks)
for l in log: print(l)
cv2.imwrite(sys.argv[1],film.sheet(I,3),[1,84]); print(P.err[:3]); P.close()
