import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const metal = (color, roughness) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 1 });
// Clear plastic that does not bend what is behind it. Glass that bends light needs the whole scene drawn twice, which most laptops
// cannot do at full sharpness, and it blurred the buds inside. Only the water bends light.
const clear = () => new THREE.MeshPhysicalMaterial({ color: '#eef2f2', roughness: 0.04, transparent: true, opacity: 0.17, depthWrite: false, clearcoat: 1 });

// Finishes, matched to part names from the 3D Builds model. First match wins.
const finishes = () => [
  [/light|led|ring/i, new THREE.MeshStandardMaterial({ color: '#86e000', emissive: '#86e000', emissiveIntensity: 1.6 })],
  [/shell|lid|sleeve/i, clear()],
  [/tip/i, new THREE.MeshStandardMaterial({ color: '#7b8080', roughness: 0.62 })],
  [/core|rib/i, metal('#c3c9cc', 0.13)],
  [/disc/i, metal('#d5dadb', 0.22)],
  [/stem/i, metal('#8d9396', 0.18)],
  [/tray|plate|cradle/i, metal('#a4a9ab', 0.36)],
  [/capsule/i, metal('#9aa1a6', 0.22)],
  [/hinge|slot|vent|port|cap/i, metal('#26292b', 0.25)],
  [/./, metal('#8d9396', 0.3)],
];

export async function loadProduct() {
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${import.meta.env.BASE_URL}models/spacebuds.glb`);
  // Only metal takes a colour, the clear shell stays clear. The buds have their own set, so they can be painted and lit apart from the case.
  const sets = { case: finishes(), buds: finishes() }, used = { case: new Set(), buds: new Set() };
  const buds = new Set();
  for (const side of ['left', 'right']) scene.getObjectByName(side).traverse((part) => buds.add(part));
  scene.traverse((part) => {
    if (!part.isMesh) return;
    const whose = buds.has(part) ? 'buds' : 'case';
    part.material = sets[whose].find(([name]) => name.test(part.name))[1];
    used[whose].add(part.material);
    const seeThrough = part.material.transmission > 0 || part.material.transparent;
    part.castShadow = !seeThrough;
    part.receiveShadow = !seeThrough;
  });
  const painted = Object.fromEntries(Object.entries(used).map(([whose, all]) => [whose, [...all].filter((m) => m.metalness === 1).map((m) => ({ m, bare: m.color.clone() }))]));
  const metals = [...used.case, ...used.buds].filter((m) => m.metalness === 1);
  // Pure chrome only shows what is around it, so in the bronze hand a red case looked brown. A painted one (`coat` 1) also
  // has a colour of its own, like anodised metal. Bare silver stays chrome.
  const paint = (whose, { r, g, b, coat }) => { for (const { m, bare } of painted[whose]) { m.color.setRGB(bare.r * r, bare.g * g, bare.b * b).multiplyScalar(1 + 0.15 * coat); m.metalness = 1 - 0.28 * coat; } };
  for (const m of used.buds) if (m.metalness === 1) m.emissive.set('#6fd400'); // off until a scene wakes them up
  const get = (name) => scene.getObjectByName(name);
  for (const extra of ['cable', 'box']) if (get(extra)) get(extra).visible = false; // later scenes use these
  const body = new THREE.Box3().expandByObject(get('base')).expandByObject(get('lid'));
  const size = body.getSize(new THREE.Vector3());
  const root = new THREE.Group();
  root.add(scene);
  const shell = ['shell_base', 'shell_lid'].map(get);
  const cable = get('cable');
  cable.removeFromParent(); // it belongs to the hand that holds it, not to the case
  cable.visible = true;
  const glow = sets.case[0][1], sparks = sets.buds[0][1]; // the ring light on the case, and the small lights on the buds
  const awake = [...used.buds].filter((m) => m.metalness === 1);
  // Scene 7 cuts a bud in two and needs its own copies of the metal. They have to be painted, lit and reflected like the rest.
  const adopt = (copy, from) => {
    const coat = painted.buds.find(({ m }) => m === from);
    if (!coat) return;
    painted.buds.push({ m: copy, bare: coat.bare });
    metals.push(copy);
    awake.push(copy);
  };
  return { adopt, root, size, metals, cable, glow, sparks, awake, paint, shell, base: get('base'), lid: get('lid'), left: get('left'), right: get('right') };
}
