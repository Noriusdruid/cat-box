// Puts a pose on the bones: spine by angles, legs by where the paws are.
import * as THREE from 'three'; import { I } from './pose.js';
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), RAD = Math.PI / 180, X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), CM = .01;
export class Rig {
  constructor(cat) {
    this.cat = cat; const B = this.b = cat.bones, W = this.w = {}; const R = cat.rest; const g = n => { const p = V(); let b = B[n]; while (b && R[b.name]) { p.add(R[b.name].p); b = b.parent; } return p; }; for (const n in B) W[n] = g(n);
    this.legs = {}; for (const s of 'LR') {
      this.legs['F' + s] = { s, scap: 'fScap' + s, up: 'fUpper' + s, lo: 'fLower' + s, ft: 'fPaw' + s, toe: 'fToe' + s, pole: -1, par: 'fScap' + s };
      this.legs['H' + s] = { s, up: 'hThigh' + s, lo: 'hShin' + s, ft: 'hFoot' + s, toe: 'hToe' + s, pole: 1, par: 'hips' }; }
    for (const k in this.legs) { const L = this.legs[k]; L.a = W[L.lo].clone().sub(W[L.up]); L.b = W[L.ft].clone().sub(W[L.lo]); L.c = W[L.ft].clone().sub(W[L.toe]); L.la = L.a.length(); L.lb = L.b.length(); L.ball = W[L.toe].clone(); L.qa0 = basis(L.a, L.pole); L.qb0 = basis(L.b, L.pole); }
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
    for (const s of 'LR') { const k = 'F' + s, fz = P[I[k + 'z']]; B['fScap' + s].position.copy(R['fScap' + s].p); B['fScap' + s].position.y += (g('sc' + s) + Math.max(0, -.12 * P[I.y]) * 1.) * CM; eu('fScap' + s, THREE.MathUtils.clamp(-fz * 1.5, -26, 26)); }
    root.updateWorldMatrix(true, true); const inv = M.copy(root.matrixWorld).invert();
    for (const k in this.legs) this.leg(this.legs[k], P, k, inv);
    // tail
    const t0 = g('t0'), tc = g('tc'), te = g('te'), tw = g('tw'), twc = g('twc'); for (let i = 0; i < 8; i++) { const f = i / 7, l = this.lag[i]; eu('tail' + i, (i ? 0 : t0 - hp * .75) * (i ? 0 : 1) + lerp3(tc, te, f) + l.p, (i ? 0 : tw) + twc * (.4 + f) + l.w); }
    if (this.cat.kink) { B.tail6.quaternion.multiply(q1.setFromEuler(E.set(this.cat.kink * RAD, 18 * RAD, 0))); }
    // face
    for (const s of 'LR') { const m = s === 'L' ? 1 : -1; const f = g('e' + s + 'f'), w = g('e' + s + 'w'), b = g('e' + s + 'b'); B['ear' + s].quaternion.setFromEuler(E.set(-b * RAD, w * m * RAD, -f * m * RAD, 'YXZ')); B['earTip' + s].quaternion.setFromEuler(E.set(-b * .35 * RAD, w * m * .2 * RAD, -f * m * .3 * RAD, 'YXZ'));
      const ax = this.lid.ax.clone(); if (s === 'L') ax.x *= -1; const cl = this.lid.up + this.lid.lo, u = g('lu'), d = g('ld'), a = (u * cl * 1.0 + g('sq') * 10), c = (d * cl * .30 + g('sq') * 8);
      B['lidU' + s].quaternion.setFromAxisAngle(ax, a * RAD * this.lidSign(ax)); if (g('br')) B['lidU' + s].quaternion.multiply(q1.setFromAxisAngle(Z, -g('br') * 14 * m * RAD)); B['lidD' + s].quaternion.setFromAxisAngle(ax, -c * RAD * this.lidSign(ax));
      B['eye' + s].quaternion.setFromEuler(E.set(g('ey') * RAD, g('ex') * RAD, 0)); B['lip' + s].position.copy(R['lip' + s].p); B['lip' + s].position.y += g('lip') * .0022; B['lip' + s].position.z -= g('lip') * .0008; B['brow' + s].position.copy(R['brow' + s].p); B['brow' + s].position.y -= g('br') * .0022; }
    const jo = this.cat.info.jawOpen; B.jaw.rotation.set((-jo + g('jaw') * 34) * RAD, 0, 0); const u = this.cat.fur.u; u.uJaw.value = Math.min(1, g('jaw') * 4); u.uPuff.value = g('puff'); this.cat.eyeL.u.uPupil.value = this.cat.eyeR.u.uPupil.value = g('pu');
  }
  lidSign(ax) { return ax.x > 0 ? 1 : -1; }
  leg(L, P, k, inv) {
    const B = this.b, z = P[I[k + 'z']], y = P[I[k + 'y']], x = P[I[k + 'x']], m = P[I[k + 'm']], tt = P[I[k + 't']], w = P[I[k + 'w']];
    ball.copy(L.ball); ball.x += x * CM * (L.s === 'L' ? 1 : -1); ball.y += y * CM; ball.z += z * CM; qf.setFromEuler(E.set(m * RAD, w * RAD * (L.s === 'L' ? 1 : -1), 0, 'YXZ')); an.copy(L.c).applyQuaternion(qf).add(ball);
    const up = B[L.up]; hip.setFromMatrixPosition(up.matrixWorld).applyMatrix4(inv); d.copy(an).sub(hip); let D = d.length(); const mx = (L.la + L.lb) * .995; if (D > mx) { const o = D - mx; an.addScaledVector(d, -o / D); D = mx; } const mn = Math.abs(L.la - L.lb) * 1.02 + .012; if (D < mn) D = mn; d.normalize();
    // knee bends in the plane of the leg, towards the pole
    pr.setFromMatrixPosition(B[L.par].matrixWorld); qp.setFromRotationMatrix(M2.multiplyMatrices(inv, B[L.par].matrixWorld)); n1.set(1, 0, 0).applyQuaternion(qp); po.crossVectors(d, n1).multiplyScalar(L.pole); if (po.lengthSq() < 1e-4) po.set(0, 0, L.pole); po.normalize();
    const ca = (L.la * L.la + D * D - L.lb * L.lb) / (2 * L.la * D), a = Math.acos(THREE.MathUtils.clamp(ca, -1, 1)); kn.copy(d).multiplyScalar(Math.cos(a) * L.la).addScaledVector(po, Math.sin(a) * L.la);
    n1.crossVectors(d, po).multiplyScalar(L.pole); qa.copy(basisN(kn, n1, qt)).multiply(L.qa0); sh.copy(an).sub(hip).sub(kn); qb.copy(basisN(sh, n1, qt)).multiply(L.qb0);
    const set = (n, qw, qpar) => B[n].quaternion.copy(qi.copy(qpar).invert().multiply(qw)); set(L.up, qa, qp); set(L.lo, qb, qa); set(L.ft, qf, qb); q1.setFromEuler(E.set(tt * RAD, w * RAD * (L.s === 'L' ? 1 : -1), 0, 'YXZ')); set(L.toe, q1, qf);
  }
}
const lerp3 = (a, b, f) => a + (b - a) * f;
const E = new THREE.Euler(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), ball = V(), an = V(), hip = V(), d = V(), pr = V(), po = V(), kn = V(), sh = V(), n1 = V(), qf = Q(), qp = Q(), qa = Q(), qb = Q(), qt = Q(), qi = Q(), q1 = Q(), bx = V(), by = V(), bz = V(), M3 = new THREE.Matrix4();
function basisN(dir, n, q) { by.copy(dir).normalize(); bx.copy(n).addScaledVector(by, -n.dot(by)).normalize(); bz.crossVectors(bx, by); return q.setFromRotationMatrix(M3.makeBasis(bx, by, bz)); }
function basis(v, pole) { const n = new THREE.Vector3().crossVectors(v, new THREE.Vector3(0, 0, pole)).multiplyScalar(pole); return basisN(v, n, new THREE.Quaternion()).clone().invert(); }
