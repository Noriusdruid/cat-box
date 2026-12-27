"""Films the FINISHED PAGE (not the test bench): real blending, tail lag, ground speed. 
python tools/film.py out.jpg move --view side|front|q|back|game --from 1.0 --secs 0.74 --n 10 --cols 5 --w 380 --h 280"""
import sys,os,argparse,cv2,numpy as np,base64
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAM=dict(side=([1.45,.17,-.03],[0,.16,-.03]),front=([.05,.22,1.5],[0,.16,0]),q=([.95,.34,1.1],[0,.15,0]),back=([.05,.4,-1.5],[0,.14,0]),game=([0,.55,-1.6],[0,.2,.35]),face=([.2,.3,.85],[0,.25,.18]))
class Page:
    def __init__(s,w,h):
        s.p=sync_playwright().start(); s.b=s.p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']); s.g=s.b.new_page(viewport=dict(width=w,height=h)); s.err=[]; s.g.on('pageerror',lambda e:s.err.append(str(e)))
        s.g.add_init_script('window.__manual=1'); s.g.goto('file://'+R+'/web/index.html'); s.g.wait_for_function('window.CB',timeout=60000); s.g.add_style_tag(content='#bar,#menu,#dress,h1,#open{display:none!important}'); s.g.evaluate("()=>{CB.cam.clearViewOffset();CB.cam.fov=26;CB.cam.updateProjectionMatrix()}")
    def film(s,mv,view,t0,secs,n,plain=True,cam=None,before='stand'):
        c=cam or CAM[view]; s.g.evaluate("([m,c,b,pl])=>{CB.play(b);for(let i=0;i<60;i++)CB.step(1/60);CB.play(m);CB.stage.world.visible=!pl;CB.cam.position.set(...c[0]);CB.ctl.target.set(...c[1])}",[mv,c,before,plain]); out=[]; t=0
        for i in range(n):
            T=t0+secs*i/n; k=round((T-t)*60); s.g.evaluate("k=>{for(let i=0;i<k;i++)CB.step(1/60);CB.render()}",max(0,k)); t+=k/60
            d=s.g.evaluate("()=>{CB.render();return document.querySelector('#view').toDataURL('image/jpeg',.9)}"); im=cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]),np.uint8),1); cv2.putText(im,'%s %.2f'%(mv,t),(6,18),0,.5,(255,255,255),1); out.append(im)
        return out
    def close(s): s.b.close(); s.p.stop(); 
def sheet(I,cols): 
    while len(I)%cols: I.append(np.zeros_like(I[0]))
    return np.vstack([np.hstack(I[i:i+cols]) for i in range(0,len(I),cols)])
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('out');a.add_argument('moves',nargs='+');a.add_argument('--view',default='side');a.add_argument('--from',dest='t0',type=float,default=1.5);a.add_argument('--secs',type=float,default=0);a.add_argument('--n',type=int,default=10);a.add_argument('--cols',type=int,default=5);a.add_argument('--w',type=int,default=380);a.add_argument('--h',type=int,default=270);a=a.parse_args()
    P=Page(a.w,a.h); I=[]
    for m in a.moves:
        for v in a.view.split(','): I+=P.film(m,v,a.t0,a.secs or 1,a.n)
    cv2.imwrite(a.out,sheet(I,a.cols),[1,88]); print(P.err[:2]); P.close()
