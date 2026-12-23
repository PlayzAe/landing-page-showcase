import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Scene 7: one bud, taken apart in the air. The outside is the bud from the case, cut in two. The insides come from the
// 3D Builds design "Inside an earbud, taken apart". They are an illustration: oraimo does not publish what is in there.
//
// Everything here is measured in the bud's own axes, as in 3D Builds: the stem runs up Z and the ear tip points to -X.
const deg = THREE.MathUtils.degToRad;
const HEAD = new THREE.Vector3(-0.321, 0, 2.21);                                  // the middle of the head, cm
const WAY = new THREE.Vector3(Math.cos(deg(26.7)), 0, Math.sin(deg(26.7)));       // from the ear tip to the touch disc
const STEM = new THREE.Vector3(WAY.z, 0, -WAY.x);                                 // square to that, the way the stem goes
const CUT = { along: 0.02, stem: 0.82 };                                          // where the outside is cut, from the middle of the head
export const BIG = 2.25;                                                          // how much it grows as it comes apart

// How the bud lies in the case, from the 3D Builds model: the bottom of its stem, and its three axes there.
const lean = deg(25), toe = deg(8);
const up = [0, Math.sin(lean), Math.cos(lean)], side = [Math.cos(toe), -Math.sin(toe) * Math.cos(lean), Math.sin(toe) * Math.sin(lean)];
const third = [up[1] * side[2] - up[2] * side[1], up[2] * side[0] - up[0] * side[2], up[0] * side[1] - up[1] * side[0]];

export async function buildInside(product) {
  const { scene: insides } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${import.meta.env.BASE_URL}models/inside.glb`);
  const metal = (color, roughness) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 1 });
  const plain = (color, roughness) => new THREE.MeshStandardMaterial({ color, roughness });
  const looks = { driver: metal('#4a4e52', 0.34), cone: metal('#c9853f', 0.3), battery: metal('#c2c6c9', 0.26), board: plain('#0f3a2a', 0.38), stemboard: plain('#0f3a2a', 0.38), chips: plain('#17191b', 0.42), gold: metal('#e2aa42', 0.24), antenna: metal('#e2aa42', 0.24), microphone: metal('#cfd2d4', 0.3), contacts: metal('#e2aa42', 0.24) };
  insides.traverse((m) => { if (m.isMesh) { m.material = looks[m.name] ?? looks[m.parent.name]; m.castShadow = m.receiveShadow = true; } });

  // From the bud's own axes to the case's, so the bud's meshes can be brought back out of it.
  const cad = new THREE.Matrix4().set(side[0], third[0], up[0], -0.77, side[1], third[1], up[1], -0.755, side[2], third[2], up[2], 1.55, 0, 0, 0, 1);
  const toCase = new THREE.Matrix4().makeTranslation(0, -2.4, 0).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)).multiply(cad);
  product.root.updateMatrixWorld(true);
  const back = toCase.invert().multiply(product.root.matrixWorld.clone().invert()), outside = {};
  product.left.traverse((m) => { if (m.isMesh) outside[m.name.replace('bud_left_', '')] = m; });

  const rig = new THREE.Group();       // turned so it comes apart straight up, and grown
  const axes = new THREE.Group();      // the bud's own axes, with the middle of the head at the origin
  axes.position.copy(HEAD).negate();
  rig.add(axes);
  const across = new THREE.Vector3(-0.8, 0, 0.6), y = new THREE.Vector3(0, 1, 0);
  rig.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(across, y, across.clone().cross(y))
    .multiply(new THREE.Matrix4().makeBasis(STEM, WAY, STEM.clone().cross(WAY)).invert()));
  rig.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, -0.25).normalize(), deg(27))); // leaning forward, so the round parts show their faces

  const pieces = {};
  // `away` is how far a piece goes, in cm at life size: along the line through the head, and out along the stem.
  const piece = (name, away, ...meshes) => {
    const group = new THREE.Group();
    group.add(...meshes);
    axes.add(group);
    rig.updateMatrixWorld(true);
    const box = new THREE.Box3();
    group.traverse((m) => { if (m.isMesh) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(axes.matrixWorld.clone().invert().multiply(m.matrixWorld))); } });
    const middle = box.getCenter(new THREE.Vector3());
    pieces[name] = { group, middle, inner: false, away: WAY.clone().multiplyScalar(away[0]).addScaledVector(STEM, away[1] ?? 0).addScaledVector(new THREE.Vector3(0, 1, 0), away[2] ?? 0) };
    return pieces[name];
  };
  const copy = (name, planes) => {
    const from = outside[name], mesh = new THREE.Mesh(from.geometry, from.material);
    mesh.matrixAutoUpdate = false;
    mesh.matrix.multiplyMatrices(back, from.matrixWorld);
    mesh.castShadow = from.castShadow;
    mesh.receiveShadow = from.receiveShadow;
    if (planes) {
      mesh.material = Object.assign(from.material.clone(), planes, { side: THREE.DoubleSide, clipShadows: true });
      product.adopt(mesh.material, from.material);
    }
    return mesh;
  };
  // The head is cut straight across, but the clear skin of the stem stays with the back half.
  const along = WAY.dot(HEAD) + CUT.along, out = STEM.dot(HEAD) + CUT.stem;
  const plane = (n, at, keep) => new THREE.Plane(n.clone().multiplyScalar(keep), -keep * at);
  const cuts = [
    { local: [plane(WAY, along, -1), plane(STEM, out, -1)], clippingPlanes: [new THREE.Plane(), new THREE.Plane()], clipIntersection: false },
    { local: [plane(WAY, along, 1), plane(STEM, out, 1)], clippingPlanes: [new THREE.Plane(), new THREE.Plane()], clipIntersection: true },
  ];
  const [front, rear] = cuts.map(({ clippingPlanes, clipIntersection }) => ({ clippingPlanes, clipIntersection }));
  piece('tip', [-1.95], copy('tip'));
  piece('front', [-1.15], copy('core', front), copy('shell', front));
  piece('rear', [1.5], copy('core', rear), copy('shell', rear), copy('stem'), copy('vent'), copy('light'));
  piece('disc', [2.05], copy('disc'));

  // The insides. Each sits at `at` cm along the line through the head, facing the disc or the ear tip.
  const inner = (name, away, { at = 0, face = 1, spot, turn }, ...parts) => {
    const holder = new THREE.Group();
    holder.add(...parts.map((n) => insides.getObjectByName(n).clone()));
    if (turn) holder.rotation.set(...turn);
    else holder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), WAY.clone().multiplyScalar(face));
    holder.position.copy(spot ?? HEAD.clone().addScaledVector(WAY, at));
    piece(name, away, holder).inner = true;
  };
  inner('cone', [-0.6], { at: -0.32, face: -1 }, 'cone');
  inner('driver', [-0.24], { at: -0.32, face: -1 }, 'driver');
  inner('battery', [0.14], { at: 0.165 }, 'battery');
  inner('board', [0.52], { at: 0.46 }, 'board', 'chips', 'gold');
  inner('antenna', [0.55, 1.35], { spot: new THREE.Vector3(), turn: [0, 0, Math.PI] }, 'stemboard', 'antenna');
  inner('contacts', [-0.35, 0.9], { spot: new THREE.Vector3(0, 0.1, 0.5), turn: [Math.PI / 2, 0, 0] }, 'contacts');
  inner('voice', [-0.75, 0.75], { spot: new THREE.Vector3(0, 0, 0.17), turn: [Math.PI, 0, 0] }, 'microphone');
  inner('street', [0.75, -1.15], { spot: new THREE.Vector3(-0.24, 0, 2.86), turn: [0, 0, 0] }, 'microphone');
  inner('ear', [-0.75, -1.1], { spot: new THREE.Vector3(-1.2, 0, 1.76), turn: [0, -Math.PI / 2, 0] }, 'microphone');

  const world = new THREE.Matrix4();
  // burst 0 = one whole bud, 1 = every part in its place in the air.
  function pose(burst, alive, still) {
    rig.scale.setScalar(THREE.MathUtils.lerp(1, BIG, burst));
    Object.values(pieces).forEach(({ group, away, inner: hidden }, i) => {
      group.visible = !hidden || burst > 0.015;
      group.position.copy(away).multiplyScalar(burst);
      if (!still) group.position.addScaledVector(WAY, Math.sin(alive * 0.9 + i * 1.7) * 0.018 * burst); // hanging, not frozen
    });
    rig.updateMatrixWorld(true);
    [pieces.front, pieces.rear].forEach(({ group }, i) => {
      world.copy(group.matrixWorld);
      cuts[i].local.forEach((p, k) => cuts[i].clippingPlanes[k].copy(p).applyMatrix4(world));
    });
  }
  return { rig, pieces, pose };
}
