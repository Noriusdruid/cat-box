// Steering the cat: the game owns speed, direction and height, the animation follows.
import * as THREE from 'three'; import { MOVES } from '../cat/anim.js'; import { I } from '../cat/pose.js';
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = (r, dt) => 1 - Math.exp(-r * dt), DEG = Math.PI / 180;
export const PACE = { stalk: .36, walk: .72, trot: 1.75, sprint: 5.0 }, JUMP = 6.05, STEP = .22, RADIUS = .085;
const PAWS = ['FL', 'FR', 'HL', 'HR'];
export class Player {
  constructor(cat, an, yard) { this.cat = cat; this.an = an; this.yard = yard; this.p = new THREE.Vector3(); this.v = new THREE.Vector3(); this.key = {}; this.pad = { x: 0, y: 0 }; this.reset(); }
  reset() { this.p.set(.05, 0, -2.6); this.v.set(0, 0, 0); this.head = 0; this.sp = 0; this.grounded = true; this.coyote = 0; this.buffer = 0; this.seen = 0; this.dip = 0; this.dv = 0; this.off = { FL: 0, FR: 0, HL: 0, HR: 0 }; this.lean = 0; this.turn = 0; this.idle = 0; this.gait = ''; this.landT = 0; this.airS = 0; this.lz = 0; this.walkOn = false; this.fx = []; this.held = false; this.stick = 0; this.rail = null; }
  // want: direction on the ground (x, z) of length 0..1, plus buttons
  step(dt, want, b) {
    const n = Math.max(1, Math.ceil(dt / .009)), h = dt / n; if (b.jump) this.buffer = .13; this.held = b.hold; for (let i = 0; i < n; i++) this.sub(h, want, b);
    this.seen += (this.p.y - this.seen) * (this.grounded ? ease(26, dt) : 1); if (!this.grounded) this.seen = Math.max(this.seen, this.p.y - .0); }
  sub(h, want, b) {
    const mag = Math.min(1, Math.hypot(want.x, want.z)), Y = this.yard, landing = this.landT > 0; this.landT = Math.max(0, this.landT - h); this.buffer = Math.max(0, this.buffer - h); this.coyote = this.grounded ? .1 : Math.max(0, this.coyote - h);
    const top = b.stalk ? PACE.stalk : b.sprint ? PACE.sprint : b.walk || mag < .55 ? PACE.walk : PACE.trot, dir = mag > .08 ? Math.atan2(want.x, want.z) : this.head;
    if (this.grounded) {
      const d = wrap(dir - this.head), rate = (13 - 7.2 * clamp(this.sp / 5, 0, 1)) * (b.stalk ? .55 : 1), tn = clamp(d, -rate * h, rate * h); this.head = wrap(this.head + tn); this.turn += (tn / h - this.turn) * ease(12, h);
      let ts = mag > .08 ? top * (b.sprint || b.stalk || b.walk || mag >= .55 ? 1 : .5 + mag) : 0; if (Math.abs(d) > .7) ts *= clamp(1.25 - Math.abs(d) * .55, .06, 1); if (landing && mag < .08) ts = 0; if (this.stick > 0) { this.stick -= h; if (this.rail && Math.abs(wrap(2 * (this.head - (this.rail.rail === 'x' ? Math.PI / 2 : 0))) / 2) > .6) ts = 0; }
      const acc = ts > this.sp ? (this.sp > 1.5 ? 11 : 8) : (mag < .08 ? 13 : 9); this.sp += clamp(ts - this.sp, -acc * h, acc * h); this.v.x = Math.sin(this.head) * this.sp; this.v.z = Math.cos(this.head) * this.sp;
    } else { // some steering in the air
      const cap = Math.max(1.5, this.airCap), ax = mag > .08 ? Math.sin(dir) * cap * mag : this.v.x * .985, az = mag > .08 ? Math.cos(dir) * cap * mag : this.v.z * .985, k = ease(mag > .08 ? 3.4 : .5, h); this.v.x += (ax - this.v.x) * k; this.v.z += (az - this.v.z) * k; this.sp = Math.hypot(this.v.x, this.v.z); if (this.sp > .3) { const d = wrap(Math.atan2(this.v.x, this.v.z) - this.head); this.head = wrap(this.head + clamp(d, -5 * h, 5 * h)); } this.turn += (0 - this.turn) * ease(8, h); }
    if (this.buffer > 0 && this.coyote > 0) { this.buffer = this.coyote = 0; this.grounded = false; this.v.y = JUMP; this.airCap = Math.max(1.6, this.sp * 1.02); if (mag > .08 && this.sp < 1.4) { this.v.x = Math.sin(this.head) * 1.4; this.v.z = Math.cos(this.head) * 1.4; } this.airS = 0; this.jumped = true; this.landT = 0; this.puff(5, .5); }
    if (!this.grounded) { this.v.y -= (this.v.y > 0 ? (this.held || this.v.y < 2 ? 14.5 : 34) : 19) * h; this.v.y = Math.max(this.v.y, -9.5); }
    // sideways, one axis at a time, walls stop the cat, low edges it hops onto
    for (const a of ['x', 'z']) { const was = this.p[a]; this.p[a] += this.v[a] * h; const s = this.blocked(); if (!s) continue; const dh = Y.topOf(s, this.p.x) - this.p.y; if (!this.grounded && dh > 0 && dh < .3 && this.v.y < 3.2 && this.v.y > -5) { const need = Math.sqrt(2 * 14.5 * (dh + .05)); if (this.v.y < need) this.v.y = need; } this.p[a] = was; const lo = a === 'x' ? s.x0 : s.z0, hi = a === 'x' ? s.x1 : s.z1; if (was > lo - RADIUS && was < hi + RADIUS) { const l = was - lo, r = hi - was; if (Math.min(l, r) < .2 && !s.rail) this.p[a] += l < r ? -h * .8 : h * .8; } if (this.grounded) this.sp *= 1 - 5 * h * Math.abs(this.v[a]) / (this.sp + .01); }
    for (const q of [.2, -.17]) this.nose(q);      // the whole cat is longer than its middle: head and rump keep out of walls too
    // up and down
    const g = this.under(); if (this.grounded) { if (g < this.p.y - STEP) { this.grounded = false; this.v.y = 0; this.airCap = Math.max(1.5, this.sp); this.airS = .46; this.jumped = false; } else { this.p.y = g; const r = this.rail; if (r) { const a = r.rail === 'x' ? 'z' : 'x', mid = r.rail === 'x' ? (r.z0 + r.z1) / 2 : (r.x0 + r.x1) / 2, along = r.rail === 'x' ? Math.PI / 2 : 0, d = wrap(2 * (this.head - along)) / 2; if (mag < .08 || Math.abs(wrap(2 * (dir - along)) / 2) < .75) { this.p[a] += (mid - this.p[a]) * ease(12, h); if (Math.abs(d) < .8) this.head = wrap(this.head - d * ease(10, h)); } } } }
    else { if (this.v.y < 1) for (const r of Y.solids) if (r.rail) { const [a, al] = r.rail === 'x' ? ['z', 'x'] : ['x', 'z'], t = r.y1, lo = r[al + '0'], hi = r[al + '1'], mid = (r[a + '0'] + r[a + '1']) / 2, off = mid - this.p[a]; if (this.p[al] > lo && this.p[al] < hi && Math.abs(off) < .3 && this.p.y > t - .02 && this.p.y < t + .6) { this.p[a] += off * ease(9, h); this.v[a] *= 1 - ease(7, h); } }      // cats land on fences
      this.p.y += this.v.y * h; if (this.v.y <= 0 && this.p.y <= g) { this.p.y = g; this.grounded = true; const hit = -this.v.y; this.v.y = 0; this.dv += clamp(hit * 26, 0, 150); this.puff(Math.round(hit * 1.6), .35 + hit * .06); this.landed = hit; this.under(); if (this.rail && Math.abs(wrap(2 * (this.head - (this.rail.rail === 'x' ? Math.PI / 2 : 0))) / 2) > .6) { this.sp = 0; this.stick = .28; } if (mag < .08 && hit > 2.4) { this.landT = .5; this.sp = Math.min(this.sp, 1.2); } }
      const c = this.ceiling(); if (this.v.y > 0 && c) this.v.y = 0; }
    if (this.p.y < -2 || Math.abs(this.p.x) > 9 || Math.abs(this.p.z) > 12) this.reset();
    this.dv += (-this.dip * 240 - this.dv * 22) * h; this.dip = clamp(this.dip + this.dv * h, -3, 7.5); }
  nose(q) { const s = Math.sin(this.head), c = Math.cos(this.head), x = this.p.x + s * q, z = this.p.z + c * q, y = this.p.y, r = .045; for (const o of this.yard.solids) { if (x <= o.x0 - r || x >= o.x1 + r || z <= o.z0 - r || z >= o.z1 + r || o.y0 > y + .26) continue; const t = this.yard.topOf(o, clamp(x, o.x0, o.x1)); if (t < y + (this.grounded ? STEP + .02 : .16)) continue; const a = [[x - (o.x0 - r), 'x', -1], [o.x1 + r - x, 'x', 1], [z - (o.z0 - r), 'z', -1], [o.z1 + r - z, 'z', 1]].sort((m, n) => m[0] - n[0])[0]; if (a[0] > .16) continue; const was = this.p[a[1]]; this.p[a[1]] += a[2] * a[0]; if (this.blocked()) this.p[a[1]] = was; } }
  blocked() { const { x, y, z } = this.p, r = RADIUS; for (const s of this.yard.solids) if (x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r && s.y0 < y + .24) { const cx = clamp(x, s.x0, s.x1), t = this.yard.topOf(s, cx); if (t > y + (this.grounded ? STEP : .03)) return s; } return null; }
  ceiling() { const { x, y, z } = this.p; return this.yard.solids.some(s => x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && s.y0 > y + .1 && s.y0 < y + .3); }
  under() { const { x, y, z } = this.p, lim = y + (this.grounded ? STEP : .1), s = Math.sin(this.head), c = Math.cos(this.head); let g = this.yard.ground(x, z, lim, .02); this.rail = this.yard.on?.rail ? this.yard.on : null; if (g < y - .1) for (const q of [.1, -.1]) { const k = this.yard.ground(x + s * q, z + c * q, lim, .01); if (k > g && k > y - .1) { g = k; this.rail = this.yard.on?.rail ? this.yard.on : null; } } return g; }
  puff(n, s) { for (let i = 0; i < n; i++) this.fx.push([this.p.x + (Math.random() - .5) * .16, this.p.y + .02, this.p.z + (Math.random() - .5) * .16, (Math.random() - .5) * .7, .25 + Math.random() * .35, (Math.random() - .5) * .7, s]); }
  // picks the move, sets its speed, and bends the pose to the ground
  animate(dt) {
    const an = this.an, sp = this.sp; let want, rate = 1;
    if (!this.grounded) { want = 'air'; const up = this.v.y > 0; let s; if (up) s = .5 * (1 - Math.pow(clamp(this.v.y / JUMP, 0, 1), 1.25)); else { const gy = this.p.y - this.yard.ground(this.p.x + this.v.x * .12, this.p.z + this.v.z * .12, this.p.y + .02), v = -this.v.y, tt = (-v + Math.sqrt(v * v + 2 * 19 * Math.max(0, gy))) / 19; s = .5 + .5 * (1 - clamp(tt / .34, 0, 1)); } this.airS += clamp(s - this.airS, -dt * 3, dt * (up ? 9 : 4.5)); MOVES.air.s = clamp(this.airS, 0, 1); }
    else if (this.landT > 0 && sp < .9) want = 'land';
    else if (sp < .05) { this.idle += dt; want = this.idle > 7 ? 'sit' : 'stand'; } else { const st = this.stalking; want = st && sp < .62 ? 'stalk' : sp < (this.gait === 'trot' ? .85 : 1.0) ? 'walk' : sp < (this.gait === 'sprint' ? 2.3 : 2.6) ? 'trot' : 'sprint'; rate = clamp(sp / MOVES[want].v, .5, 2.3); if (want === 'sprint') rate = clamp(rate, .66, 1.1); }
    if (want !== 'stand' && want !== 'sit') this.idle = 0;
    if (want !== this.gait) { const a = MOVES[this.gait], b = MOVES[want], gaits = a?.v && b.v, ph = gaits ? (an.t % a.loop) / a.loop : 0; an.play(want, want === 'air' ? .05 : want === 'land' ? .05 : gaits ? .13 : this.gait === 'air' ? .1 : want === 'sit' ? .2 : .14, gaits ? ph * b.loop : b.v ? .12 * b.loop : 0); this.gait = want; this.lz = 0; }
    const s = Math.sin(this.head), c = Math.cos(this.head), Y = this.yard, legs = an.rig.legs;
    an.post = p => { // the game moves the cat, so the move's own travel becomes speed
      const z = p[I.rz] * .01; if (want === 'land') { const d = clamp(z - this.lz, 0, .03); this.p.x += s * d; this.p.z += c * d; if (this.blocked()) { this.p.x -= s * d; this.p.z -= c * d; } this.lz = z; } p[I.rz] = 0;
      if (this.grounded) { // paws find the ground they stand on: steps, roofs, edges
        const base = this.seen; for (const k of PAWS) { const L = legs[k].ball, sd = k[1] === 'L' ? 1 : -1, lx = L.x + p[I[k + 'x']] * .01 * sd, lz = L.z + p[I[k + 'z']] * .01, X = this.p.x + s * lz + c * lx, Z = this.p.z + c * lz - s * lx; let g = Y.ground(X, Z, this.p.y + .3, .015) - base; if (g < -.24) g = 0; this.off[k] += (clamp(g, -.2, .24) - this.off[k]) * ease(24, dt); } }
      else for (const k of PAWS) this.off[k] *= 1 - ease(12, dt);
      const o = this.off, hh = (o.HL + o.HR) / 2, hf = (o.FL + o.FR) / 2, tilt = Math.atan2(hf - hh, .33) / DEG; p[I.y] += Math.min(hh, hh * .6 + hf * .4) * 100; p[I.p] -= tilt * .92; for (const k of PAWS) p[I[k + 'y']] += o[k] * 100;
      if (this.grounded) p[I.y] -= this.dip * (this.gait === 'land' ? .15 : 1); 
      // lean into turns, look where it is going
      const T = clamp(this.turn, -7, 7), f = clamp(sp / 5, 0, 1); this.lean += (T - this.lean) * ease(9, dt); const q = this.lean; p[I.r] -= q * (1.2 + 2.6 * f); p[I.sw] += q * (3.2 - 1.2 * f); p[I.w] -= q * 1.3; p[I.hw] += clamp(q * 5, -32, 32); p[I.twc] -= q * 2.4; return p; };
    an.update(dt, rate); const G = this.cat.group; G.position.set(this.p.x, this.seen, this.p.z); G.rotation.set(0, this.head, 0); }
}
