import * as THREE from 'three';
export class CatAnimator {
  constructor(cat) { this.cat = cat; }
  rest() { const { bones, rest, info } = this.cat; for (const n in bones) { bones[n].position.copy(rest[n].p); bones[n].quaternion.copy(rest[n].q); } bones.jaw.rotation.x = -info.jawOpen * Math.PI / 180; }
  sample() { return {}; } apply() { this.rest(); }
}
