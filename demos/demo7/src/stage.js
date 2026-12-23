import * as THREE from 'three';
import { buildGallery, softSpot } from './gallery.js';
import * as grips from './grip.js';
import { loadHand, mix } from './hand.js';
import { loadBust } from './bust.js';
import gsap from 'gsap';
import { buildFinale } from './finale.js';
import { tint } from './finish.js';
import { buildInside } from './inside.js';
import { loadProduct } from './product.js';
import { buildWater } from './water.js';
import { parts as partNames, scenes } from './scenes.js';
import { buildStory, fallHeight, start } from './story.js';
import { pointsOf, wrap } from './touch.js';

const { lerp, clamp, smoothstep, degToRad } = THREE.MathUtils;

// Once in a while the graphics card works out a pixel that is not a number. The clear shell looks through a shrunken copy
// of the scene, where one such pixel grows into a black square. max() throws those out, so they never get that far.
THREE.ShaderChunk.opaque_fragment += '\ngl_FragColor.rgb = min(max(gl_FragColor.rgb, vec3(0.0)), vec3(400.0));\n';
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const AIR = 30;    // the catch happens this far above the bench, cm
const FALL = 9;    // how far the case drops
const EAR = new THREE.Vector3(2.2, 35.6, 0);          // where the left ear of the bronze head is in scene 3
const SEAT = { at: [7.86, -0.23, -0.5], turn: new THREE.Euler(0, 0.262, 0) }; // the bud in that ear, found by tools/find-seat.js
const MIRRORED = new THREE.Euler(0, -SEAT.turn.y, 0); // and in the right one
const DISC = [1.13, 1.12, -0.2];                      // the middle of the touch disc on the left bud
// The microphones on the right bud: the end of the stem, beside the touch disc, and in the nozzle. The last one is inside
// the ear, so its light shows through. Read from the X-ray picture on oraimo's product page.
const MICS = [[-0.62, -1.46, 0.8], [-0.31, 1.47, -0.22], [0.62, 0.62, -0.42]];
const PERCH = 1.6; // how far above the palm the fingertip ends up when it catches the case, cm
const LEFT = ['antenna', 'voice', 'contacts']; // parts that float left of the bud. Their names go on their left
const EDGE = { antenna: 0.5, ear: 0.45, street: 0.45, voice: 0.45, contacts: 0.5, disc: 0.9 }; // from the middle of a part to its right edge, cm
const MIDDLE = 35;  // the height the bud comes apart at in scene 7, cm
const SLIDE = new THREE.Vector3(0, 0.9063, -0.4226);      // the way the buds leave their wells

export async function createStage(canvas, { dark, onProgress, onScene, onMove, onMark }) {
  THREE.DefaultLoadingManager.onProgress = (_, loaded, total) => onProgress(Math.round((loaded / total) * 80)); // the last fifth is getting every effect ready, further down

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: import.meta.env.DEV });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.localClippingEnabled = true; // the bud in scene 7 is cut in two

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 400);
  const lite = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const [{ setNight, aimLight, lookAcross, inHand, reflect }, hand, second, product, bust] = await Promise.all([
    buildGallery(renderer, scene), loadHand(), loadHand(), loadProduct(), loadBust()]);
  second.scale.x = -1; // mirrored, so it is a left hand
  const coats = { case: { r: 1, g: 1, b: 1, coat: 0 }, buds: { r: 1, g: 1, b: 1, coat: 0 } }; // the finish each part has now, on its way to the one picked
  const { size } = product, inside = await buildInside(product);
  scene.add(hand, second, product.root, bust, inside.rig);
  for (const m of product.metals) m.envMap = inHand; // chrome shows what is around it
  let water = null, priming = 0; // the water comes later, see the end
  const bronzes = new Set();
  hand.traverse((m) => { if (m.isMesh) bronzes.add(m.material); });
  const light = (n) => {
    setNight(Math.max(n, state.dusk), state.hush, state.macro, state.out);
    for (const m of product.metals) m.envMapIntensity = scene.environmentIntensity; // a material with its own reflections ignores the scene's
  };

  // Where the microphones are. The page draws the dots itself (.marks in style.css), so they are sharp on any chip.
  const lights = MICS.map((at) => {
    const light = new THREE.Object3D();
    light.position.set(...at);
    product.right.add(light);
    return light;
  });

  // The charging cable, standing on its own origin with the plug up. Its shoulder is at y = 0, where it meets the case.
  const lead = new THREE.Group();
  product.cable.position.set(0, 0.68 - 3.88, 0);
  product.cable.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)));
  // The model ends inside the fist. From there the same cable carries on, down and out of the picture.
  const bend = new THREE.CatmullRomCurve3([[0, -6.6, 0], [0, -11, 0], [0.4, -15, 0.2], [2.6, -20, 0.8], [7, -26, 1]].map((p) => new THREE.Vector3(...p)));
  const rest = new THREE.Mesh(new THREE.TubeGeometry(bend, 60, 0.17, 14), product.cable.getObjectByProperty('isMesh', true).material);
  rest.castShadow = true;
  lead.add(product.cable, rest);
  scene.add(lead);

  // The green light. Two lamps do the work, one low in front that lights the hand without washing out the ring, and one inside the shell, and a soft halo sits on the ring.
  const lamps = [[0, -5.4, 5], [0, 1.5, 0.2]].map((at) => {
    const lamp = new THREE.PointLight('#9dff3a', 0, 60, 2);
    lamp.position.set(...at);
    product.root.add(lamp);
    return lamp;
  });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softSpot('#ffffff', [[0.08, '#8a8a8a'], [0.2, '#3a3a3a'], [0.42, '#141414'], [0.7, '#050505'], [1, '#000000']]), color: '#8cf01e', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, opacity: 0 })); // no depth test: the curved shell would cut it off
  halo.position.set(0, 0.41, 1.75);
  halo.scale.setScalar(4.2);
  product.root.add(halo);
  // When the buds light up by themselves, each has its own soft halo, in the middle of the bud.
  const auras = ['left', 'right'].map((side) => {
    const aura = new THREE.Sprite(halo.material.clone()), bud = product[side], box = new THREE.Box3();
    product.root.updateMatrixWorld(true);
    bud.traverse((m) => { if (/core|disc/i.test(m.name)) box.expandByObject(m); });
    bud.worldToLocal(box.getCenter(aura.position));
    aura.material.depthTest = true; // the chrome in front hides the lower half
    aura.scale.setScalar(2.9);
    bud.add(aura);
    return aura;
  });

  const state = start();
  const story = buildStory(state);
  const home = { left: product.left.position.clone(), right: product.right.position.clone() };
  const out = new THREE.Vector3();
  const from = new THREE.Vector3(), goal = new THREE.Vector3(), fromTurn = new THREE.Quaternion(), goalTurn = new THREE.Quaternion(), rootTurn = new THREE.Quaternion(), shake = new THREE.Vector3(), look = new THREE.Vector3(), spot = new THREE.Vector3(), budAt = new THREE.Vector3(), hover = new THREE.Vector3(), lean = new THREE.Quaternion();
  const whirl = { angle: 0, speed: 0, held: false }; // the case turning on the fingertip. Visitors can take hold of it
  const { caseGrip, flickGrip } = grips;
  const Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), turn = new THREE.Quaternion();
  const flickArm = armFor(flickGrip), pressArm = pressFor(grips.press), balanceArm = pressFor(grips.balance), torchArm = torchFor(grips.torch), upperArm = overFor(grips.upper);
  const arm = { yaw: caseGrip.yaw, pitch: -36, sway: 0, roll: 0 }; // pitch: how far the elbow hangs below the wrist

  // Works out how the wrist has to bend for the hand to point one way while the elbow lies another.
  function armFor({ yaw, pitch, roll, elbow }) {
    const palmDown = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI + degToRad(roll), degToRad(yaw), degToRad(pitch), 'YZX'));
    const e = new THREE.Vector3(...elbow).normalize().applyQuaternion(palmDown.clone().invert());
    const bend = Math.asin(e.y), sway = Math.atan2(e.z, -e.x); // -x because this hand is mirrored
    const forearm = palmDown.multiply(turn.setFromAxisAngle(Y, sway)).multiply(turn.setFromAxisAngle(Z, -bend)).clone();
    return { forearm, bend: THREE.MathUtils.radToDeg(bend), sway: THREE.MathUtils.radToDeg(sway) };
  }

  // The same for the right hand, from the ways its finger and palm face.
  function pressFor({ curl, finger, palm, elbow }) {
    const x = new THREE.Vector3(...finger).normalize().negate(), z = x.clone().cross(new THREE.Vector3(...palm)).normalize();
    const facing = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z));
    const e = new THREE.Vector3(...elbow).normalize().applyQuaternion(facing.clone().invert());
    const bend = Math.asin(e.y), sway = Math.atan2(e.z, e.x);
    const forearm = facing.clone().multiply(turn.setFromAxisAngle(Y, -sway)).multiply(turn.setFromAxisAngle(Z, bend)).clone();
    // Where the tip of the finger is, from the wrist: the furthest point of skin along the way it points.
    hand.curl(curl);
    hand.wrist(THREE.MathUtils.radToDeg(bend), THREE.MathUtils.radToDeg(sway));
    hand.position.set(0, 0, 0);
    hand.quaternion.copy(forearm);
    const skin = hand.points('index', 1), far = Math.max(...skin.map((p) => -p.dot(x)));
    const tip = skin.filter((p) => -p.dot(x) > far - 0.12).reduce((sum, p, _, all) => sum.addScaledVector(p, 1 / all.length), new THREE.Vector3());
    return { forearm, bend: THREE.MathUtils.radToDeg(bend), sway: THREE.MathUtils.radToDeg(sway), tip, way: x.negate() };
  }

  // And for the fist: the cable has to stand straight up, so the hand is turned until the line it runs along does.
  function torchFor({ through, lean: [a, b], finger, elbow, top }) {
    const down = new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(degToRad(a), degToRad(b), 0)), flip = new THREE.Vector3(-1, 1, 1);
    const basis = (up, to) => { const x = to.clone().addScaledVector(up, -to.dot(up)).normalize(); return new THREE.Matrix4().makeBasis(x, up, x.clone().cross(up)); };
    const inHand = basis(down.clone().negate().multiply(flip), new THREE.Vector3(1, 0, 0)), inRoom = basis(Y, new THREE.Vector3(...finger));
    const facing = new THREE.Quaternion().setFromRotationMatrix(inRoom.multiply(inHand.invert()));
    const e = new THREE.Vector3(...elbow).normalize().applyQuaternion(facing.clone().invert());
    const bend = Math.asin(e.y), sway = Math.atan2(e.z, -e.x);
    const forearm = facing.clone().multiply(turn.setFromAxisAngle(Y, sway)).multiply(turn.setFromAxisAngle(Z, -bend)).clone();
    // From the point where plug and case meet to the wrist: down past the moulded plug to the fist, then across to the wrist.
    const wrist = new THREE.Vector3(...through).multiply(flip).applyQuaternion(facing).negate().add(new THREE.Vector3(0, -(top + 2.1), 0));
    return { forearm, bend: THREE.MathUtils.radToDeg(bend), sway: THREE.MathUtils.radToDeg(sway), wrist };
  }

  // The upper hand of scene 7: palm down, with the middle of the palm over the bud.
  function overFor({ palm, ...ways }) {
    const { yaw, pitch, roll } = ways, made = armFor(ways);
    const facing = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI + degToRad(roll), degToRad(yaw), degToRad(pitch), 'YZX'));
    return { ...made, wrist: new THREE.Vector3(...palm).multiply(new THREE.Vector3(-1, 1, 1)).applyQuaternion(facing).negate() };
  }

  let finale = null;
  let beside = true; // the words are beside the product, or above it on tall screens
  let alive = 0; // seconds. Nothing living is ever perfectly still, so both hands drift very slightly
  const drift = (speed, offset = 0) => (calm.matches ? 0 : Math.sin(alive * speed + offset) * 0.6 + Math.sin(alive * speed * 0.43 + offset * 2.1) * 0.4);

  // The buds' way home: half a turn round each other, always on opposite sides, so they can never meet.
  function circle(at, end, angle, share) {
    const a = angle + Math.PI * share, r = Math.hypot(at.x - EAR.x, 0), toX = lerp(EAR.x, 0, share), toZ = lerp(at.z, end.z, share);
    const wide = lerp(r, Math.abs(end.x), share) + Math.sin(share * Math.PI) * 1.5, y = lerp(at.y, end.y, share) + Math.sin(share * Math.PI) * 2;
    return at.set(toX + Math.cos(a) * wide, y, toZ + Math.sin(a) * wide * 0.8);
  }

  // The opening screen ends with a picture of the case, and the 3D case takes its place: it starts exactly behind the picture,
  // both glide to where the story begins, and on the way the picture fades. 1 = still waiting for the picture, 0 = done.
  let arrive = 0, flight = null;
  function hand_over() {
    if (arrive === 0) return;
    const gone = 1 - arrive, k = gone * gone * gone * (gone * (gone * 6 - 15) + 10);
    if (story.time() > 0.05 || !flight) {
      if (story.time() > 0.05) arrive = 0;
      if (flight) flight.picture.style.opacity = 0;
      product.root.visible = arrive === 0;
      return;
    }
    camera.updateMatrixWorld();
    const { picture, x, y, width } = flight, at = product.root.position.clone(), ahead = camera.getWorldDirection(new THREE.Vector3());
    const depth = at.clone().sub(camera.position).dot(ahead), end = at.clone().project(camera);
    const wide = size.x / (2 * Math.tan(degToRad(camera.fov / 2)) * depth) * innerHeight * camera.zoom;
    const nowX = lerp(x, (end.x * 0.5 + 0.5) * innerWidth, k), nowY = lerp(y, (0.5 - end.y * 0.5) * innerHeight, k), nowWide = lerp(width, wide, k);
    picture.style.transform = `translate(${(nowX - x).toFixed(1)}px, ${(nowY - y).toFixed(1)}px) scale(${(nowWide / width).toFixed(4)})`;
    picture.style.opacity = 1 - smoothstep(gone, 0.3, 0.62);
    // The same place on the screen, and as near as it has to be to look just as wide.
    const ray = at.set((nowX / innerWidth) * 2 - 1, 1 - (nowY / innerHeight) * 2, 0.5).unproject(camera).sub(camera.position);
    ray.multiplyScalar(depth * wide / nowWide / ray.dot(ahead)).add(camera.position);
    const facing = 1 - smoothstep(gone, 0.55, 1);
    product.root.quaternion.slerp(camera.quaternion, facing);
    product.root.position.copy(ray);
    product.glow.emissiveIntensity = lerp(product.glow.emissiveIntensity, 3.4, facing);
    dirty = true;
  }

  function pose() {
    product.root.visible = true;
    product.root.scale.setScalar(1);
    const { drop, reach, dip, relax, helper, cock, flick, recoil, lid, buds, spin, leave, drift: float, finger, press, street, close, macro, mics, unplug, sink, toss, settle, torch, hop, charge, stow, clasp, part, burst } = state;
    const held = AIR - dip * 2.1 + drift(0.9) * 0.07 - leave * 24;

    // The holding hand. Before the case lands the hand moves alone; from then on the two move as one.
    const landed = smoothstep(drop, 0.86, 1), fall = fallHeight(drop) * (beside ? 1 : 0.66); // on a tall screen the words are above the hand, so it falls from below them
    const spread = reach * (1 - landed) * 0.5; // the fingers open a little wider as it reaches
    const holding = mix(caseGrip.hold, caseGrip.lidOpen, relax);
    hand.curl(Object.fromEntries(Object.keys(grips.open).map((f) => [f,
      lerp(grips.open[f] * (1 - spread) + drift(1.1, f.length) * 0.012 * (1 - state[f]), holding[f], state[f])])));
    hand.wrist(caseGrip.tilt + arm.pitch + reach * 7 * (1 - landed), arm.sway, arm.roll);
    hand.rotation.set(0, degToRad(arm.yaw), degToRad(arm.pitch), 'YXZ');
    hand.position.fromArray(caseGrip.seat);
    hand.position.y += held + Math.min(reach * 1.7 * (1 - landed), Math.max(0, fall * FALL * 0.6 - 0.35)); // never higher than the case

    product.root.position.set(0, held + size.y / 2 + fall * FALL, 0);
    product.root.rotation.set(fall * 0.5, fall * -0.9 - 0.16, fall * 0.35 - 0.05);
    product.lid.rotation.x = -degToRad(105) * lid;

    // The flicking hand rises from the lower left and reaches over. The arm leads and the hand trails behind it.
    second.visible = helper > 0;
    if (second.visible) {
      const away = 1 - helper;
      second.curl(mix(mix(grips.idle, grips.cocked, cock), grips.released, flick));
      second.wrist(flickArm.bend + away * 24 - recoil * 15, flickArm.sway);
      second.quaternion.copy(flickArm.forearm)
        .premultiply(turn.setFromAxisAngle(Z, degToRad(away * 26 + recoil * 4))); // on the way in and out the elbow hangs lower
      second.position.fromArray(flickGrip.seat)
        .add(out.set(away * -24, held - away * 21 + Math.sin(away * Math.PI) * 2 + recoil * 0.9, away * 7 + recoil * 0.5));
    }

    // The buds first slide out along their own stems, the way they were modelled to, and only then spread.
    for (const name of ['left', 'right']) {
      const bud = product[name], side = Math.sign(home[name].x), slide = Math.min(1, buds * 2.2), free = smoothstep(buds, 0.3, 1);
      bud.position.copy(home[name]).addScaledVector(SLIDE, slide * 3.9)
        .add(out.set(side * 2.6 * free, (2.6 + drift(1.2, side) * 0.16) * free, 2.2 * free));
      bud.rotation.set(0.3 * free, side * -0.5 * free + side * spin * free * Math.PI * 4, (side * -0.24 + drift(0.8, side * 3) * 0.04) * free);
    }

    // Scene 3. The bronze head rises and turns into profile, looking towards the words.
    bust.visible = state.bust > 0 && sink < 1;
    bust.position.set(EAR.x + (1 - state.bust) * 5, EAR.y - (1 - state.bust) * 34, EAR.z - 6.4);
    bust.rotation.set(0, -Math.PI / 2 - (1 - state.bust) * 1.1 + state.turn * Math.PI, 0);
    for (const part of [product.base, product.lid]) part.visible = leave < 1;
    product.left.visible = true;
    product.right.visible = leave < 1 || state.turn > 0;
    hand.visible = leave < 1 || finger > 0;
    if ((float > 0 || leave > 0) && state.home < 1) { // from the moment the hand starts to go, or the bud drops with it and jumps back
      // The left bud stays in the air when the hand goes, drifts to the ear and waits just outside it.
      bust.updateMatrixWorld(true);
      product.root.updateMatrixWorld(true);
      const bud = product.left, near = smoothstep(float, 0, 1);
      bud.getWorldPosition(from).y += leave * 24;
      bud.getWorldQuaternion(fromTurn);
      goal.set(SEAT.at[0] + (1 - press + unplug) * 2.4, SEAT.at[1] + (1 - press + unplug) * 0.25, SEAT.at[2]).applyMatrix4(bust.matrixWorld);
      goalTurn.copy(bust.quaternion).multiply(turn.setFromEuler(SEAT.turn));
      hover.copy(from);
      from.lerp(goal, near);
      from.z += Math.sin(near * Math.PI) * 6; // round the front, never through the face
      from.y += drift(1.2, -1) * 0.1 * (1 - finger) * (1 - press);
      if (state.home > 0) circle(from.copy(goal), hover, 0, state.home);
      fromTurn.slerp(goalTurn, smoothstep(float, 0.1, 0.9) * (1 - smoothstep(state.home, 0.1, 0.95)));
      bud.position.copy(product.root.worldToLocal(from));
      bud.quaternion.copy(rootTurn.copy(product.root.quaternion).invert().multiply(fromTurn));
      if (finger > 0) {
        // The fingertip meets the touch disc and pushes. Afterwards it lifts straight off before the arm swings away.
        const away = 1 - finger;
        product.root.updateMatrixWorld(true);
        bud.localToWorld(goal.set(...DISC));
        hand.curl(mix(grips.press.curl, grips.open, away * 0.7));
        hand.wrist(pressArm.bend - away * 16, pressArm.sway);
        hand.quaternion.copy(pressArm.forearm);
        hand.position.copy(goal).sub(pressArm.tip).addScaledVector(pressArm.way, -away * 9).add(out.set(away * away * 16, away * -22, away * 7));
      }
    }

    // Scene 4. The head turns round, and the right bud is already in the other ear.
    if (state.turn > 0 && state.home < 1) {
      bust.updateMatrixWorld(true);
      product.root.updateMatrixWorld(true);
      const bud = product.right;
      bud.getWorldPosition(hover).y += leave * 24;
      bud.getWorldQuaternion(fromTurn);
      budAt.set(-SEAT.at[0] - 0.06, SEAT.at[1], SEAT.at[2]).applyMatrix4(bust.matrixWorld);
      goal.set(-SEAT.at[0] - 0.06 - unplug * 2.4, SEAT.at[1] + unplug * 0.25, SEAT.at[2]).applyMatrix4(bust.matrixWorld);
      goalTurn.copy(bust.quaternion).multiply(turn.setFromEuler(MIRRORED));
      if (state.home > 0) circle(goal, hover, Math.PI, state.home);
      goalTurn.slerp(fromTurn, smoothstep(state.home, 0.1, 0.95));
      bud.position.copy(product.root.worldToLocal(from.copy(goal)));
      bud.quaternion.copy(rootTurn.copy(product.root.quaternion).invert().multiply(goalTurn));
    }
    bust.position.y -= sink * 42; // only now, so the buds stay in the air where they left the ears

    // Scene 5. The hand throws the case, turns over underneath it and catches it on one fingertip.
    if (toss > 0) {
      const over = smoothstep(toss, 0.08, 0.86), low = Math.sin(clamp((toss - 0.05) / 0.95, 0, 1) * Math.PI) * 5.5;
      const swing = grips.balance.curl;
      goal.copy(hand.position);
      hand.curl(mix(mix(caseGrip.hold, grips.open, smoothstep(toss, 0, 0.12)), swing, smoothstep(toss, 0.2, 0.8)));
      hand.wrist(lerp(caseGrip.tilt + arm.pitch, balanceArm.bend, over), lerp(arm.sway, balanceArm.sway, over));
      hand.quaternion.slerp(balanceArm.forearm, over);
      const tip = out.set(0, held + PERCH, 0), up = lerp(held, tip.y + 0.06, toss) + 4 * 8.5 * toss * (1 - toss); // the underside of the case
      hand.position.lerp(goal.copy(tip).sub(balanceArm.tip), over).y -= low;
      // It spins in the air and goes on spinning on the finger, leaning a little and swaying round like any spinning thing.
      const settled = smoothstep(toss, 0.7, 1), sway = settled * (1 - settle) * (calm.matches ? 0 : 0.055);
      rootTurn.setFromAxisAngle(Y, -0.16 + toss * Math.PI * 4 + whirl.angle * settled * (1 - settle) + hop * Math.PI * 2);
      lean.setFromAxisAngle(spot.set(Math.cos(alive * 1.9), 0, Math.sin(alive * 1.9)), sway);
      product.root.quaternion.slerp(rootTurn, smoothstep(toss, 0, 0.1)).premultiply(lean);
      product.root.position.set(0, size.y / 2, 0).applyQuaternion(lean).add(spot.set(0, up + 4 * 3.9 * hop * (1 - hop), 0));

      // Scene 6. The case jumps off the finger, and lands on a plug that a fist is holding up like a torch.
      const gone = smoothstep(hop, 0, 0.75), under = smoothstep(hop, 0.12, 0.8);
      hand.position.add(out.set(gone * 16, gone * -15, gone * 3));
      if (hop === 1) hand.visible = false;
      lead.visible = second.visible = torch > 0;
      if (torch > 0) {
        lead.position.set((1 - under) * -9.5 - (1 - torch) * 9, held + PERCH + 0.06 - (1 - under) * 4.5 - (1 - torch) * 20, (1 - under) * 3);
        second.curl(grips.torch.curl);
        second.wrist(torchArm.bend, torchArm.sway);
        second.quaternion.copy(torchArm.forearm);
        second.position.copy(lead.position).add(torchArm.wrist);
      }
    } else lead.visible = false;
    // Scene 7. Everything sinks away. One hand brings a bud up, the other comes in over it, they pull, and it comes apart between them.
    if (stow > 0) {
      for (const thing of [product.root, lead, second]) thing.position.y -= stow * 27;
      if (stow === 1) for (const thing of [product.base, product.lid, product.left, product.right, lead]) thing.visible = false;
    }
    inside.rig.visible = clasp > 0;
    if (clasp > 0) {
      const { cup } = state, low = lerp(lerp(...grips.apart.low, part), grips.cup.low, cup), high = lerp(grips.apart.high[0], beside ? grips.apart.high[1] : 33, part), // on a phone the words need the room it leaves
        breath = drift(0.8) * 0.12 * (1 - cup), below = (1 - clasp) * 20;
      hand.visible = second.visible = true;
      hand.curl(mix(grips.lower, grips.cup.curl, cup));
      hand.wrist(caseGrip.tilt + arm.pitch, arm.sway, arm.roll);
      hand.rotation.set(0, degToRad(arm.yaw), degToRad(arm.pitch), 'YXZ');
      hand.position.fromArray(caseGrip.seat).add(out.set(0, MIDDLE - low - below + breath, 0));
      second.curl(grips.upper.curl);
      second.wrist(upperArm.bend, upperArm.sway);
      second.quaternion.copy(upperArm.forearm);
      second.position.copy(upperArm.wrist).add(out.set(-(1 - clasp) * 8, MIDDLE + high + (1 - clasp) * 22 + state.lift * 20 - breath, 0));
      inside.rig.position.set(0, MIDDLE + 0.3 + burst * 0.9 - below, 0);
      inside.pose(burst, alive, calm.matches);
    }
    const { clear, adrift, box } = state;
    if (clear > 0) for (const thing of [hand, inside.rig]) thing.position.y -= clear * 28;
    if (clear === 1) hand.visible = second.visible = inside.rig.visible = false;
    if (water) water.root.position.y = MIDDLE - clear * 28;
    water?.pose(clear < 1 ? state.water : 0);
    // The first drawing of the water sets it up on the graphics card and takes a moment, so it is done early, too small to see, while nobody is scrolling.
    const prime = priming > 0 && !flowing && arrive === 0 && !water.root.visible; // not during the opening's flight: the case is hidden then, and its lamps with it
    if (prime) { priming--; water.root.visible = true; }
    water?.root.scale.setScalar(prime ? 1e-4 : 1);
    finale?.pose(state, alive, drift);
    // The change of scene before the last one. Halfway through, the numbers jump, so by then nothing may be left to see.
    if (state.bye > 0) {
      for (const thing of [hand, second, product.root, ...(finale ? [finale.group] : [])]) thing.position.y -= state.bye * 32;
      if (state.bye === 1) for (const thing of [hand, second, product.root, bust, lead, inside.rig, ...(water ? [water.root] : [])]) thing.visible = false;
    }
    for (const m of bronzes) m.roughness = lerp(1, 0.55, state.wet);
    // The light breathes a little, as charging lights do.
    const lit = charge * (0.92 + 0.08 * drift(1.6));
    const ring = lerp(lerp(1.6, 0.05, state.out), 3.4, lit), wake = state.wake * (0.92 + 0.08 * drift(1.6));
    product.glow.emissiveIntensity = lerp(ring, 0.05, adrift * (1 - box)); // in the capsule scene only the buds shine
    product.sparks.emissiveIntensity = lerp(ring, 3.4, wake);
    product.glow.color.set('#86e000').multiplyScalar(1 - 0.92 * adrift * (1 - box));
    for (const m of product.awake) m.emissiveIntensity = 0.2 * wake;
    for (const aura of auras) aura.material.opacity = 0.62 * wake;
    lamps[0].intensity = 62 * lit;
    lamps[1].intensity = 3.4 * lit + 9 * wake;
    halo.material.opacity = 0.7 * lit;

    // The camera drifts round and closes in. That drift is what reads as depth.
    const t = story.time(), near = smoothstep(t, 0.5, 1.5);
    const aim = AIR + lerp(3.6, 4.9, near) + (beside ? 0 : state.bust * 3.4), distance = lerp(lerp(lerp(47, 39, near), 49, state.bust), 40, close);
    const pitch = degToRad(lerp(lerp(6, 9, near), 4, macro) + state.cup * 7 * (1 - adrift) - adrift * 5 + box * 12), yaw = degToRad(lerp(lerp(-12, 5, smoothstep(t, 0, 2)), -9, macro) + state.cup * 8 - state.orbit * 30 + adrift * (14 + state.hands * 9));
    // What it looks at: the middle of the scene, or in scene 4 the bud itself.
    look.set(0, aim, 0);
    if (macro > 0) look.lerp(budAt, macro);
    if (state.admire > 0) look.lerp(spot.set(0, AIR + PERCH + size.y * 0.36, 0), Math.min(1, state.admire + state.settle));
    look.y -= smoothstep(hop, 0, 1) * 2.9; // room for the fist under the case
    look.lerp(spot.set(0, MIDDLE, 0), stow);
    look.y -= state.cup * 1.2;
    // The capsule scene uses the whole width, so the picture moves back to the middle and the words sit under the arm.
    look.y += adrift * (1 - box) * (beside ? -2 : 1.5);
    look.x += adrift * (1 - box) * (beside ? 8.6 : 0);
    look.y += state.offer * (beside ? 1.1 : -3); // on a tall screen the finishes take the bottom of the picture
    if (!beside) { look.x += macro * 1.7; look.y += macro * 1.5; } // tall screens: the bud sits left of the middle, so its labels fit
    const far = lerp(lerp(distance, beside ? 21 : 22, macro), beside ? 27 : 31, state.admire * (1 - stow)) - state.cup * (beside ? 8 : 4) + adrift * (1 - box) * (beside ? 15 : 22) + box * (beside ? 6 : 10) - state.offer * (beside ? 9 : -2);
    camera.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(far).add(look);
    // Noise you can see: the picture trembles with the street, and then it does not.
    const loud = calm.matches ? 0 : street ** 2 * 0.075;
    camera.position.add(shake.set(Math.sin(alive * 61) + Math.sin(alive * 97), Math.sin(alive * 73) + Math.sin(alive * 113), 0).multiplyScalar(loud));
    camera.lookAt(look.x + shake.x * 0.4, look.y + shake.y * 0.4, look.z);
    aimLight(spot.set(0, AIR, 0).lerp(look, macro), lerp(26, 13, macro));
    lookAcross(yaw * 2.2 + shake.x * 0.12, (pitch - 0.13) * 3 + shake.y * 0.12);
    hand_over();
  }

  // Runs the whole story and lists every moment where one thing is inside another, in cm. Should return [].
  function findClashes(from = 0.4, to = 2, step = 0.02) {
    const around = (part) => ({ part, inside: wrap(pointsOf(part, part, 17), 110) });
    const things = { base: around(product.shell[0]), lid: around(product.shell[1]), 'left bud': around(product.left), 'right bud': around(product.right) };
    const parts = Object.fromEntries(Object.entries(inside.pieces).map(([name, { group }]) => [name, around(group)]));
    const deepest = (points, inside) => points.reduce((most, p) => Math.max(most, inside(p)), -Infinity);
    const found = [], local = new THREE.Matrix4();
    for (let t = from; t <= to + 1e-6; t += step) {
      story.time(t);
      pose();
      scene.updateMatrixWorld(true);
      const skins = [['holder', hand], ['helper', second]].filter(([, h]) => h.visible)
        .map(([who, h]) => [who, h.patches.map((patch) => [patch, h.points(patch, 3)])]);
      const note = (depth, a, b) => { if (depth > 0.03) found.push(`${t.toFixed(2)} ${a} in ${b}: ${depth.toFixed(2)}`); };
      const there = Object.entries({ ...(state.stow < 1 && things), ...(state.clasp > 0 && state.clear === 0 && parts) });
      for (const [name, { part, inside }] of there) {
        if (!part.visible) continue;
        local.copy(part.matrixWorld).invert();
        for (const [who, patches] of skins) for (const [patch, points] of patches) {
          note(deepest(points.map((p) => p.clone().applyMatrix4(local)), inside), `${who} ${patch}`, name);
        }
      }
      if (skins.length < 2) continue;
      const [[, holder], [, helper]] = skins;
      for (const [theirs, points] of holder) {
        const inside = wrap(points, 90);
        for (const [mine, skin] of helper) note(deepest(skin, inside), `helper ${mine}`, `holder ${theirs}`);
      }
    }
    return found;
  }

  let dirty = true;
  // How sharp the picture is, and how sharp things are behind glass, which costs the most. A slow graphics chip starts lower
  // on this list and moves further down it while it cannot keep up. Most laptops have a slow one. The words stay sharp.
  const QUALITY = [[1, 1], [1, 0.5], [0.85, 0.5], [0.7, 0.4], [0.55, 0.3]];
  let quality = lite ? 1 : 0;
  function resize() {
    const w = innerWidth, h = innerHeight;
    beside = w / h > 1.15;
    document.documentElement.dataset.layout = beside ? 'beside' : 'above';
    renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.5 : 2) * QUALITY[quality][0]);
    renderer.transmissionResolutionScale = QUALITY[quality][1];
    renderer.shadowMap.autoUpdate = quality < 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Leave room for the words: beside the product on wide screens, above it on tall ones.
    if (beside) camera.setViewOffset(w, h, -w * 0.19, 0, w, h);
    else camera.setViewOffset(w, h, 0, -h * 0.13, w, h);
    camera.zoom = beside ? 1 : Math.min(1, (w / h) * 1.15 + 0.08);
    camera.updateProjectionMatrix();
    dirty = true;
  }

  // The graphics card can drop a page and hand it back: after a driver update, waking from sleep, or when it is overworked.
  // three.js then uploads every picture again, but the reflections were only ever drawn on the card. They would come back
  // empty, and all the bronze and chrome would be black. So they are drawn again.
  canvas.addEventListener('webglcontextrestored', () => {
    const map = reflect();
    for (const m of [...product.metals, ...(water ? [water.material] : [])]) m.envMap = map;
    dirty = true;
  });
  // For the sound: what the visitor is looking through, and where each thing that makes a noise is.
  const seen = { camera, where(name, target) {
    if (name === 'case') return target.copy(product.root.position);
    if (name === 'lid') return product.lid.getWorldPosition(target);
    if (name === 'helper') return target.copy(second.position);
    if (name === 'ear') return target.copy(state.turn > 0.5 ? budAt : EAR);
    if (name === 'plug') return target.copy(lead.position);
    if (name === 'leftTip' || name === 'rightTip') return target.copy(product.root.position).add(shake.set(name === 'leftTip' ? -12 : 12, 0, 0)); // further apart than they are, to be heard as two
    if (name in inside.pieces) return inside.pieces[name].group.localToWorld(target.copy(inside.pieces[name].middle));
    target.copy(inside.rig.position);
    if (name === 'above') target.y += 30;
    if (name === 'under') target.add(shake.set(0, -12, 4));
    return target;
  } };
  let spun = false;   // has the visitor found out that the case can be turned?
  let marked = false; // whether the microphone labels were on screen in the last frame
  let night = dark ? 1 : 0, nightGoal = night, shown = -1, scene_ = -1, last = performance.now();

  const wanted = () => {
    // While the intro is up the page cannot scroll, so there is no distance to divide by.
    const span = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const t = clamp(scrollY / span, 0, 1) * story.duration();
    if (!calm.matches) return t;
    let end = 0;
    return (scenes.find(({ length = 1 }) => t < (end += length)) ?? scenes.at(-1)).rest; // reduced motion: resting poses only, no travel
  };

  let startQuality = 0, easy = 0, retries = 3, took = 0, counted = 0, odd = false, flowing = false;
  function frame(now) {
    const target = wanted(), moving = dirty || shown < 0 || Math.abs(target - shown) > 0.0004 || night !== nightGoal;
    // Never more than about 70 pictures a second, whatever the screen can do, and 25 when only the hands are breathing.
    if (now - last < (moving ? 13 : 40)) return;
    if (moving && flowing && now - last < 250) { // only while it is really scrolling, not the first picture after a rest
      took += now - last;
      if (++counted === 20) {
        if (took > 20 * 26 && quality < QUALITY.length - 1) { quality++; easy = 0; resize(); }
        else if (took < 20 * 18 && quality > startQuality && ++easy === 8 && retries-- > 0) { quality--; easy = 0; resize(); } // something else was busy, and is not any more
        took = counted = 0;
      }
    }
    flowing = moving;
    if (quality > 0) renderer.shadowMap.needsUpdate = odd = !odd; // shadows every second picture
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    // Eases towards the scroll position at the same speed on 60 Hz and 144 Hz screens.
    let next = shown < 0 || calm.matches ? target : lerp(shown, target, 1 - Math.exp(-7 * dt));
    if (Math.abs(target - next) < 0.0004) next = target;
    night = calm.matches || Math.abs(nightGoal - night) < 0.004 ? nightGoal : lerp(night, nightGoal, 1 - Math.exp(-5 * dt));
    if (night !== nightGoal) dirty = true;
    alive = now / 1000;
    if (flight) arrive = Math.max(0, 1 - (now - flight.began) / 1500);
    // The case keeps turning by itself, and a push fades back to that. While someone holds it, it goes where they pull.
    if (state.toss === 0) Object.assign(whirl, { angle: 0, speed: 0.7, held: false }); // it always lands facing the visitor
    else if (state.settle > 0) Object.assign(whirl, { angle: Math.atan2(Math.sin(whirl.angle), Math.cos(whirl.angle)), speed: 0.7, held: false }); // the short way back to the front
    else if (!whirl.held) {
      whirl.speed = lerp(whirl.speed, calm.matches ? 0 : 0.7, 1 - Math.exp(-1.1 * dt));
      whirl.angle = (whirl.angle + whirl.speed * dt) % (Math.PI * 2);
      if (Math.abs(whirl.speed) > 0.01) dirty = true;
    }
    if (next === shown && !dirty && calm.matches) return; // with reduced motion nothing drifts, so draw nothing
    shown = next;
    dirty = night !== nightGoal;
    story.time(shown);
    light(night);
    pose();
    const room = state.hush > 0.4 || state.out > 0.5 || state.dusk > 0.5 ? 'dark' : 'lit';
    if (document.documentElement.dataset.room !== room) document.documentElement.dataset.room = room;
    const hold = state.toss < 1 || state.settle > 0 ? 'no' : whirl.held ? 'held' : 'ready';
    if (document.documentElement.dataset.grab !== hold) document.documentElement.dataset.grab = hold;
    onMove(shown, state, Object.assign(seen, { night, spin: whirl.speed, angle: whirl.angle }));
    const hint = hold === 'ready' && !spun ? 1 : 0;
    if (state.mics > 0 || state.names > 0 || hint || marked) {
      marked = state.mics > 0 || state.names > 0 || !!hint;
      camera.updateMatrixWorld();
      const mark = (i, on, left) => { spot.project(camera); onMark(i, (spot.x * 0.5 + 0.5) * innerWidth, (0.5 - spot.y * 0.5) * innerHeight, on, left); };
      lights.forEach((light, i) => { light.getWorldPosition(spot); mark(i, clamp(state.mics - i, 0, 1)); });
      // A part's name starts at its right edge, as the visitor sees it.
      Object.keys(partNames).forEach((name, i, all) => {
        const { group, middle } = inside.pieces[name], left = beside && LEFT.includes(name), room = beside || (name !== 'voice' && name !== 'contacts');
        group.localToWorld(spot.copy(middle)).addScaledVector(out.setFromMatrixColumn(camera.matrixWorld, 0), (left ? -1 : 1) * (EDGE[name] ?? 1.15));
        mark(lights.length + i, room ? clamp(state.names * all.length - i, 0, 1) : 0, left);
      });
      spot.copy(product.root.position).y -= size.y * 0.2;
      mark(lights.length + Object.keys(partNames).length, hint);
    }
    const now_ = scenes.findIndex(({ show }) => shown >= show[0] && shown < show[1]); // -1 = no words: something needs that side of the screen
    if (now_ !== scene_) onScene(scene_ = now_);
    if (state.shut < 1) renderer.render(scene, camera); // once it has shut there is nothing to draw
  }

  // Taking hold of the spinning case: drag it, or use the arrow keys. A finger moving up or down still scrolls the page.
  const grab = { x: 0, at: 0 };
  const events = {
    pointerdown(e) {
      if (state.toss < 1 || state.settle > 0 || e.button || e.target.closest?.('a, button')) return;
      spun = true;
      Object.assign(whirl, { held: true, speed: 0 });
      Object.assign(grab, { x: e.clientX, at: e.timeStamp });
      dirty = true;
    },
    pointermove(e) {
      if (!whirl.held) return;
      const moved = (e.clientX - grab.x) * 0.011, seconds = Math.max(0.004, (e.timeStamp - grab.at) / 1000);
      whirl.angle += moved;
      whirl.speed = lerp(whirl.speed, clamp(moved / seconds, -16, 16), 0.5); // let go while moving and it keeps that speed
      Object.assign(grab, { x: e.clientX, at: e.timeStamp });
      dirty = true;
    },
    pointerup(e) { if (whirl.held && e.timeStamp - grab.at > 90) whirl.speed = 0; whirl.held = false; }, // held still, then let go
    pointercancel() { whirl.held = false; },
    keydown(e) {
      const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!way || state.toss < 1 || state.settle > 0) return;
      if (calm.matches) whirl.angle += way * 0.35; else whirl.speed += way * 4;
      dirty = true;
    },
  };
  for (const [name, handle] of Object.entries(events)) addEventListener(name, handle);
  addEventListener('resize', resize);
  resize();
  light(night);
  pose();
  finale = buildFinale({ product, hand, second, grip: caseGrip, arm, upper: upperArm, upperCurl: grips.upper.curl });
  scene.add(finale.group);
  THREE.DefaultLoadingManager.onProgress = undefined; // the water loads later, and must not pull the opening's number back down
  // Draw everything once while the intro still covers it. The graphics card prepares each material the first time it is
  // drawn, and doing that in the middle of a scroll froze the page for a second. It has to be a moment with everything in
  // view, the glass included: things seen through glass are prepared separately. The size does not matter, so it is tiny.
  const gl = renderer.getContext(), done = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); // waits until the card has really finished
  const moments = [0.3, 1.52, 1.9, 2.5, 2.95, 3.8, 5.5, 6.9, 8, 11.28, 12.8, 14];
  const ready = async (t, n) => {
    story.time(t);
    pose();
    light(n);
    await renderer.compileAsync(scene, camera);
  };
  // Pictures go to the graphics card one at a time, unpacked beforehand. All at once, they held the page still for 1.5 seconds.
  const pictures = new Set();
  scene.traverse(({ material: m }) => { if (m) for (const v of [...Object.values(m), ...Object.values(m.uniforms ?? {}).map((u) => u.value)]) if (v?.isTexture && v.image?.decode) pictures.add(v); });
  for (const picture of pictures) {
    await picture.image.decode().catch(() => {});
    renderer.initTexture(picture);
    await new Promise(requestAnimationFrame);
  }
  // How fast is this chip? A picture at full size decides where it starts.
  await ready(0.3, night);
  // The first drawing of each thing sets up its shading and its shadow. So they are drawn one by one, with a breath in between.
  // Something that bends light stays in view all along, because things seen through it are set up separately.
  const tiny = () => { renderer.setPixelRatio(1); renderer.setSize(192, 108, false); };
  const introduce = async (lens) => {
    const things = [];
    scene.traverseVisible((m) => { if (m.isLight) m.layers.enable(1); else if (m.isMesh || m.isSprite) things.push(m); });
    camera.layers.set(1);
    lens.layers.enable(1);
    for (const thing of things) {
      thing.layers.enable(1);
      renderer.render(scene, camera);
      if (thing !== lens) thing.layers.disable(1);
      await new Promise(requestAnimationFrame);
    }
    lens.layers.disable(1);
    camera.layers.set(0);
  };
  tiny();
  await introduce(product.shell[0]);
  resize();
  for (let i = 0; i < 4 && quality < 3; i++) {
    renderer.render(scene, camera);
    done();
    const began = performance.now();
    renderer.render(scene, camera);
    done();
    const cost = performance.now() - began;
    if (cost < 25) break;
    quality++;
    resize();
  }
  tiny();
  // Things seen through water are set up separately too. The water itself comes later, so a drop stands in for it here.
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshPhysicalMaterial({ transmission: 1 }));
  drop.position.set(0, MIDDLE, 0);
  for (const [i, t] of moments.entries()) {
    await ready(t, night);
    if (t === 8) { scene.add(drop); await renderer.compileAsync(scene, camera); await introduce(drop); }
    renderer.render(scene, camera);
    done();
    onProgress(80 + Math.round((i + 1) / moments.length * 19));
  }
  scene.remove(drop);
  startQuality = quality;
  resize();
  light(night);
  if (scrollY < 40 && !calm.matches) arrive = 1;
  frame(performance.now());
  renderer.setAnimationLoop(frame);
  onProgress(100);
  // The water is the biggest file and only the last scenes need it, so it comes after the page is already in use.
  buildWater(lite ? `${import.meta.env.BASE_URL}models/splash-small.glb` : `${import.meta.env.BASE_URL}models/splash.glb`, product.metals[0].envMap).then(async (made) => {
    made.root.position.set(0, MIDDLE, 0);
    made.root.visible = true;
    await renderer.compileAsync(made.root, camera, scene);
    // The surfaces go to the graphics card one at a time, in a plain colour and one dot big, instead of all when the water appears.
    const plain = new THREE.MeshBasicMaterial(), dot = new THREE.WebGLRenderTarget(1, 1);
    for (const { mesh } of made.frames) {
      const own = mesh.material;
      Object.assign(mesh, { material: plain, visible: true });
      renderer.setRenderTarget(dot);
      renderer.render(mesh, camera);
      renderer.setRenderTarget(null);
      Object.assign(mesh, { material: own, visible: false });
      await new Promise(requestAnimationFrame);
    }
    dot.dispose();
    scene.add(made.root);
    water = made;
    priming = 2;
  }).catch(console.error); // without it the scene still works, dry

  if (import.meta.env.DEV) window.stage = { findClashes, arm, grips, THREE, renderer, scene, camera, get quality() { return quality; }, product, hand, second, bust, pressArm, whirl, lead, inside, get water() { return water; }, state, story, pose, setNight: light };

  return {
    // The opening is over. Takes the picture of the case, and the middle and width of the case in it, in pixels.
    // False when there is nothing to fly to: the page was reloaded further down, or motion is not wanted.
    land(picture, x, y, width) {
      if (arrive !== 1 || story.time() > 0.05) return false;
      flight = { picture, x, y, width, began: performance.now() };
      return true;
    },
    paint(whose, i) {
      const [r, g, b] = tint(i);
      gsap.to(coats[whose], { r, g, b, coat: i ? 1 : 0, duration: calm.matches ? 0 : 0.5, ease: 'power2.out', overwrite: true, onUpdate() { product.paint(whose, coats[whose]); dirty = true; } });
    },
    skip() { shown = -1; }, // the page has jumped: go straight there instead of flying through everything in between
    setDark(on) { nightGoal = on ? 1 : 0; dirty = true; },
    destroy() {
      renderer.setAnimationLoop(null);
      removeEventListener('resize', resize);
      for (const [name, handle] of Object.entries(events)) removeEventListener(name, handle);
      renderer.dispose();
    },
  };
}
