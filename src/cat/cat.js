// Loads the cat and dresses it. One shared mesh; every look is colors and switches.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { furMaterial, eyeMaterial } from './furMaterial.js';
export async function loadCat(buffer) {
  const g = await new Promise((ok, no) => new GLTFLoader().parse(buffer, '', ok, no)); return { gltf: g, extras: g.parser.json.extras };
}
export class Cat {
  constructor(src) {
    this.group = new THREE.Group(); this.info = src.extras; const root = src.gltf.scene; this.group.add(root); this.bones = {}; this.parts = {};
    root.traverse(o => { if (o.isBone) this.bones[o.name] = o; if (o.isMesh) this.parts[o.name] = o; });
    const f = furMaterial(this.info); this.fur = f; this.eyeL = eyeMaterial(); this.eyeR = eyeMaterial();
    const M = { whisker: new THREE.MeshBasicMaterial({ color: '#e9e2da', transparent: true, opacity: .85 }), tooth: new THREE.MeshStandardMaterial({ color: '#f3ead8', roughness: .4 }), tongue: new THREE.MeshStandardMaterial({ color: '#c9706c', roughness: .6 }),
      collar: new THREE.MeshStandardMaterial({ color: '#84443a', roughness: .7 }), brass: new THREE.MeshStandardMaterial({ color: '#dcae52', roughness: .38, metalness: .15, emissive: '#3a2808' }) }; this.mats = M;
    for (const [n, o] of Object.entries(this.parts)) { o.frustumCulled = false; o.castShadow = !/whisk|teeth|tongue|ball/.test(n); o.receiveShadow = !/whisk/.test(n); const c = o.geometry.attributes.color; if (c) { o.geometry.setAttribute('aMask', c); o.geometry.deleteAttribute('color'); }
      const k = o.material.name; if (k === 'fur') { o.material = f.fur; o.customDepthMaterial = f.depth; } else if (k === 'eye') o.material = n === 'ballL' ? this.eyeL.mat : this.eyeR.mat; else o.material = M[k]; }
    this.rest = {}; for (const [n, b] of Object.entries(this.bones)) this.rest[n] = { p: b.position.clone(), q: b.quaternion.clone() };
  }
}
