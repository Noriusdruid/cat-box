// Fur, eyes and small parts. All patterns are worked out from the cat's rest shape (in the drawing's own dots),
// so any color or pattern works on the same model and stays sharp up close.
import * as THREE from 'three';
export const S = 0.25 / 317, X0 = 512, G = 447;
const BIB = [[112, 24], [141, 25], [150, 20], [165, 16], [180, 26], [205, 31], [225, 29], [240, 25], [260, 19], [280, 13], [300, 11], [330, 9]];
const glsl = /* glsl */`
uniform vec3 uBase,uDark,uLight,uPatch,uWhite,uNose,uPad,uEarIn,uScarC;
uniform int uPattern; uniform vec4 uMarkA; uniform vec4 uMarkB; uniform float uJaw,uSock,uSeed,uPaint,uRim; uniform vec4 uNotch[6];uniform mat3 uEarM;uniform vec3 uEarO; uniform vec4 uScar[8]; uniform vec4 uScarB[8];
varying vec3 vP; varying vec4 vMask; varying vec3 vNr;
float h1(float n){return fract(sin(n*91.345+uSeed)*47453.5453);} float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7))+uSeed)*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.6+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.12;}
float tooth(float c,float w){c/=w;float i=floor(c),f=c-i;return mix((1.-abs(2.*f-1.))*(.35+.65*h1(i)),.34,smoothstep(.25,.8,fwidth(c)));}          // pointed tufts along an edge
vec4 brush(vec3 p,float s){p/=s;vec3 i=floor(p),f=p-i;float b=9.;vec3 id=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 o=vec3(float(x),float(y),float(z));vec3 q=i+o;vec3 r=o+.5+.42*(vec3(h3(q),h3(q+19.),h3(q+47.))*2.-1.)-f;float d=dot(r,r);if(d<b){b=d;id=q;}}
  return vec4(vec3(h3(id+3.),h3(id+5.),h3(id+11.))*2.-1.,h3(id+23.)*2.-1.);}                                  // broad flat brush planes
float bibW(float y){${BIB.slice(1).map((b, i) => `if(y<${b[0].toFixed(1)})return mix(${BIB[i][1].toFixed(1)},${b[1].toFixed(1)},clamp((y-${BIB[i][0].toFixed(1)})/${(b[0] - BIB[i][0]).toFixed(1)},0.,1.));`).join('')}return 9.;}
float aa(float d){float w=max(fwidth(d),.0001)*.75;return smoothstep(-w,w,d);}
vec4 earK(float s){if(s<-1.0)return mix(vec4(1.0,9.0,5.0,0.),vec4(-4.0,18.0,11.5,0.),clamp((s+4.0)/3.0,0.,1.));if(s<5.0)return mix(vec4(-4.0,18.0,11.5,0.),vec4(-9.5,28.0,17.0,0.),clamp((s+1.0)/6.0,0.,1.));if(s<14.0)return mix(vec4(-9.5,28.0,17.0,0.),vec4(-13.0,32.0,19.4,0.),clamp((s-5.0)/9.0,0.,1.));if(s<26.0)return mix(vec4(-13.0,32.0,19.4,0.),vec4(-11.8,29.0,16.8,0.),clamp((s-14.0)/12.0,0.,1.));if(s<38.0)return mix(vec4(-11.8,29.0,16.8,0.),vec4(-7.8,22.0,12.2,0.),clamp((s-26.0)/12.0,0.,1.));if(s<47.0)return mix(vec4(-7.8,22.0,12.2,0.),vec4(-4.2,15.0,8.1,0.),clamp((s-38.0)/9.0,0.,1.));if(s<53.0)return mix(vec4(-4.2,15.0,8.1,0.),vec4(-1.6,10.0,4.7,0.),clamp((s-47.0)/6.0,0.,1.));if(s<57.0)return mix(vec4(-1.6,10.0,4.7,0.),vec4(0.4,6.0,1.6,0.),clamp((s-53.0)/4.0,0.,1.));return vec4(.4,6.,1.,0.);}
float legF(vec3 p){return smoothstep(286.,300.,p.y);}
bool onTail(vec3 p){return p.x>690.&&abs((p.x-666.)*.6018-(p.y-165.)*.7986)<32.;}
float tailS(vec3 p){return dot(p-vec3(666.,165.,0.),vec3(.7986,.6018,0.));}
float white(vec3 p,vec3 n){ // >0 = white
  float az=abs(p.z),w=-9.;
  float t=tooth(az*.85-p.y*.45+vn(p*.16)*3.,2.3)*(.25+.55*vn(p*.13+4.))+tooth(az*.7-p.y*.6+vn(p*.1)*4.,6.1)*.42;
  if(uMarkA.x>.5){vec3 q=(p-vec3(172.,125.5,0.))/vec3(20.,19.5,23.);float m=1.-length(q);m=max(m*18.,(5.2-az*1.15)-max(0.,112.-p.y)*.9-max(0.,p.x-192.)*3.);w=max(w,m+(tooth(atan(p.y-118.,p.x-150.)*34.,1.7)*1.5+vn(p*.35)*1.6-1.3));}      // muzzle
  if(uMarkA.y>.5&&p.y>128.){float front=(p.y<300.?1.:0.);float lim=p.y<172.?mix(222.,300.,clamp((p.y-136.)/36.,0.,1.)):400.;float m=bibW(p.y)-az+t*4.6-1.8;m=min(m,(lim-p.x)*.8);m=min(m,(312.-p.x)*.8+t*3.);if(p.x>345.||p.y>301.)m=-9.;w=max(w,min(m,p.y-128.));}          // throat and bib
  if(uMarkA.z>.5){float m=min(min(p.y-(269.+max(0.,p.x-380.)*.11)+t*3.,430.-p.x+20.+tooth(p.z,5.)*8.),34.-az);m=min(m,(p.x-388.)*.8+t*3.);if(p.x>330.&&p.y<300.&&n.y>.2)w=max(w,m);}                                                                 // belly
  if(uMarkA.w>.5&&onTail(p)){float s=tailS(p);w=max(w,s-(280.+uMarkB.x)+tooth(atan(p.z,p.y-165.-s*.6018)*9.,3.4)*9.-4.);}                                                                                                      // tail tip
  if(uSock>0.){float hi=p.x<450.?uSock:uSock*1.15;w=max(w,p.y-(447.-hi)-3.+tooth(atan(p.z*sign(p.z)-(p.x<450.?25.5:36.),p.x-(p.x<450.?337.:704.))*11.,1.3)*3.4+vn(p*.3)*3.4);}                                                   // socks
  if(uMarkB.y>.5){float m=(p.y-mix(96.,208.,smoothstep(255.,400.,p.x)))+(fbm(p*.03)-.5)*70.;if(p.x<300.)m=min(16.-az*1.0+(p.y-60.)*.55,p.y-40.);w=max(w,m+t*3.);}                                                         // half white
  return w;}
vec3 furBase(vec3 p,vec3 n,out float patchy){
  vec3 c=uBase;float az=abs(p.z);patchy=0.;float s=tailS(p);bool tail=onTail(p)&&s>24.;bool head=p.x<262.&&p.y<152.;
  if(uPattern==1||uPattern==2){ // tabby: lighter belly, stripes or spots
    float warp=(fbm(p*.045)-.5)*2.;float under=smoothstep(.15,.95,n.y)*step(p.y,300.)+smoothstep(136.,150.,p.y)*step(p.x,250.);
    c=mix(uBase,uLight,clamp(under,0.,1.)*.75);float k=-.7;
    if(tail)k=sin(s*.21+.6)*1.15-.25;
    else if(head){float fore=smoothstep(92.,80.,p.y);k=mix(-.7,cos(az*.42)*1.3-.35,fore*step(az,30.));float ck=(p.y-102.)*.9-(p.x-208.)*.35;float cheek=step(207.,p.x)*step(90.,p.y);k=max(k,mix(-.7,sin(ck*.30+warp*.7)*1.3-.55,cheek));
      k=max(k,step(p.y,99.)*smoothstep(206.,216.,p.x)*(1.-smoothstep(0.,3.4,abs(p.y-90.+(p.x-206.)*.10)))*1.4-.3);}
    else if(p.y>286.){float yy=p.x<450.?p.y:p.y+p.x*.25;k=sin(yy*.21+warp*1.2)*1.2-.35-smoothstep(395.,420.,p.y);k=mix(-.7,k,smoothstep(-1.2,.2,n.z*sign(p.z)));}
    else if(uPattern==1){float xx=p.x+(p.y-190.)*.28*sign(p.x-520.)*-1.+warp*13.;k=sin(xx*.158)*1.35+(vn(vec3(floor(xx*.0252),p.y*.035,sign(p.z)))-.62)*1.5;k=mix(-.7,max(k,(7.-az)*.35),smoothstep(268.,235.,p.y));if(p.x>555.&&p.y>175.)k=sin((p.y+p.x*.22+warp*9.)*.17)*1.3-.35;}
    if(uPattern==2&&!tail&&!head){vec3 q=vec3(p.x,p.y,p.z>0.?az:az+300.)/vec3(23.,19.,24.);vec3 i=floor(q);float b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 o=i+vec3(float(x),float(y),float(z));vec3 r=o+.5+.34*(vec3(h3(o),h3(o+9.),h3(o+31.))*2.-1.)-q;float dd=length(r*vec3(1.,1.15,.8))/(.75+.5*h3(o+77.));b=min(b,dd);}k=mix(-1.,(.42-b)*4.,smoothstep(285.,255.,p.y+(p.y>300.?-60.:0.)));if(p.y<170.)k=max(k,(5.5-az)*.35);}
    float e=aa(k+(tooth(p.y*.6+p.x*.35,2.3)-.4)*.16*smoothstep(-.45,-.1,k));c=mix(c,uDark,e*.92);patchy=e;}
  if(uPattern==3){float a=fbm(p*vec3(.0125,.017,.014)+uSeed*3.7),b=fbm(p*vec3(.0115,.016,.015)+31.+uSeed*2.3);float t=tooth(p.y*.5+p.x*.4,2.4)*.018,lo=.22*smoothstep(225.,300.,p.y)+.16*smoothstep(118.,145.,p.y)*step(p.x,262.);if(a+t-lo>.47)c=uPatch;if(b+t-lo>.52)c=uDark;c=mix(c,c*.9,vn(p*.12));}       // patches
  if(uPattern==4){float m=0.;if(head){vec3 q=(p-vec3(180.,108.,0.))/vec3(38.,32.,30.);m=1.-smoothstep(.70,1.2,length(q)+(fbm(p*.09)-.5)*.3);m=max(m,smoothstep(62.,46.,p.y)*smoothstep(12.,20.,az));}
    m=max(m,p.y>290.?smoothstep(330.,405.,p.y+fbm(p*.05)*20.):0.);if(tail)m=max(m,smoothstep(10.,70.,s));c=mix(mix(uBase,uLight,smoothstep(-.2,1.,n.y)*.5),uDark,m*.95);}                                               // points
  return c;}
`;
export function furMaterial(info) {
  const ef = info.earFrame;
  const u = { uBase: { value: new THREE.Color() }, uDark: { value: new THREE.Color() }, uLight: { value: new THREE.Color() }, uPatch: { value: new THREE.Color() }, uWhite: { value: new THREE.Color() }, uNose: { value: new THREE.Color() }, uPad: { value: new THREE.Color() }, uEarIn: { value: new THREE.Color() }, uScarC: { value: new THREE.Color('#c98d86') },
    uPattern: { value: 0 }, uMarkA: { value: new THREE.Vector4() }, uMarkB: { value: new THREE.Vector4() }, uSock: { value: 0 }, uJaw: { value: 0 }, uFluff: { value: 0 }, uPuff: { value: 0 }, uSeed: { value: 1 }, uEarM: { value: new THREE.Matrix3().set(...ef[1], ...ef[2], ...ef[3]) }, uEarO: { value: new THREE.Vector3(...ef[0]) }, uPaint: { value: 1 }, uRim: { value: 1 },
    uNotch: { value: [...Array(6)].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uScar: { value: [...Array(8)].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uScarB: { value: [...Array(8)].map(() => new THREE.Vector4(0, 0, 0, 0)) } };
  const m = new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0, side: THREE.DoubleSide, shadowSide: THREE.FrontSide });
  m.userData.u = u;
  const vtx = s => s.replace('#include <common>', `#include <common>\nattribute vec4 aMask;varying vec3 vP;varying vec4 vMask;varying vec3 vNr;uniform float uFluff,uPuff;`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>\nvP=vec3(${X0.toFixed(1)}-position.z/${S},${G.toFixed(1)}-position.y/${S},-position.x/${S});vMask=aMask;vNr=vec3(-normal.z,-normal.y,-normal.x);
{float s=dot(vP-vec3(666.,165.,0.),vec3(.7986,.6018,0.));float q=step(690.,vP.x)*smoothstep(8.,70.,s)*step(abs((vP.x-666.)*.6018-(vP.y-165.)*.7986),32.);float j=.75+.5*fract(sin(dot(floor(vP*.35),vec3(12.9,78.2,37.7)))*4375.5);float am=q*(uFluff*(11.*smoothstep(338.,290.,s)+4.)+uPuff*9.)*j;am+=uPuff*4.5*j*smoothstep(22.,4.,abs(vP.z))*smoothstep(172.,140.,vP.y)*smoothstep(300.,350.,vP.x)*step(vP.x,690.);transformed+=normal*am*${S};}`);
  const notch = `for(int i=0;i<6;i++){vec4 k=uNotch[i];if(k.w>0.&&vP.z*k.z>0.){vec2 d=vec2(vP.y-k.x,(abs(vP.z)-k.y)*.8+(vP.x-238.)*.55);float r=length(d*vec2(1.,1.25))+(tooth(atan(d.x,d.y)*3.,.8)-.5)*1.2;if(r<k.w&&vMask.g>-.5&&vP.y<74.)discard;notchE=max(notchE,smoothstep(k.w+2.,k.w,r)*step(vP.y,74.));}}`;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = vtx(s.vertexShader);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + glsl)
      .replace('#include <color_fragment>', `
        vec3 rn=normalize(vNr);float notchE=0.;${notch}
        float pt;vec3 fc=furBase(vP,rn,pt);float wv=white(vP,rn);float wm=smoothstep(-.45,.45,wv);float ap=smoothstep(258.,286.,vP.y)*(1.-smoothstep(322.,352.,vP.y))*smoothstep(308.,334.,vP.x)*(1.-smoothstep(382.,408.,vP.x))*(1.-smoothstep(30.,48.,abs(vP.z)));   // the armpit lies in its own shade
        
        fc=mix(fc,uWhite,wm);
        bool headR=vP.x<262.&&vP.y<152.;
        vec3 bp=vP+(fbm(vP*.04)-.5)*10.;if(!headR){if(vP.y>286.)bp.y*=.4;else if(onTail(vP))bp.xy=vec2(tailS(vP)*.35,0.);else{bp.x=(vP.x+vP.y*.35)*.42;bp.y=vP.y-vP.x*.12;}}vec4 br=brush(bp,headR?17.:21.);vec4 br2=brush(bp*vec3(.8,1.,1.)+50.,headR?9.:11.);
        float lum=dot(fc,vec3(.3,.6,.1));float amp=mix(.24,.075,smoothstep(.0,.35,lum));
        fc*=1.+uPaint*amp*(br.w*.62+br2.w*.38);
        float st=vn(vec3(vP.x*.10,vP.y*.55,vP.z*.55))*.5+vn(vec3(vP.x*.6,vP.y*.13,vP.z*.6))*.5;fc*=1.+(st-.5)*.16;                                      // fine hair direction
        if(headR){vec3 ed=vec3(vP.xy,abs(vP.z))-vec3(205.6,94.6,20.6);float er=length(ed);float cr=smoothstep(21.,15.5,er)*smoothstep(1.,7.,ed.y+ed.x*.0);fc*=1.+.42*cr*(1.-wm)*(1.-smoothstep(.1,.4,lum));}
        // inside of the ear, with pale hairs from the front edge
        float ei=0.;vec3 el=uEarM*(vec3(vP.xy,abs(vP.z))-uEarO);float ew=(fwidth(el.y)+fwidth(el.z))*.7;if(headR&&vP.y<84.&&el.x>-5.&&abs(el.z)<30.&&el.y>-30.&&el.y<34.){vec4 k=earK(el.x);vec2 q=vec2((el.y-.5*(k.x+k.y))/max(.5,.5*(k.y-k.x)),el.z/max(.5,k.z));float r=length(q);float fw=clamp(ew/max(2.,k.z),.004,.3);ei=smoothstep(1.06+fw,1.06-fw,r)*step(-3.4,el.x)*step(el.x,55.);ei=max(ei,step(el.x,4.)*step(-9.,el.x)*step(-5.,el.y)*step(el.y,15.)*step(abs(el.z),11.));}
        if(ei>0.){float edge=max(3.,earK(el.x).z);vec3 ec=uEarIn*(.74+.4*smoothstep(-2.,30.,el.x))*(1.-.22*smoothstep(.55,1.,abs(el.z)/edge));float hs=0.;for(int k=0;k<2;k++){float kk=float(k);float c=(el.x*.92+el.z*(.42+.16*kk))/(2.5+.9*kk)+kk*13.;float id=floor(c),f=abs(2.*(c-id)-1.);float ln=(9.+15.*h1(id+kk*40.))*smoothstep(44.,16.,el.x)*smoothstep(-6.,2.,el.x);float dd=(edge-el.z)/max(ln,.01);hs=max(hs,(1.-smoothstep(.35,.8,f/(1.02-clamp(dd,0.,1.))))*step(dd,1.)*(.55+.45*h1(id+3.)));}ec=mix(ec,mix(uWhite,uEarIn,.25),hs*.62);fc=mix(fc,ec,ei);}
        // nose leather, mouth line, mouth inside, lid rims
        vec2 nq=vec2(abs(vP.z),vP.y-116.6);float nz=1.-pow(pow(nq.x/max(1.2,8.6-max(0.,nq.y)*.62),2.6)+pow(abs(nq.y)/(nq.y<0.?4.6:10.),2.6),1./2.6);nz=min(nz,(175.5-vP.x)*.5);float nw=aa(nz*5.);
        vec3 nc=uNose*(1.06-.5*smoothstep(118.2,120.2,vP.y)*(1.-smoothstep(1.2,3.6,abs(vP.z))*.15));nc*=mix(1.,.35,smoothstep(2.6,1.2,length(vec2(vP.y-119.2,(abs(vP.z)-5.4)*.62))));fc=mix(fc,nc,nw);
        float ph=smoothstep(.95,.3,abs(vP.z))*smoothstep(124.,126.,vP.y)*smoothstep(137.,134.,vP.y)*step(vP.x,181.);fc*=1.-.72*ph;fc*=1.-.5*ap;
        // dots the whiskers grow from
        if(headR&&vP.x<196.&&vP.y>117.&&vP.y<132.&&abs(vP.z)>9.){vec2 w=vec2(vP.x-176.,(vP.y-121.5));w.x/=5.;w.y/=3.6;vec2 fw=fract(w)-.5;float dt=smoothstep(.2,.1,length(fw*vec2(1.25,1.)));fc*=1.-.35*dt*step(0.,w.x)*step(w.x,3.);}
        fc=mix(fc,mix(mix(vec3(.045,.022,.024),fc*.55,smoothstep(188.,196.,vP.x)),vec3(.30,.07,.07)*(.2+.9*vMask.r),uJaw),smoothstep(.45,.7,vMask.b));
        fc=mix(fc,vec3(.011,.009,.013),smoothstep(.12,.5,vMask.a));
        // paw pads
        if(vP.y>439.5&&rn.y>.45){bool f=vP.x<450.;vec2 c=f?vec2(329.,25.5):vec2(697.,37.5);vec2 q=vec2(vP.x-c.x,abs(vP.z)-c.y);float d=1.-length((q-vec2(3.,0.))/vec2(8.6,8.4));for(int i=0;i<4;i++){float fi=float(i)-1.5;float ab=abs(fi);d=max(d,1.-length((q-vec2(-14.+(ab>1.?4.2:0.),fi*8.9))/vec2(4.6,3.5)));}fc=mix(fc,uPad,aa(d*5.));}
        // scars: bare skin strokes  a=(x,y,side,len) b=(dir x,dir y,width,-)
        float sc=0.,se=0.;for(int i=0;i<8;i++){vec4 a=uScar[i],b=uScarB[i];if(a.w<=0.||(a.z!=0.&&a.z*vP.z<0.))continue;vec2 d=(b.w>.5?vec2(abs(vP.z),vP.y):vP.xy)-a.xy;if(b.w>.5&&vP.x>236.)continue;float al=dot(d,b.xy),ac=dot(d,vec2(-b.y,b.x));float tt=al/a.w;float wd=b.z*sqrt(max(0.,1.-tt*tt))*(.8+.4*vn(vP*.5));float k=abs(tt)<1.?wd-abs(ac+sin(tt*2.)*b.z*.5):-3.;sc=max(sc,smoothstep(-.35,.35,k));se=max(se,smoothstep(-1.6,0.,k));}
        fc=mix(fc,fc*.62,se*(1.-sc));fc=mix(fc,uScarC*(.75+.5*lum),sc*(1.-ei)*.92);
        fc=mix(fc,uEarIn*.55,notchE*.8);
        if(!gl_FrontFacing&&vP.y<80.)fc=uEarIn*.6;
        fc*=mix(.42,1.,smoothstep(.15,.95,vMask.r));
        diffuseColor.rgb=fc;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nnormal=normalize(normal+uPaint*(headR?.10:.17)*(br.xyz*.7+br2.xyz*.4));`)
      .replace('#include <opaque_fragment>', `{vec3 V=normalize(vViewPosition);float fr=pow(1.-clamp(abs(dot(V,normal)),0.,1.),3.);float upN=clamp((vec4(normal,0.)*viewMatrix).y*.6+.5,0.,1.);
        float drk=1.-smoothstep(0.,.3,lum);outgoingLight+=uRim*fr*upN*mix(vec3(.10),vec3(.20,.18,.25),drk)*(.35+.65*vMask.r);}\n#include <opaque_fragment>`);
  };
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  d.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = vtx(s.vertexShader); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + glsl.split('vec4 brush')[0]).replace('#include <map_fragment>', `float notchE=0.;${notch}\n#include <map_fragment>`); };
  return { fur: m, depth: d, u };
}
export function eyeMaterial() {
  const u = { uIris: { value: new THREE.Color('#e3b22b') }, uIris2: { value: new THREE.Color('#9a6a14') }, uPupil: { value: 0.2 }, uGlow: { value: 0 }, uBlind: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vE;varying float vSide;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=vec3(-normal.z,-normal.y,-normal.x);vSide=sign(-position.x);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vE;varying float vSide;uniform vec3 uIris,uIris2;uniform float uPupil,uGlow,uBlind;')
      .replace('#include <color_fragment>', `
        vec3 e=normalize(vE),g=normalize(vec3(-.93,.0,.27*vSide));vec3 ax=normalize(cross(g,vec3(0.,1.,0.))),ay=cross(ax,g);vec2 q=vec2(dot(e,ax),-dot(e,ay));float r=length(q);if(dot(e,g)<0.)r=1.;
        vec3 ic=mix(uIris,uIris2,smoothstep(.18,.86,r)*.75);ic*=.9+.3*smoothstep(.3,-.6,q.y);
        float a=atan(q.y,q.x);ic*=.95+.08*sin(a*23.)*smoothstep(.2,.7,r)+.04*sin(a*51.+2.);
        float w=uPupil*sqrt(max(0.,1.-pow(q.y/.60,2.)));float pu=smoothstep(.018,-.018,abs(q.x)-w)*step(abs(q.y),.60);
        ic=mix(ic,vec3(.012,.010,.012),pu);ic=mix(ic,vec3(.02,.015,.015),smoothstep(.80,.90,r));
        ic=mix(ic,vec3(.62,.70,.74)*(.8+.2*r),uBlind);
        ic*=mix(1.,.45,smoothstep(.12,.55,q.y));
        diffuseColor.rgb=ic;`)
      .replace('#include <opaque_fragment>', `{vec3 n=normalize(normal);float h=smoothstep(.972,.982,dot(n,normalize(vec3(-.22,.36,.90))));float h2=0.;outgoingLight=mix(outgoingLight,vec3(1.,.98,.94),clamp(h+h2,0.,1.));outgoingLight+=diffuseColor.rgb*(.42+uGlow);}\n#include <opaque_fragment>`);
  };
  return { mat: m, u };
}
