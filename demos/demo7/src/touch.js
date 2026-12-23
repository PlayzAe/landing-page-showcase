import * as THREE from 'three';

// Tells how deep a point is inside a rounded shape, so fingers can close on it without going through.
// The shape is wrapped in flat planes facing every direction. A point inside all of them is inside.
export function wrap(points, count = 160) {
  const planes = [];
  for (let i = 0; i < count; i++) {
    // Evenly spread directions over a ball.
    const y = 1 - (2 * (i + 0.5)) / count, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    const n = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    planes.push([n, points.reduce((far, p) => Math.max(far, p.dot(n)), -Infinity)]);
  }
  // Positive = cm under the surface, negative = still outside.
  return (p) => planes.reduce((least, [n, d]) => Math.min(least, d - p.dot(n)), Infinity);
}

export function pointsOf(object, inside, every = 7) {
  const points = [], toLocal = new THREE.Matrix4();
  inside.updateWorldMatrix(true, true);
  object.traverse((mesh) => {
    if (!mesh.isMesh) return;
    toLocal.copy(inside.matrixWorld).invert().multiply(mesh.matrixWorld);
    const { position } = mesh.geometry.attributes;
    for (let i = 0; i < position.count; i += every) {
      points.push(new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(toLocal));
    }
  });
  return points;
}

// The largest value from 0 to 1 that passes, assuming small values pass and large ones may not.
export function largest(passes, steps = 9) {
  if (passes(1)) return 1;
  let low = 0, high = 1;
  for (let i = 0; i < steps; i++) {
    const middle = (low + high) / 2;
    if (passes(middle)) low = middle; else high = middle;
  }
  return low;
}
