// Plays moves on a cat: starts the new move at once and lets the rest of the old one fade out. Tail, tag and ears lag behind.
import * as THREE from 'three'; import { MOVES } from './moves.js'; import { Rig } from './rig.js'; import { I, N, pose } from './pose.js';
export { MOVES }; const NOFADE = new Set(['rx', 'rz', 'rw'].map(k => I[k]));
export class CatAnimator {
  constructor(cat) { this.cat = cat; this.rig = new Rig(cat); this.off = new Float32Array(N); this.vel = new Float32Array(N); this.last = null; this.prev = null; this.move = 'stand'; this.t = 0; this.fade = .12; this.tag = { x: 0, z: 0, vx: 0, vz: 0 }; this.lag = this.rig.lag.map(() => ({ w: 0, p: 0, vw: 0, vp: 0 })); this.pw = null; }
  sample(name, t) { const m = MOVES[name]; return m.fn(m.loop ? ((t % m.loop) + m.loop) % m.loop : Math.min(t, m.dur)); }
  rest() { this.rig.apply(pose({ t0: 0, tc: 0, te: 0 })); }
  apply(p) { this.rig.apply(p); }
  play(name, fade = .1, t0 = 0) { if (!MOVES[name]) return; const b = MOVES[name].fn(t0); if (this.last) for (let i = 0; i < N; i++) { this.off[i] = NOFADE.has(i) ? 0 : this.last[i] - b[i]; } this.fade = fade; this.ft = 0; this.move = name; this.t = t0; this.done = false; }
  update(dt, speed = 1) {
    const m = MOVES[this.move]; this.t += dt * speed; if (!m.loop && this.t >= m.dur) this.done = true; const p = m.fn(m.free ? this.t : m.loop ? this.t % m.loop : Math.min(this.t, m.dur)); this.ft = (this.ft || 0) + dt; const k = Math.max(0, 1 - this.ft / (this.fade * 2.2)), e = k * k * k * (k * (6 * k - 15) + 10); for (let i = 0; i < N; i++) p[i] += this.off[i] * e; for (const f of PAWS) p[f] = Math.max(p[f], -p[I.ry]); this.last = p; const q = this.post ? this.post(Float32Array.from(p), dt) : p; this.follow(q, dt); this.rig.apply(q); return q; }
  follow(p, dt) { // the tail trails the body's turns and drops, each joint a little later; it never whips
    const b = this.cat.bones, w = p[I.w] + p[I.rw], hy = p[I.y] + p[I.ry]; if (this.pw === null) { this.pw = w; this.ph = hy; } const dw = clamp((w - this.pw), -8, 8), dh = clamp(hy - this.ph, -1.5, 1.5); this.pw = w; this.ph = hy;
    const n = Math.max(1, Math.round(dt / .008)), h = Math.min(dt, .05) / n; for (let s = 0; s < n; s++) this.lag.forEach((l, i) => { const st = 190 - i * 12, dm = 2 * Math.sqrt(st) * .8; l.vw += (-l.w * st - l.vw * dm) * h; l.vp += (-l.p * st - l.vp * dm) * h; l.w += l.vw * h; l.p += l.vp * h; }); this.lag.forEach((l, i) => { l.w = clamp(l.w - dw * .10, -9, 9); l.p = clamp(l.p - dh * (.28 + i * .06), -7, 7); this.rig.lag[i].w = l.w; this.rig.lag[i].p = l.p; });
    const T = this.tag; const q = b.tag.parent.getWorldQuaternion(new THREE.Quaternion()), e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); T.vx += (-T.x * 160 - T.vx * 7) * Math.min(dt, .03) + dh * 14 * .35; T.x = clamp(T.x + T.vx * Math.min(dt, .03), -40, 40); T.vz += (-T.z * 160 - T.vz * 7) * Math.min(dt, .03) + dw * 5; T.z = clamp(T.z + T.vz * Math.min(dt, .03), -40, 40); b.tag.quaternion.setFromEuler(new THREE.Euler(clamp(-e.x, -1.2, .5) - Math.max(0, T.x) * .017, 0, -e.z + T.z * .017)); }
}
const PAWS = ['FL', 'FR', 'HL', 'HR'].map(k => I[k + 'y']);      // no paw under the floor, also while one move fades into the next
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
