"""Renders the real game model in headless Chrome. from tools.shots import Stage"""
import subprocess,base64,cv2,numpy as np,os
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Stage:
    def __enter__(s):
        subprocess.check_call([R+'/node_modules/.bin/esbuild',R+'/src/test.js','--bundle','--format=iife','--outfile='+R+'/work/test.bundle.js','--log-level=error'])
        open(R+'/work/test.html','w').write('<!doctype html><body><script src="test.bundle.js"></script>')
        s.pw=sync_playwright().start(); s.b=s.pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--allow-file-access-from-files'])
        s.p=s.b.new_page(); s.err=[]; s.p.on('console',lambda m:s.err.append(m.text) if m.type in('error','warning') else None); s.p.on('pageerror',lambda e:s.err.append(str(e))); s.p.goto('file://'+R+'/work/test.html')
        s.p.evaluate('b=>T.init(b)',base64.b64encode(open(R+'/assets/cat.glb','rb').read()).decode()); return s
    def shot(s,**o):
        d=s.p.evaluate('o=>T.shot(o)',o); return cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]),np.uint8),1)
    def __exit__(s,*a):
        e=[x for x in s.err if 'GPU stall' not in x and 'GL Driver' not in x]
        if e: print('PAGE:',*[x[:1500] for x in e[:3]],sep='\n')
        s.b.close(); s.pw.stop()
