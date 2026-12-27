// A pose is a flat list of numbers, so poses can be mixed, added and faded without any engine.
// Lengths in cm (cat space: +z forward, +y up, +x the cat's left), angles in degrees. Pitch + = nose down.
export const KEYS = ['rx', 'ry', 'rz', 'rp', 'rw', 'rr', 'y', 'z', 'x', 'p', 'w', 'r', 's1', 's2', 's3', 'sw', 'st', 'nk', 'hd', 'hw', 'hr', 'nz',
  ...['FL', 'FR', 'HL', 'HR'].flatMap(f => ['x', 'y', 'z', 'm', 't', 'w'].map(k => f + k)), 'scL', 'scR',
  't0', 'tc', 'te', 'tw', 'twc', 'eLf', 'eLw', 'eLb', 'eRf', 'eRw', 'eRb', 'lu', 'ld', 'sq', 'ey', 'ex', 'pu', 'jaw', 'lip', 'br', 'puff', 'claw'];
export const I = Object.fromEntries(KEYS.map((k, i) => [k, i])), N = KEYS.length;
const D0 = { t0: 0, tc: 8, te: 14, pu: .2 };
export const pose = (o = {}, base) => { const a = base ? Float32Array.from(base) : new Float32Array(N); if (!base) for (const k in D0) a[I[k]] = D0[k];
  for (const k in o) { const v = o[k]; if (k in I) a[I[k]] = v; else if (/^[FH]$/.test(k)) for (const s of 'LR') feet(a, k + s, v); else if (/^[FH][LR]$/.test(k)) feet(a, k, v); else if (k === 'ears') { a[I.eLf] = a[I.eRf] = v[0]; a[I.eLw] = a[I.eRw] = v[1]; a[I.eLb] = a[I.eRb] = v[2] || 0; } else if (k === 'arch') { a[I.s1] += v; a[I.s2] += v; a[I.s3] += v; a[I.p] -= v * 1.5; } else throw Error('pose key ' + k); } return a; };
const feet = (a, f, v) => { ['z', 'y', 'm', 't', 'x', 'w'].forEach((k, i) => { if (v[i] !== undefined) a[I[f + k]] = v[i]; }); };
export const mix = (a, b, t, out = new Float32Array(N)) => { for (let i = 0; i < N; i++) out[i] = a[i] + (b[i] - a[i]) * t; return out; };
export const add = (a, b, t = 1) => { for (let i = 0; i < N; i++) a[i] += b[i] * t; return a; };
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const EASE = { l: t => t, io: t => t * t * (3 - 2 * t), o: t => 1 - (1 - t) ** 3, i: t => t * t * t, oo: t => 1 - (1 - t) ** 5, back: t => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; } };
// timed key poses: [[seconds, pose, ease into it], ...]
export const seq = (t, K) => { if (t <= K[0][0]) return Float32Array.from(K[0][1]); for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const a = K[i - 1], b = K[i]; return mix(a[1], b[1], EASE[b[2] || 'io']((t - a[0]) / (b[0] - a[0]))); } return Float32Array.from(K[K.length - 1][1]); };
