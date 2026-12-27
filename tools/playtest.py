"""The real page, real clock, real keys and mouse."""
import time,sys,os
from playwright.sync_api import sync_playwright
R='/home/claude/cat-box'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']); g=b.new_page(viewport=dict(width=1280,height=720)); err=[]; g.on('pageerror',lambda e:err.append(str(e))); g.on('console',lambda m:err.append(m.text) if m.type=='error' else None)
    g.goto('file://'+R+'/web/index.html'); g.wait_for_function('window.CB',timeout=60000); time.sleep(1); g.screenshot(path=R+'/work/ui0.png')
    g.click('#go'); time.sleep(2); st=lambda: g.evaluate("()=>{const p=CB.game().pl;return [p.gait,+p.p.x.toFixed(2),+p.p.y.toFixed(2),+p.p.z.toFixed(2),+p.sp.toFixed(2)]}"); print('start',st())
    g.keyboard.down('w'); time.sleep(2.5); print('w',st()); g.keyboard.down('Shift'); time.sleep(1.2); print('shift',st()); g.screenshot(path=R+'/work/ui1.png'); g.keyboard.press('Space'); time.sleep(.6); print('space',st()); g.keyboard.up('Shift'); g.keyboard.up('w'); time.sleep(2.5); print('rest',st())
    g.keyboard.down('c'); g.keyboard.down('a'); time.sleep(1.5); print('stalk',st()); g.keyboard.up('c'); g.keyboard.up('a'); g.keyboard.press('x'); g.keyboard.down('d'); time.sleep(1.5); print('walk',st()); g.keyboard.up('d')
    y0=g.evaluate('CB.game().yaw'); g.mouse.move(600,350); g.mouse.down(); g.mouse.move(700,360,steps=6); time.sleep(.5); print('mouse turned',round(g.evaluate('CB.game().yaw')-y0,2)); g.mouse.up(); g.keyboard.press('v'); time.sleep(.4); print('slow',g.evaluate("[...document.querySelectorAll('#speeds .on')].map(b=>b.textContent)")); g.keyboard.press('v'); g.keyboard.press('r'); time.sleep(.5); print('restart',st())
    print('draw',g.evaluate("CB.stats()")); g.evaluate("document.exitPointerLock&&document.exitPointerLock()"); time.sleep(.6); g.click('#go'); time.sleep(1); g.screenshot(path=R+'/work/ui2.png'); print('back',g.evaluate("[document.body.className,CB.an.move]")); 
    g.click('text=Move'); time.sleep(.6); print('menu works',g.evaluate("CB.an.move")); print('errors',[e for e in err if 'google' not in e and 'ERR_' not in e][:4]); b.close()
