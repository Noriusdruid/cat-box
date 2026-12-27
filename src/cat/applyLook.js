import { COLORS, DEFAULT, EYES, PATTERNS, EARS, SCARS, COLLARS } from './looks.js';
export function applyLook(cat, L) {
  L = { ...DEFAULT, ...L, marks: { ...DEFAULT.marks, ...(L.marks || {}) } }; const u = cat.fur.u, c = COLORS[L.color] || COLORS.charcoal;
  // patches are white cats with orange and black; points keep the body pale
  const base = L.pattern === 'patches' ? COLORS.white : c;
  u.uBase.value.set(base[0]); u.uDark.value.set(L.pattern === 'patches' ? (L.color === 'white' ? '#2a262b' : c[1]) : L.pattern === 'points' ? '#3b2a24' : c[1]); u.uLight.value.set(base[2]); u.uPatch.value.set(L.pattern === 'patches' && L.color !== 'white' ? c[0] : '#c9793a');
  u.uWhite.value.set('#eadccb'); u.uNose.value.set('#cf8f7e'); u.uPad.value.set('#c98f86'); u.uEarIn.value.set('#b57d70');
  u.uPattern.value = Math.max(0, Object.keys(PATTERNS).indexOf(L.pattern)); const m = L.marks; u.uMarkA.value.set(m.muzzle, m.bib, m.belly, m.tailTip); u.uSock.value = L.socks; u.uSeed.value = L.seed || 1;
  const T = L.tail; u.uMarkB.value.set(T === 'bob' ? -208 : 0, m.half, 0, 0); u.uFluff.value = T === 'fluffy' ? 1 : 0; cat.kink = T === 'kinked' ? 58 : 0; const sc = T === 'bob' ? [1, .92, .74, .5, .06, 1, 1, 1] : [1, 1, 1, 1, 1, 1, 1, 1]; sc.forEach((s, i) => cat.bones['tail' + i].scale.setScalar(s));
  u.uNotch.value.forEach((v, i) => { const e = EARS[L.ears[i]]; e ? v.set(...e[1]) : v.set(0, 0, 0, 0); }); const st = L.scars.flatMap(k => SCARS[k] ? SCARS[k][1] : []); u.uScar.value.forEach((v, i) => { const s = st[i]; if (s) { const n = Math.hypot(s[1][0], s[1][1]); v.set(...s[0]); u.uScarB.value[i].set(s[1][0] / n, s[1][1] / n, s[1][2], s[1][3]); } else { v.set(0, 0, 0, 0); u.uScarB.value[i].set(1, 0, 0, 0); } });
  const ey = (e, k) => { const q = EYES[k] || EYES.amber; e.u.uIris.value.set(q[0]); e.u.uIris2.value.set(q[1]); }; ey(cat.eyeL, L.eyes); ey(cat.eyeR, L.eyesR || L.eyes); const co = COLLARS[L.collar]; cat.parts.collar.visible = cat.parts.charm.visible = !!co; if (co) cat.mats.collar.color.set(co); cat.look = L;
}
