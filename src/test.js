import * as THREE from 'three'; import { loadCat, Cat } from './cat/cat.js'; import { applyLook } from './cat/applyLook.js'; import { S, X0, G } from './cat/furMaterial.js';
import * as Anim from './cat/anim.js'; import { I as IDX } from './cat/pose.js'; import * as MV from './cat/moves.js'; const KP = MV.KP || {};
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); document.body.append(r.domElement); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping;
const sc = new THREE.Scene(); sc.background = new THREE.Color('#ccc6c3');
export function guideLight(sc) { const h = new THREE.HemisphereLight('#fff8f4', '#8d8488', 2.3), k = new THREE.DirectionalLight('#fff3e6', 1.7), b = new THREE.DirectionalLight('#dfe0ff', .5); k.position.set(.9, 2.2, 1.0); b.position.set(-1, 1.2, -1.6); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -.6, right: .6, top: .6, bottom: -.6, near: .1, far: 6 }); k.shadow.bias = -.0006; k.shadow.normalBias = .004; k.shadow.radius = 5; sc.add(h, k, b); return { h, k, b }; }
const L = guideLight(sc); const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShadowMaterial({ opacity: .22 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
let cat, an;
window.AnimM = Anim.MOVES; window.IDX = IDX;
window.T = { async init(b64) { const b = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); cat = new Cat(await loadCat(b.buffer)); sc.add(cat.group); applyLook(cat, {}); an = new Anim.CatAnimator(cat); T.cat = cat; T.an = an; return Object.keys(cat.bones).length; },
  shot(o) { const w = o.w || 600, h = o.h || 460; r.setPixelRatio(1); r.setSize(w, h, false); sc.background = new THREE.Color(o.bg || '#ccc6c3'); fl.visible = o.floor !== false; let cam; const s = (o.dots || 1) * S; 
    if (o.look !== undefined) applyLook(cat, o.look); cat.group.position.set(0, 0, 0); cat.group.rotation.set(0, 0, 0);
    if (o.raw) an.apply(KP[o.raw]); else if (o.pose) { const p = an.sample(o.pose, o.t || 0, o); p[IDX.rz] = 0; an.apply(p); } else an.rest(); 
    if (o.persp) { cam = new THREE.PerspectiveCamera(o.fov || 40, w / h, .02, 30); cam.position.set(...o.persp); cam.lookAt(...(o.at || [0, .15, 0])); }
    else { cam = new THREE.OrthographicCamera(-w / 2 * s, w / 2 * s, h / 2 * s, -h / 2 * s, .01, 10); const c = new THREE.Vector3(...(o.c || [0, .17, 0])), d = new THREE.Vector3(...(o.d || [1, 0, 0])).normalize(); cam.position.copy(c).addScaledVector(d, 3); cam.up.set(0, 1, 0); cam.lookAt(c); }
    sc.updateMatrixWorld(true); if (o.after) new Function('cat', 'an', 'THREE', o.after)(cat, an, THREE); r.render(sc, cam); return r.domElement.toDataURL(o.png ? 'image/png' : 'image/jpeg', .93); } };
