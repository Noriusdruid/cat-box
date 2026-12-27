import * as THREE from 'three'; import { COLORS, DEFAULT } from './looks.js';
export const EYES = { amber: ['#f6cb3f', '#c28a1c'], green: ['#a9c24a', '#4d7a2c'], blue: ['#7fc0e6', '#2d6aa8'], copper: ['#e0842e', '#8f3d10'], hazel: ['#c9b24a', '#6f7a2a'], aqua: ['#7fd8c4', '#22837c'], violet: ['#b7a0e6', '#6448a8'] };
export const PATTERNS = ['solid', 'tabby', 'spotted', 'patches', 'points'];
const lin = c => new THREE.Color(c);
export function applyLook(cat, L) {
  L = { ...DEFAULT, ...L, marks: { ...DEFAULT.marks, ...(L.marks || {}) } }; const u = cat.fur.u, c = COLORS[L.color] || L.color;
  u.uBase.value.set(c[0]); u.uDark.value.set(L.dark || c[1]); u.uLight.value.set(c[2]); u.uPatch.value.set(L.patch || '#c9793a'); u.uWhite.value.set(L.white || '#eadccb'); u.uNose.value.set(L.nose || '#cf8f7e'); u.uPad.value.set(L.pads || '#c98f86'); u.uEarIn.value.set(L.earIn || '#b57d70');
  u.uPattern.value = Math.max(0, PATTERNS.indexOf(L.pattern)); const m = L.marks; u.uMarkA.value.set(m.muzzle, m.bib, m.belly, m.tailTip); u.uMarkB.value.set(0, m.half, 0, 0); u.uSock.value = L.socks; u.uSeed.value = L.seed;
  const ey = (e, k) => { const q = EYES[k] || EYES.amber; e.u.uIris.value.set(q[0]); e.u.uIris2.value.set(q[1]); }; ey(cat.eyeL, L.eyes); ey(cat.eyeR, L.eyesR || L.eyes); cat.look = L;
}
