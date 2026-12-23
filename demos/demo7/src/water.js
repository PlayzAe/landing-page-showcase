import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Scene 8. The water is a real simulation of a throw of water hitting this hand and this bud (tools/water), saved as a row
// of surfaces. Every point also carries its speed, so between two saved moments the water glides instead of stepping, and how thick the
// water is there, so a small drop does not bend light like a big splash.
const SPEED = 800; // cm a second, the same number as in tools/pack-water.mjs

export async function buildWater(file, envMap) {
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(file);
  const ahead = { value: 0 }; // seconds from the saved moment, before or after
  const material = new THREE.MeshPhysicalMaterial({ color: '#f4fbfc', roughness: 0, transmission: 1, thickness: 0.45, ior: 1.33, envMap });
  const frames = scene.children.filter((m) => m.isMesh).map((mesh) => ({ mesh, time: mesh.userData.time })).sort((a, b) => a.time - b.time);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.ahead = ahead;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 _velocity;\nuniform float ahead;\nvarying float vThick;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvThick = _velocity.w;\ntransformed += _velocity.xyz * ahead * ${(SPEED / frames[0].mesh.scale.x).toFixed(4)};`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vThick;')
      .replace('#include <transmission_fragment>', THREE.ShaderChunk.transmission_fragment.replace('material.thickness = thickness;', 'material.thickness = thickness * vThick;'));
  };
  for (const { mesh } of frames) Object.assign(mesh, { material, visible: false, frustumCulled: false });
  const root = new THREE.Group();
  root.add(...frames.map((f) => f.mesh));

  // Shows the water as it is `now` seconds into the throw. Nothing before it starts.
  function pose(now) {
    let nearest = 0;
    frames.forEach((f, i) => { f.mesh.visible = false; if (Math.abs(f.time - now) < Math.abs(frames[nearest].time - now)) nearest = i; });
    root.visible = now > 0;
    frames[nearest].mesh.visible = true;
    ahead.value = now - frames[nearest].time;
  }
  pose(0);
  return { root, frames, material, pose, end: frames.at(-1).time };
}
