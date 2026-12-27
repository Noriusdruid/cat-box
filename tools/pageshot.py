"""Opens the finished page and photographs it. python tools/pageshot.py out.jpg W H 'js to run' seconds"""
import sys,os
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def run(jobs,w=1440,h=860):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']); g=b.new_page(viewport=dict(width=w,height=h)); err=[]
        g.on('console',lambda m:err.append(m.text) if m.type=='error' else None); g.on('pageerror',lambda e:err.append(str(e))); g.add_init_script('window.__manual=1'); g.goto('file://'+R+'/web/index.html'); g.wait_for_function('window.CB',timeout=60000)
        for out,js,sec in jobs:
            g.evaluate('([js,s])=>{(0,eval)(js);for(let t=0;t<s;t+=1/60)CB.step(1/60);CB.render()}',[js,sec]); g.screenshot(path=out,type='jpeg',quality=88)
        print('errors:',[e[:600] for e in err][:3]); print('triangles',g.evaluate('CB.stats().triangles'),'calls',g.evaluate('CB.stats().calls')); b.close()
if __name__=='__main__': run([(sys.argv[1],sys.argv[4] if len(sys.argv)>4 else '0',float(sys.argv[5]) if len(sys.argv)>5 else .5)],int(sys.argv[2]),int(sys.argv[3]))
