import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const SUN = 3.1;

// 1 unit = 1 cm. The bench top is y = 0.
export async function buildGallery(renderer, scene) {
  const textures = new THREE.TextureLoader();
  const [day, night, around, stone, stoneRough] = await Promise.all([
    textures.loadAsync(`${import.meta.env.BASE_URL}img/room-day.webp`),
    textures.loadAsync(`${import.meta.env.BASE_URL}img/room-night.webp`),
    textures.loadAsync(`${import.meta.env.BASE_URL}tex/room-around.webp`),
    textures.loadAsync(`${import.meta.env.BASE_URL}tex/stone.webp`),
    textures.loadAsync(`${import.meta.env.BASE_URL}tex/stone-rough.webp`),
  ]);
  for (const t of [day, night, around, stone]) t.colorSpace = THREE.SRGBColorSpace;

  const backdrop = roomBehind(day, night);
  scene.add(backdrop);
  // Two maps of what metal reflects: the room, and the room as seen by something a bronze hand is holding.
  let maps = [];
  const reflect = () => {
    const old = maps;
    maps = [reflections(renderer, around), reflections(renderer, around, true)];
    scene.environment = maps[0].texture;
    for (const map of old) map.dispose();
    return maps[1].texture;
  };
  const inHand = reflect();


  for (const t of [stone, stoneRough]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
  }
  const bench = new THREE.Mesh(
    onePiece(new RoundedBoxGeometry(150, 11, 46, 4, 0.35)),
    new THREE.MeshStandardMaterial({ map: stone, roughnessMap: stoneRough, roughness: 3.2, envMapIntensity: 0.85 }),
  );
  bench.position.set(0, -5.5, -3);
  bench.receiveShadow = bench.castShadow = true;
  scene.add(bench);

  // The sun comes through the tall windows on the right, as it does in the room behind.
  const sun = new THREE.DirectionalLight('#fff0d8', SUN);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 140 });
  sun.shadow.radius = 6;
  sun.shadow.normalBias = 0.12;
  sun.shadow.bias = -0.0006;

  const lamp = new THREE.SpotLight('#ffdcb0', 0, 0, 0.42, 0.9, 1.6);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  sun.shadow.needsUpdate = lamp.shadow.needsUpdate = true; // both need one to begin with
  lamp.shadow.radius = 6;
  lamp.shadow.normalBias = 0.2;
  lamp.shadow.bias = -0.003;
  scene.add(sun, sun.target, lamp, lamp.target);

  // n: 0 = daylight, 1 = night. hush: 0 = the room as it is, 1 = dim, with the light left only on the subject.
  // near: 1 = right up close, where the lamp's reflection would sit behind the words.
  // out: 1 = the lights are off. The room stays just visible, so nobody is looking at a black screen.
  const setNight = (n, hush = 0, near = 0, out = 0) => {
    const mix = THREE.MathUtils.lerp;
    backdrop.material.uniforms.night.value = n;
    backdrop.material.uniforms.dim.value = hush;
    backdrop.material.uniforms.off.value = out;
    scene.environmentIntensity = mix(0.78, 0.3, n) * mix(1, 0.5, hush) * mix(1, 0.3 + 0.35 * n, out);
    sun.intensity = SUN * (1 - n) ** 2 * mix(1, 0.62, hush) * mix(1, 0.6, near) * (1 - out);
    lamp.intensity = 4600 * n * mix(1, 0.7, hush) * mix(1, 0.4, near) * (1 - out);
    // Both lights always stay on, one of them at nothing. Switching one off makes the graphics card rebuild every material,
    // which froze the page for a second and a half on a slow chip. Only the shadows of the one in use are redrawn.
    sun.shadow.autoUpdate = n < 1;
    lamp.shadow.autoUpdate = n > 0;
  };
  // Keep the light on the subject. `around` is how many cm around it get shadows: the closer the camera, the fewer,
  // so the shadow stays finer than the screen can show.
  const aimLight = ({ x, y, z }, around = 26) => {
    sun.target.position.set(x, y, z);
    lamp.target.position.set(x, y, z);
    sun.position.set(x + 52, y + 43, z + 27); // the same direction as the sun in the rendered room
    lamp.position.set(x + 15, y + 46, z + 26);
    if (Math.abs(sun.shadow.camera.right - around) > 0.05) {
      Object.assign(sun.shadow.camera, { left: -around, right: around, top: around, bottom: -around });
      sun.shadow.camera.updateProjectionMatrix();
      sun.shadow.normalBias = 0.12 * (around / 26);
    }
  };
  // Slides the room a little against the camera's own movement, so near things move past far ones.
  const lookAcross = (x, y) => backdrop.material.uniforms.shift.value.set(x, y);
  return { setNight, aimLight, lookAcross, inHand, reflect };
}

// The room is a photoreal picture of our own 3D gallery (see tools/room.js), one by day and one by night.
// It is drawn straight onto the screen behind everything, always filling it, at full sharpness.
function roomBehind(day, night) {
  const material = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      day: { value: day }, late: { value: night }, night: { value: 0 }, dim: { value: 0 }, off: { value: 0 }, throughGlass: { value: 0 },
      screen: { value: new THREE.Vector2(16, 9) }, shift: { value: new THREE.Vector2() },
    },
    vertexShader: 'varying vec2 at; void main() { at = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: `
uniform sampler2D day, late;
uniform float night, dim, off, throughGlass;
uniform vec2 screen, shift;
varying vec2 at;
void main() {
  // Fill the screen without stretching, and keep a margin round the edge for the slide.
  float wide = (screen.x / screen.y) / (16.0 / 9.0);
  vec2 size = wide > 1.0 ? vec2(1.0, 1.0 / wide) : vec2(wide, 1.0);
  vec2 uv = 0.5 + at * 0.5 * size * 0.84 + shift * 0.08;
  vec3 colour = mix(texture2D(day, uv).rgb, texture2D(late, uv).rgb, night);
  // Going quiet: whatever the time of day, the room falls into moonlight and then darker still towards the edges.
  float edge = smoothstep(0.2, 1.6, length((at - vec2(0.3, 0.0)) * vec2(0.9, 1.0)));
  colour = mix(colour, texture2D(late, uv).rgb * mix(0.62, 0.26, edge), dim);
  colour = mix(colour, texture2D(late, uv).rgb * mix(0.3, 0.12, edge), off);
  if (throughGlass > 0.5) {
    // Glass takes a copy of the scene and develops it once more. Undo that here, or the room looks darker inside the case.
    vec3 a = 2.51 - 2.43 * colour, b = 0.03 - 0.59 * colour, c = -0.14 * colour;
    colour = 0.6 * (-b + sqrt(max(b * b - 4.0 * a * c, 0.0))) / (2.0 * a);
  }
  gl_FragColor = vec4(colour, 1.0);
  #include <colorspace_fragment>
}`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;
  mesh.onBeforeRender = (renderer) => {
    material.uniforms.throughGlass.value = renderer.getRenderTarget() ? 1 : 0;
    renderer.getSize(material.uniforms.screen.value);
    material.uniformsNeedUpdate = true;
  };
  return mesh;
}

// Chrome has no colour of its own: it only shows what is around it. This is the same gallery seen from the
// middle, plus what a product photographer would bring: soft-edged tall lights, and dark cards between them.
function reflections(renderer, around, held = false) {
  const room = new THREE.Scene();
  const glow = softSpot('#ffffff');
  const walls = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 32),
    new THREE.MeshBasicMaterial({ map: around, side: THREE.BackSide }));
  walls.scale.x = -1;
  walls.rotation.y = Math.PI / 2;
  room.add(walls);
  const card = (power, w, h, x, y, z, tint = '#ffffff', soft = false) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }));
    if (soft) Object.assign(m.material, { alphaMap: glow, transparent: true, depthWrite: false });
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  card(10, 24, 150, 52, 6, 50, '#fff4e2', true);   // the window side: tall, warm, fading at the edges
  card(5, 7, 130, -62, 6, 34, '#e6eeff');          // thin cool rim, left
  card(3, 20, 120, -30, -4, 66, '#f2f5ff', true);  // weaker front light, left of centre
  card(4.5, 90, 26, 0, 78, 8);                     // overhead
  card(0.02, 20, 120, 8, 8, 80);                   // dark card in the middle, for contrast between the two
  if (held) {
    card(0.5, 90, 80, 0, -14, 0, '#b0642c');       // the palm underneath, which fills most of the lower half
    card(0.75, 12, 60, 34, -6, 6, '#c27a3c', true); // light catching the thumb
    card(0.3, 70, 30, 0, -6, -26, '#7a431d');      // the fingers behind
  } else card(0.4, 120, 34, 0, -9, 0, '#c9ccd2');  // the bench
  const pmrem = new THREE.PMREMGenerator(renderer);
  const map = pmrem.fromScene(room, 0, 0.5, 700);
  pmrem.dispose();
  return map;
}


// Wraps the stone round the block at true size (70 cm of stone per image) so the grain runs over
// the edge the way it does on a solid slab.
function onePiece(geometry) {
  const p = geometry.attributes.position, n = geometry.attributes.normal, uv = geometry.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const front = Math.abs(n.getZ(i)) > Math.abs(n.getY(i));
    uv.setXY(i, p.getX(i) / 70, (front ? p.getY(i) + 23 * Math.sign(n.getZ(i)) : -p.getZ(i)) / 70);
  }
  return geometry;
}

// The soft dark patch where an object meets a surface. Shadow maps miss it, and without it things float.
export function contactShadow(w, d) {
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.16, d * 1.4),
    new THREE.MeshBasicMaterial({ color: '#000000', alphaMap: softSpot('#dddddd'), transparent: true, depthWrite: false }));
  patch.rotation.x = -Math.PI / 2;
  patch.position.y = 0.02;
  return patch;
}

// A round spot that fades to nothing at its edge.
export function softSpot(middle, fall = [[0.55, '#707070'], [1, '#000000']]) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const fade = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  fade.addColorStop(0, middle);
  for (const [at, colour] of fall) fade.addColorStop(at, colour);
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}
