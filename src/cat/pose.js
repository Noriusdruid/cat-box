// A pose is a flat list of numbers, so poses can be mixed, added and faded without any engine.
// Lengths in cm (cat space: +z forward, +y up, +x the cat's left), angles in degrees. Pitch + = nose down.
export const KEYS = ['rx', 'ry', 'rz', 'rp', 'rw', 'rr', 'y', 'z', 'x', 'p', 'w', 'r', 's1', 's2', 's3', 'sw', 'st', 'nk', 'hd', 'hw', 'hr', 'nz',
  ...['FL', 'FR', 'HL', 'HR'].flatMap(f => ['x', 'y', 'z', 'm', 't', 'w', 'k', 'c', 'e'].map(k => f + k)), 'scL', 'scR',
  't0', 'tc', 'te', 'tw', 'twc', 'eLf', 'eLw', 'eLb', 'eRf', 'eRw', 'eRb', 'lu', 'ld', 'sq', 'ey', 'ex', 'pu', 'jaw', 'lip', 'br', 'puff', 'claw'];
export const I = Object.fromEntries(KEYS.map((k, i) => [k, i])), N = KEYS.length;
const D0 = { t0: 0, tc: 8, te: 14, pu: .2 };
export const pose = (o = {}, base) => { const a = base ? Float32Array.from(base) : new Float32Array(N); if (!base) for (const k in D0) a[I[k]] = D0[k];
  for (const k in o) { const v = o[k]; if (k in I) a[I[k]] = v; else if (/^[FH]$/.test(k)) for (const s of 'LR') feet(a, k + s, v); else if (/^[FH][LR]$/.test(k)) feet(a, k, v); else if (k === 'ears') { a[I.eLf] = a[I.eRf] = v[0]; a[I.eLw] = a[I.eRw] = v[1]; a[I.eLb] = a[I.eRb] = v[2] || 0; } else if (k === 'arch') { a[I.s1] += v; a[I.s2] += v; a[I.s3] += v; a[I.p] -= v * 1.5; } else throw Error('pose key ' + k); } return a; };
const feet = (a, f, v) => { ['z', 'y', 'm', 't', 'x', 'w', 'k', 'c', 'e'].forEach((k, i) => { if (v[i] !== undefined) a[I[f + k]] = v[i]; }); };
export const mix = (a, b, t, out = new Float32Array(N)) => { for (let i = 0; i < N; i++) out[i] = a[i] + (b[i] - a[i]) * t; return out; };
export const add = (a, b, t = 1) => { for (let i = 0; i < N; i++) a[i] += b[i] * t; return a; };
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const EASE = { l: t => t, io: t => t * t * (3 - 2 * t), o: t => 1 - (1 - t) ** 3, i: t => t * t * t, oo: t => 1 - (1 - t) ** 5, back: t => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; } };
// timed key poses: [[seconds, pose, ease into it], ...]
export const seq = (t, K) => { if (t <= K[0][0]) return Float32Array.from(K[0][1]); for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const a = K[i - 1], b = K[i]; return mix(a[1], b[1], EASE[b[2] || 'io']((t - a[0]) / (b[0] - a[0]))); } return Float32Array.from(K[K.length - 1][1]); };

// Key poses played as one flowing motion: speed carries through every key. [seconds, pose, flag]
// flag 'stop' = the motion rests here, 'hit' = arrives at full speed and stops dead (a blow landing), nothing = pass through.
export const flow = keys => { const n = keys.length, T = keys.map(k => k[0]), V = keys.map(k => k[1]), S = keys.map((k, i) => k[2] || (i === 0 || i === n - 1 ? 'stop' : '')), IN = [], OUT = [];
  for (let i = 0; i < n; i++) { const a = new Float32Array(N), b = new Float32Array(N); for (let c = 0; c < N; c++) { const d0 = i ? (V[i][c] - V[i - 1][c]) / (T[i] - T[i - 1]) : 0, d1 = i < n - 1 ? (V[i + 1][c] - V[i][c]) / (T[i + 1] - T[i]) : 0; let m = 0;
      if (S[i] === '' && d0 * d1 > 0) { const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m = (w1 + w2) / (w1 / d0 + w2 / d1); } a[c] = S[i] === 'hit' ? d0 * 1.6 : m; b[c] = S[i] === 'hit' ? 0 : m; } IN.push(a); OUT.push(b); }
  return t => { if (t <= T[0]) return Float32Array.from(V[0]); if (t >= T[n - 1]) return Float32Array.from(V[n - 1]); let i = 0; while (t > T[i + 1]) i++; const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u, o = new Float32Array(N), A = 2 * u3 - 3 * u2 + 1, B = (u3 - 2 * u2 + u) * h, C = -2 * u3 + 3 * u2, D = (u3 - u2) * h; for (let c = 0; c < N; c++) o[c] = A * V[i][c] + B * OUT[i][c] + C * V[i + 1][c] + D * IN[i + 1][c]; return o; }; };
// Actions are written in the world: body and paws where they really are. This hands the travel to the game as rz and ry.
export const travel = (a, z, y = 0) => { a[I.rz] += z; a[I.z] -= z; a[I.ry] += y; a[I.y] -= y; for (const f of ['FL', 'FR', 'HL', 'HR']) { a[I[f + 'z']] -= z; a[I[f + 'y']] -= y; } return a; };

// The shoulder blade for a front paw z cm ahead of its resting place: slides (z, y) and tips (p). Forward it mostly tips, backward it mostly slides.
export const blade = (z, body = 0) => { const f = Math.max(0, z), b = Math.max(0, -z); return { z: 1.5 * Math.tanh(f / 9) + 2.2 * smooth(13, 30, f) - 2.4 * Math.tanh(b / 11), y: Math.max(0, -.12 * body) - (z > 0 ? 1.0 : .35) * (1 - Math.exp(-z * z * .011)), p: -11 * Math.tanh(f / 9) + 11 * Math.tanh(b / 12) }; };
// The front leg by its joint angles, as they are measured on real cats: up = upper arm from straight down (minus: elbow behind the shoulder),
// el = elbow (180 = straight), wr = how far the paw curls back. Gives the paw's place as the poses want it. Same joints as build_cat.py.
const CM = .25 / 317 * 100, dot = (x, y) => [(512 - x) * CM, (447 - y) * CM], SC = dot(368, 146), SH = dot(298, 212), EL = dot(366, 292), WR = dot(342, 399), BA = dot(322, 437), seg = (a, b) => [Math.hypot(b[0] - a[0], b[1] - a[1]), Math.atan2(b[0] - a[0], a[1] - b[1])], S1 = seg(SH, EL), S2 = seg(EL, WR), S3 = seg(WR, BA), D = Math.PI / 180;
// 'o' is the pose's trunk (y, z, p, s1, s2, s3), so the angles hold in the world whatever the body does. o may also be just the body height.
const HI = dot(622, 168), TR = [dot(560, 166), dot(490, 172), dot(415, 178), SC], turn = (v, a) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [v[0] * c + v[1] * s, v[1] * c - v[0] * s]; };
export const arm = (up, el, wr, o = 0) => { if (typeof o === 'number') o = { y: o }; const g = k => o[k] || 0, f = Math.PI - el * D + up * D, w = f + S3[1] - S2[1] - wr * D; let q = [HI[0] + g('z'), HI[1] + g('y')], pr = HI, a = g('p');
  [0, g('s1'), g('s2'), g('s3')].forEach((_, i) => { const v = turn([TR[i][0] - pr[0], TR[i][1] - pr[1]], a); if (i < 3) { q = [q[0] + v[0], q[1] + v[1]]; pr = TR[i]; a += g('s' + (i + 1)); } });
  let z = g('z'), y = 0; for (let i = 0; i < 14; i++) { const l = blade(z - g('z'), g('y')), c = turn([SC[0] - TR[2][0] + l.z, SC[1] - TR[2][1] + l.y], a), s = turn([SH[0] - SC[0], SH[1] - SC[1]], a + l.p);
    z = q[0] + c[0] + s[0] + S1[0] * Math.sin(up * D) + S2[0] * Math.sin(f) + S3[0] * Math.sin(w) - BA[0]; y = q[1] + c[1] + s[1] - S1[0] * Math.cos(up * D) - S2[0] * Math.cos(f) - S3[0] * Math.cos(w) - BA[1]; } return [z, y, wr]; };
// smooth curve through [u, value...] points, with given end speeds for the first value
export const curve = (P, v0, v1) => { const n = P.length, m = P.map((p, i) => p.slice(1).map((v, c) => { if (!i || i === n - 1) return c ? 0 : (i ? v1 : v0); const d0 = (v - P[i - 1][c + 1]) / (p[0] - P[i - 1][0]), d1 = (P[i + 1][c + 1] - v) / (P[i + 1][0] - p[0]); if (d0 * d1 <= 0) return 0; const h0 = p[0] - P[i - 1][0], h1 = P[i + 1][0] - p[0], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; return (w1 + w2) / (w1 / d0 + w2 / d1); }));
  return u => { let i = 0; while (i < n - 2 && u > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (u - P[i][0]) / h, t2 = t * t, t3 = t2 * t; return m[i].map((_, c) => (2 * t3 - 3 * t2 + 1) * P[i][c + 1] + (t3 - 2 * t2 + t) * h * m[i][c] + (3 * t2 - 2 * t3) * P[i + 1][c + 1] + (t3 - t2) * h * m[i + 1][c]); }; };
