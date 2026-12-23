import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { bronze } from './hand.js';

// A life-size bronze head and shoulders. Its own frame: cm, facing +Z, the middle of the ears at the origin.
export async function loadBust() {
  const { scene } = await new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}models/bust.glb`);
  const metal = bronze({ cm: 100 });
  scene.traverse((m) => { if (m.isMesh) { m.material = metal; m.castShadow = m.receiveShadow = true; } });
  scene.scale.setScalar(100);
  const middle = new THREE.Box3().setFromObject(scene).getCenter(new THREE.Vector3());
  scene.position.sub(middle.add(new THREE.Vector3(0, 4.6, 0.6))); // from the middle of the model to the line between the ear canals
  const bust = new THREE.Group();
  bust.add(scene);
  return bust;
}
