import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { largest } from './touch.js';

const { lerp, degToRad } = THREE.MathUtils;
const CM = 41; // the model is about 0.45 units from wrist to fingertip. A real hand is about 18.5 cm

// The joints are named Finger_1 (little) to Finger_5 (thumb), numbered from the palm outwards.
const FINGERS = { pinky: 1, ring: 2, middle: 3, index: 4, thumb: 5 };
// Bend of each joint when fully closed, in degrees. The first number is the bone inside the palm, which is
// what lets a hand cup: a lot on the little finger's side, almost nothing on the index.
const CLOSED = {
  pinky: [12, 88, 98, 62],
  ring: [7, 88, 102, 62],
  middle: [2, 86, 104, 62],
  index: [0, 82, 102, 58],
  thumb: [34, 38, 62],
};

let finish; // every hand is the same bronze, so it is loaded once and shared
const loadBronze = async () => {
  const textures = new THREE.TextureLoader();
  const [relief, worn] = await Promise.all([textures.loadAsync(`${import.meta.env.BASE_URL}tex/arm-relief.webp`), textures.loadAsync(`${import.meta.env.BASE_URL}tex/arm-worn.webp`)]);
  for (const t of [relief, worn]) { t.flipY = false; t.anisotropy = 8; }
  return bronze({ relief, worn, cm: CM });
};

export async function loadHand() {
  const [{ scene }, material] = await Promise.all([new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}models/hand.glb`), finish ??= loadBronze()]);

  let skin;
  const joints = {};
  scene.traverse((node) => {
    if (node.isSkinnedMesh) skin = node;
    const [, finger, bone] = /^Finger_(\d)(\d)R_\d/.exec(node.name) ?? [];
    if (finger) joints[`${finger}.${bone}`] = node;
    if (/^Hand/.test(node.name) && /R_/.test(node.name)) joints.wrist = node;
    if (/^Forearm/.test(node.name) && /R_/.test(node.name)) joints.elbow = node;
  });
  skin.material = material;
  skin.castShadow = skin.receiveShadow = true;
  skin.frustumCulled = false; // its box is measured before the fingers bend

  // A plain frame to work in: wrist at the origin, fingers along -X, palm facing up (+Y), thumb towards -Z, in cm.
  scene.updateMatrixWorld(true);
  const at = (name) => joints[name].getWorldPosition(new THREE.Vector3());
  const along = at('3.2').sub(at('wrist')).normalize();
  const palmUp = at('4.2').sub(at('1.2')).cross(along).normalize();
  const turned = new THREE.Group();
  turned.matrixAutoUpdate = false;
  const back = along.clone().negate();
  turned.matrix.makeBasis(back, palmUp, back.clone().cross(palmUp)).invert() // from the file's axes to ours
    .premultiply(new THREE.Matrix4().makeScale(CM, CM, CM))
    .multiply(new THREE.Matrix4().makeTranslation(at('wrist').negate()));
  turned.add(scene);
  const hand = new THREE.Group();
  hand.add(turned);
  hand.updateMatrixWorld(true);

  // Each joint bends in the plane of its own finger, towards the palm. The thumb bends towards what is held.
  const up = new THREE.Vector3(0, 1, 0), holding = new THREE.Vector3(-8.5, 3, 0.5);
  const bends = [];
  for (const [finger, n] of Object.entries(FINGERS)) {
    CLOSED[finger].forEach((degrees, i) => {
      const j = joints[`${n}.${i + 1}`];
      const from = at(`${n}.${i + 1}`), tip = at(`${n}.${CLOSED[finger].length}`);
      const direction = (i + 1 < CLOSED[finger].length ? tip.clone().sub(from) : from.clone().sub(at(`${n}.${i}`))).normalize();
      const towards = finger === 'thumb' ? holding.clone().sub(tip).normalize() : up;
      const axis = direction.cross(towards).normalize().applyQuaternion(j.getWorldQuaternion(new THREE.Quaternion()).invert());
      bends.push({ finger, j, rest: j.quaternion.clone(), axis, degrees });
    });
  }
  const turn = new THREE.Quaternion();
  hand.curl = (amounts) => {
    for (const { finger, j, rest, axis, degrees } of bends) {
      if (finger in amounts) j.quaternion.copy(rest).multiply(turn.setFromAxisAngle(axis, degToRad(degrees * amounts[finger])));
    }
  };
  // Wrist: tip = fingers up or down, sway = side to side, roll = turning the palm. In degrees.
  const wristRest = joints.wrist.quaternion.clone(), wristFrame = joints.wrist.getWorldQuaternion(new THREE.Quaternion());
  const wristAxes = [[0, 0, -1], [0, 1, 0], [-1, 0, 0]].map((a) => new THREE.Vector3(...a).applyQuaternion(wristFrame.clone().invert()));
  hand.wrist = (tip = 0, sway = 0, roll = 0) => {
    joints.wrist.quaternion.copy(wristRest);
    [tip, sway, roll].forEach((degrees, i) => joints.wrist.quaternion.multiply(turn.setFromAxisAngle(wristAxes[i], degToRad(degrees))));
  };
  hand.tip = (finger) => joints[`${FINGERS[finger]}.${CLOSED[finger].length}`].getWorldPosition(new THREE.Vector3());

  // Sort the skin by the finger it belongs to, so each finger can be tested for touch on its own.
  const { skinIndex, skinWeight } = skin.geometry.attributes;
  const skinOf = { palm: [], ...Object.fromEntries(Object.keys(FINGERS).map((f) => [f, []])) };
  const owner = skin.skeleton.bones.map((bone) => {
    const [, n, part] = /^Finger_(\d)(\d)R_/.exec(bone.name) ?? [];
    return n && (part > 1 || n === '5') ? Object.keys(FINGERS).find((f) => FINGERS[f] === +n) : /^(Finger|Hand).*R_/.test(bone.name) ? 'palm' : null;
  });
  for (let i = 0; i < skinIndex.count; i++) {
    let best = 0;
    for (let k = 1; k < 4; k++) if (skinWeight.getComponent(i, k) > skinWeight.getComponent(i, best)) best = k;
    skinOf[owner[skinIndex.getComponent(i, best)]]?.push(i);
  }
  const point = new THREE.Vector3(), toHeld = new THREE.Matrix4();
  // How deep the given patch of skin is inside the held thing, in cm.
  hand.depth = (patch, held, inside) => {
    held.updateWorldMatrix(true, false);
    hand.updateMatrixWorld(true); // this one, not updateWorldMatrix: it also refreshes the skin's own frame
    skin.skeleton.update();
    toHeld.copy(held.matrixWorld).invert().multiply(skin.matrixWorld);
    return skinOf[patch].reduce((most, i) => Math.max(most, inside(skin.getVertexPosition(i, point).applyMatrix4(toHeld))), -Infinity);
  };
  // Where a patch of skin is right now, in the scene. Used to test one hand against the other.
  hand.points = (patch, every = 4) => {
    hand.updateMatrixWorld(true);
    skin.skeleton.update();
    return skinOf[patch].filter((_, i) => i % every === 0).map((i) => skin.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(skin.matrixWorld));
  };
  // Closes each finger until it touches the held thing. Returns how far each one got, from 0 to 1.
  hand.closeOn = (held, inside, limit = 1) => Object.fromEntries(Object.keys(FINGERS).map((finger) => {
    const reach = largest((amount) => { hand.curl({ [finger]: amount * limit }); return hand.depth(finger, held, inside) < 0.01; }) * limit;
    hand.curl({ [finger]: reach });
    return [finger, +reach.toFixed(3)];
  }));
  hand.patches = Object.keys(skinOf);
  return hand;
}

export const mix = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, lerp(a[k], b[k], typeof t === 'number' ? t : t[k])]));

// A 32 x 32 x 32 block of random numbers. The graphics card blends between them, which is many times faster than working
// the pattern out for every pixel, and on most laptops that was two thirds of the time.
const random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
let seed = 7;
const grain = new THREE.Data3DTexture(Uint8Array.from({ length: 4 * 32 ** 3 }, () => random() * 255), 32, 32, 32);
Object.assign(grain, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, unpackAlignment: 1, needsUpdate: true });

// The same bronze for every sculpture. `cm` turns the model's own units into centimetres, so the grain is one size
// everywhere. The hands bring a map of their skin; anything else gets an even polish and a fine cast surface.
export function bronze({ relief = null, worn = null, cm }) {
  const material = new THREE.MeshStandardMaterial({
    color: '#94663e', metalness: 1, roughness: 1, normalMap: relief, normalScale: new THREE.Vector2(1.15, 1.15), roughnessMap: worn });
  material.customProgramCacheKey = () => `bronze ${cm} ${!!worn}`;
  // Old bronze is never one colour: dark in the creases, rubbed bright where hands would touch it.
  material.onBeforeCompile = (shader) => {
    shader.uniforms.grain = { value: grain };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGrain;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvGrain = position * float(${cm});`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vGrain;
uniform mediump sampler3D grain;
vec3 noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return texture(grain, (i + f + 0.5) / 32.0).rgb;
}
float noise(vec3 p) { return noise3(p).r; }`)
      .replace('#include <roughnessmap_fragment>', `
float polish = ${worn ? 'smoothstep(0.34, 0.66, texture2D(roughnessMap, vRoughnessMapUv).g)' : '0.62'};
float cloud = noise(vGrain * 0.42) * 0.55 + noise(vGrain * 1.3) * 0.3 + noise(vGrain * 5.0) * 0.15;
float bright = clamp(polish * 0.78 + (0.62 - cloud) * 0.95, 0.0, 1.0);
float roughnessFactor = roughness * mix(0.58, 0.23, bright);
diffuseColor.rgb *= mix(vec3(0.30, 0.27, 0.25), vec3(1.16, 1.08, 0.98), bright);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
${worn ? '' : `vec3 g = vGrain * 15.0;
normal = normalize(normal + 0.035 * (noise3(g * 3.1) - 0.5) + 0.03 * (noise3(g) - 0.5) + 0.05 * (noise3(g * 0.25) - 0.5));`}`);
  };
  return material;
}
