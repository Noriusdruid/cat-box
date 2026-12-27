"""Plays the climb: walks to a spot, looks at the next one, runs and jumps. Checks where the cat ends up."""
import sys; sys.path.insert(0,'tools'); import film; from film import Page
P=Page(320,200); g=P.g; g.evaluate("()=>CB.enter()")
JS='''([start,to,sprint,wantY])=>{const G=CB.game(),p=G.pl,K=G.k;let hit=0;K.clear();p.reset();p.p.set(...start);p.seen=start[1];p.grounded=true;p.gait='stand';const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);let best=0,air=0,t=0,jumped=false;p.head=Math.atan2(to[0]-start[0],to[1]-start[2]);
for(let i=0;i<240;i++){const dx=to[0]-p.p.x,dz=to[1]-p.p.z,d=Math.hypot(dx,dz);const near=d<.12;G.yaw=near?p.head:Math.atan2(dx,dz);G.still=0;K.clear();if(!near)K.add('KeyW');if(sprint&&d>.6)K.add('ShiftLeft');if(!jumped&&(i>14)){G.jump=true;jumped=true}if(p.p.y<wantY+.12||p.v.y<0)K.add('Space');G.step(1/60,1);if(p.grounded&&Math.abs(p.p.y-wantY)<.13)hit=1;best=Math.max(best,p.p.y);t++;if(near&&p.grounded&&jumped)break}
for(let i=0;i<20;i++){K.clear();G.step(1/60,1)}return [+p.p.x.toFixed(2),+p.p.y.toFixed(2),+p.p.z.toFixed(2),+best.toFixed(2),t,!!hit||Math.abs(p.p.y-wantY)<.06]}'''
R=[('lawn to crate',[-2.2,0,2.5],[-3.05,2.55],0,.42),('crate to bench',[-3.05,.42,2.5],[-3.6,2.0],0,.75),('bench to top shelf',[-3.6,.75,1.9],[-3.95,1.6],0,1.12),('shelf to fence',[-3.95,1.12,1.2],[-4.2,.8],0,1.372),('bench to fence',[-3.6,.75,1.4],[-4.2,1.0],0,1.372),('fence to shed roof',[-4.2,1.372,3.5],[-3.7,4.5],0,1.99),('roof to ridge',[-3.8,1.95,5.0],[-3.2,5.2],0,2.34),('fence to branch',[-4.2,1.372,-.3],[-4.05,-1.2],0,2.165),('lawn to porch',[1.2,0,2.1],[2.4,1.6],0,.6),('porch to rail',[2.7,.6,1.6],[2.8,2.31],0,1.17),('rail to house fence',[3.2,1.17,2.31],[3.0,1.4],0,.6),('sprint jump over the yard',[-2.6,0,0],[1.0,0],1,0),('alley: crate',[-2.9,0,8.4],[-3.6,8.9],0,.42),('crate to bin',[-3.5,.42,8.9],[-2.6,8.9],0,1.14),('stack of crates',[-1.7,0,-3.0],[-1.08,-2.95],0,.3),('stack top',[-1.0,.3,-2.95],[-.7,-3.03],0,.6)]
bad=0
for n,a,b,s,y in R:
    r=g.evaluate(JS,[a,b,s,y]); print('%-28s want %.2f got y %.2f at %s,%s best %.2f  %s'%(n,y,r[1],r[0],r[2],r[3],'ok' if r[5] else 'MISSED')); bad+=not r[5]
print('missed',bad,P.err[:2]); P.close()
