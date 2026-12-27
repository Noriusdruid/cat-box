// Puts a pose on the bones: spine by angles, legs by where the paws are.
import * as THREE from 'three'; import { I, blade } from './pose.js';
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), RAD = Math.PI / 180, X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), CM = .01;
export class Rig {
  constructor(cat) {
    this.cat = cat; const B = this.b = cat.bones, W = this.w = {}; const R = cat.rest; const g = n => { const p = V(); let b = B[n]; while (b && R[b.name]) { p.add(R[b.name].p); b = b.parent; } return p; }; for (const n in B) W[n] = g(n);
    this.legs = {}; for (const s of 'LR') {
      this.legs['F' + s] = { s, scap: 'fScap' + s, up: 'fUpper' + s, lo: 'fLower' + s, ft: 'fPaw' + s, toe: 'fToe' + s, pole: -1, par: 'fScap' + s, half: [['fElb' + s, 'fLower' + s], ['fWri' + s, 'fPaw' + s]] };
      this.legs['H' + s] = { s, up: 'hThigh' + s, lo: 'hShin' + s, ft: 'hFoot' + s, toe: 'hToe' + s, pole: 1, par: 'hips', half: [['hHip' + s, 'hThigh' + s], ['hKnee' + s, 'hShin' + s], ['hHock' + s, 'hFoot' + s]] }; }
    for (const k in this.legs) { const L = this.legs[k]; L.a = W[L.lo].clone().sub(W[L.up]); L.b = W[L.ft].clone().sub(W[L.lo]); L.c = W[L.ft].clone().sub(W[L.toe]); L.la = L.a.length(); L.lb = L.b.length(); L.ball = W[L.toe].clone(); L.qa0 = basis(L.a, L.pole); L.qb0 = basis(L.b, L.pole); L.o = {};
      const ang = (u, v) => u.angleTo(v) / RAD, na = L.a.clone().negate(), nb = L.b.clone().negate(), nc = L.c.clone().negate(); L.K0 = ang(na, L.b); L.A0 = ang(nb, nc); L.sK = Math.sign(ang(na, L.b.clone().applyAxisAngle(X, .02)) - L.K0); L.sA = Math.sign(ang(nb, nc.clone().applyAxisAngle(X, .02)) - L.A0); const at = q => this.chain(L, q - L.K0, 0, L.o).length(); L.d0 = at(138); L.d1 = at(156); }                // never quite straight: past d0 it eases towards d1
    const e = cat.info.eyeAxis; this.lid = { ax: new THREE.Vector3(-e[0][2], -e[0][1], -e[0][0]).normalize(), up: e[2], lo: e[3] }; this.tail = Array.from({ length: 8 }, (_, i) => B['tail' + i]);
    this.lag = Array.from({ length: 8 }, () => ({ w: 0, p: 0 }));
  }
  apply(P, dt = 0) {
    const g = k => P[I[k]], B = this.b, W = this.w, R = this.cat.rest, eu = (n, p, w = 0, r = 0) => { B[n].quaternion.setFromEuler(E.set(p * RAD, w * RAD, r * RAD, 'YXZ')); };
    const root = B.root; root.position.set(R.root.p.x + g('rx') * CM, R.root.p.y + g('ry') * CM, R.root.p.z + g('rz') * CM); eu('root', 0);
    // whole-body turns go round the middle of the body, not the floor
    const sp = this.spin || (this.spin = V()); sp.set(0, .19, 0); if (g('rp') || g('rw') || g('rr')) { B.root.quaternion.setFromEuler(E.set(g('rp') * RAD, g('rw') * RAD, g('rr') * RAD, 'YXZ')); root.position.add(sp).sub(sp.clone().applyQuaternion(root.quaternion)); }
    const hp = g('p'); B.hips.position.set(R.hips.p.x + g('x') * CM, R.hips.p.y + g('y') * CM, R.hips.p.z + g('z') * CM); eu('hips', hp, g('w'), g('r'));
    const sw = g('sw') / 3, st = g('st') / 3; eu('spine1', g('s1'), sw, st); eu('spine2', g('s2'), sw, st); eu('chest', g('s3'), sw, st);
    const pc = hp + g('s1') + g('s2') + g('s3'), nk = g('nk'), hd = g('hd'), hw = g('hw'), hr = g('hr'); eu('neck1', (nk - pc) * .55, hw * .25, hr * .15); eu('neck2', (nk - pc) * .45 + (hd - nk) * .3, hw * .3, hr * .25); eu('head', (hd - nk) * .7, hw * .45, hr * .6); B.neck1.position.copy(R.neck1.p); B.neck1.position.z += g('nz') * CM;
    // the shoulder blade slides and turns with its leg: that is a third of a cat's stride
    for (const s of 'LR') { const l = blade(P[I['F' + s + 'z']], P[I.y]), q = B['fScap' + s]; q.position.copy(R['fScap' + s].p); q.position.y += (g('sc' + s) + l.y) * CM; q.position.z += l.z * CM; eu('fScap' + s, l.p); }
    root.updateWorldMatrix(true, true); const inv = M.copy(root.matrixWorld).invert();
    for (const k in this.legs) this.leg(this.legs[k], P, k, inv);
    // the chest between the arms is lifted a little by an elbow that folds up beside it, so it never hangs like a bag
    const rise = s => { const L = this.legs['F' + s]; v1.copy(L.a).applyQuaternion(L.q); return [clamp((v1.y - L.a.y) / CM, 0, 5), clamp((v1.z - L.a.z) / CM, 0, 5)]; }, eL = rise('L'), eR = rise('R');
    for (const s of 'LR') { const [a, b] = s === 'L' ? [eL, eR] : [eR, eL], up = .7 * a[0] + .3 * b[0], fw = .7 * a[1] + .3 * b[1]; B['fBris' + s].position.copy(R['fBris' + s].p); B['fBris' + s].position.y += (.20 * up + .06 * fw) * CM; B['fBris' + s].position.z += -.04 * up * CM; }
    // tail
    const t0 = g('t0'), tc = g('tc'), te = g('te'), tw = g('tw'), twc = g('twc'); for (let i = 0; i < 8; i++) { const f = i / 7, l = this.lag[i]; eu('tail' + i, (i ? 0 : t0 - hp * .8) + lerp3(tc, te, f) + l.p, (i ? 0 : tw) + twc * (.4 + f) + l.w); }
    if (this.cat.kink) { B.tail6.quaternion.multiply(q1.setFromEuler(E.set(this.cat.kink * RAD, 18 * RAD, 0))); }
    // face
    for (const s of 'LR') { const m = s === 'L' ? 1 : -1; const f = g('e' + s + 'f'), w = g('e' + s + 'w'), b = g('e' + s + 'b'); B['ear' + s].quaternion.setFromEuler(E.set(-b * RAD, w * m * RAD, -f * m * RAD, 'YXZ')); B['earTip' + s].quaternion.setFromEuler(E.set(-b * .35 * RAD, w * m * .2 * RAD, -f * m * .3 * RAD, 'YXZ'));
      const ax = this.lid.ax.clone(); if (s === 'L') ax.x *= -1; const cl = this.lid.up + this.lid.lo, u = g('lu'), d = g('ld'), a = (u * cl * 1.0 + g('sq') * 10), c = (d * cl * .30 + g('sq') * 8);
      B['lidU' + s].quaternion.setFromAxisAngle(ax, a * RAD * this.lidSign(ax)); if (g('br')) B['lidU' + s].quaternion.multiply(q1.setFromAxisAngle(Z, -g('br') * 14 * m * RAD)); B['lidD' + s].quaternion.setFromAxisAngle(ax, -c * RAD * this.lidSign(ax));
      B['eye' + s].quaternion.setFromEuler(E.set(g('ey') * RAD, g('ex') * RAD, 0)); B['lip' + s].position.copy(R['lip' + s].p); B['lip' + s].position.y += g('lip') * .0022; B['lip' + s].position.z -= g('lip') * .0008; B['brow' + s].position.copy(R['brow' + s].p); B['brow' + s].position.y -= g('br') * .0022; }
    const jo = this.cat.info.jawOpen; B.jaw.rotation.set((-jo + g('jaw') * 34) * RAD, 0, 0); const u = this.cat.fur.u; u.uJaw.value = Math.min(1, g('jaw') * 4); u.uPuff.value = g('puff'); this.cat.eyeL.u.uPupil.value = this.cat.eyeR.u.uPupil.value = g('pu');
  }
  lidSign(ax) { return ax.x > 0 ? 1 : -1; }
  // The leg is one folding chain. Behind, the ankle opens with the knee, as it does in a real cat; in front, the paw
  // carries on from the forearm. So its fold follows from the distance hip to paw alone: one answer, no jumps.
  chain(L, fold, m, out) { // fold: degrees the middle joint opens from rest. returns hip->ball in rest directions
    if (L.pole > 0) { const kn = L.K0 + fold, an = clamp(kn + 11 + m, 24, 176); out.d = fold * L.sK; out.e = (an - L.A0) * L.sA; out.knee = kn; out.ank = an; } else { out.d = fold * L.sK; out.e = m; out.knee = L.K0 + fold; out.ank = m; }
    return v1.copy(L.c).multiplyScalar(-1).applyAxisAngle(X, out.e * RAD).add(L.b).applyAxisAngle(X, out.d * RAD).add(L.a); }
  leg(L, P, k, inv) {
    const B = this.b, g = n => P[I[k + n]], sd = L.s === 'L' ? 1 : -1, y = g('y'), w = g('w') * RAD * sd, abs = g('k'), o = L.o;
    ball.copy(L.ball); ball.x += g('x') * CM * sd; ball.y += y * CM; ball.z += g('z') * CM;
    hip.setFromMatrixPosition(B[L.up].matrixWorld).applyMatrix4(inv); qp.setFromRotationMatrix(M2.multiplyMatrices(inv, B[L.par].matrixWorld)); side.set(1, 0, 0).applyQuaternion(qp); n1.copy(side).multiplyScalar(-1);
    d.copy(ball).sub(hip); if (g('e')) n1.applyAxisAngle(v2.copy(d).normalize(), g('e') * RAD * sd * L.pole); let D = d.length(); if (D > L.d0) D = L.d0 + (L.d1 - L.d0) * (1 - Math.exp(-(D - L.d0) / (L.d1 - L.d0))); const m = g('m') * (1 - abs); let lo = 30 - L.K0, hi = 160 - L.K0; for (let i = 0; i < 20; i++) { const q = (lo + hi) / 2; if (this.chain(L, q, m, o).length() < D) lo = q; else hi = q; }
    const c = this.chain(L, (lo + hi) / 2, m, o); qa.copy(basisN(d, n1, qt)).multiply(q2.copy(basisN(c, NX, qt)).invert()); qb.copy(qa).multiply(q1.setFromAxisAngle(X, o.d * RAD)); qf.copy(qb).multiply(q1.setFromAxisAngle(X, o.e * RAD));
    if (abs > .001) { // paw tilt given outright (sitting on the hocks, kicking): reach for the ankle, then ease between the two
      q3.setFromEuler(E.set(g('m') * RAD, w, 0, 'YXZ')); an.copy(L.c).applyQuaternion(q3).add(ball); d.copy(an).sub(hip); const D1 = clamp(d.length(), Math.abs(L.la - L.lb) + .018, (L.la + L.lb) * .985); d.normalize(); po.crossVectors(d, side).multiplyScalar(L.pole).normalize(); const A = Math.acos(clamp((L.la * L.la + D1 * D1 - L.lb * L.lb) / (2 * L.la * D1), -1, 1)); kn.copy(d).multiplyScalar(Math.cos(A) * L.la).addScaledVector(po, Math.sin(A) * L.la); sh.copy(d).multiplyScalar(D1).sub(kn);
      qa.slerp(q2.copy(basisN(kn, n1, qt)).multiply(L.qa0), abs); qb.slerp(q2.copy(basisN(sh, n1, qt)).multiply(L.qb0), abs); qf.slerp(q3, abs); }
    (L.q || (L.q = Q())).copy(qp).invert().multiply(qa).premultiply(B[L.par].quaternion); kn.copy(L.a).applyQuaternion(qa); L.want = y; L.wz = g('z'); L.out = { knee: o.knee, ank: o.ank, m: 0, th: Math.atan2(kn.z, -kn.y) / RAD };
    const set = (n, qw, qpar) => B[n].quaternion.copy(qi.copy(qpar).invert().multiply(qw)); set(L.up, qa, qp); set(L.lo, qb, qa); set(L.ft, qf, qb);
    // toes lie flat while the paw is down and hang from it once it lifts
    const up = THREE.MathUtils.smoothstep(y + P[I.ry], 0, 3) * (1 - g('c')); q1.setFromEuler(E.set(g('t') * RAD, w, 0, 'YXZ')); q2.copy(qf).multiply(q3.setFromAxisAngle(X, ((L.pole > 0 ? 8 : 10) + g('t')) * RAD)); q1.slerp(q2, up); set(L.toe, q1, qf);
    if (L.pole < 0) { const f = THREE.MathUtils.smoothstep(L.K0 - o.knee, 4, 60), h = B[L.half[0][0]]; v1.copy(L.a).normalize().negate(); v2.copy(L.b).normalize().applyAxisAngle(X, o.d * RAD).add(v1).normalize().multiplyScalar(-.7 * f * CM); h.position.copy(this.cat.rest[L.half[0][0]].p).add(v2); }
    for (const [h, c1] of L.half) B[h].quaternion.identity().slerp(B[c1].quaternion, .5);
  }
}
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, NX = new THREE.Vector3(-1, 0, 0), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion();
const lerp3 = (a, b, f) => a + (b - a) * f;
const E = new THREE.Euler(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), ball = V(), an = V(), hip = V(), d = V(), pr = V(), po = V(), kn = V(), sh = V(), n1 = V(), qf = Q(), qp = Q(), qa = Q(), qb = Q(), qt = Q(), qi = Q(), q1 = Q(), bx = V(), by = V(), bz = V(), v1 = V(), v2 = V(), side = V(), M3 = new THREE.Matrix4();
function basisN(dir, n, q) { by.copy(dir).normalize(); bx.copy(n).addScaledVector(by, -n.dot(by)).normalize(); bz.crossVectors(bx, by); return q.setFromRotationMatrix(M3.makeBasis(bx, by, bz)); }
function basis(v) { const n = new THREE.Vector3(-1, 0, 0); return basisN(v, n, new THREE.Quaternion()).clone().invert(); }
