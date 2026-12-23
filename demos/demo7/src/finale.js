import * as THREE from 'three';

// Scene 9, the capsule: the lights are out, the case drifts in weightless from far down the hall, and two bronze hands reach
// for it from either side, as in Michelangelo's Creation of Adam. Both touch it at once, and the buds inside it wake up.
// Scene 10, the box: it sinks from where it floats into its box, and the other hand closes the lid.
const { lerp, clamp, degToRad } = THREE.MathUtils;
const FLAT = { thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0 };
// One hand points. The other hangs a little looser, but both arrive together.
const GIVING = { thumb: 0.34, index: 0.03, middle: 0.3, ring: 0.42, pinky: 0.5 }, WAITING = { thumb: 0.24, index: 0.05, middle: 0.26, ring: 0.36, pinky: 0.4 };
const DESK = 31, FLOAT = 36.4; // how high the box is held and the case floats, cm

export function buildFinale({ product, hand, second, grip, arm, upper, upperCurl }) {
  // The box, out of the earbuds' own model: base and lid, standing on y = 0.
  const carton = { base: new THREE.Group(), lid: new THREE.Group() }, box = product.root.getObjectByName('box');
  product.root.updateMatrixWorld(true);
  const back = product.root.matrixWorld.clone().invert();
  box.visible = true;
  for (const m of [...box.children].flatMap((n) => (n.isMesh ? [n] : n.children))) {
    const at = back.clone().multiply(m.matrixWorld).premultiply(new THREE.Matrix4().makeTranslation(-4, 2.4, 9.7));
    m.removeFromParent();
    at.decompose(m.position, m.quaternion, m.scale);
    m.castShadow = m.receiveShadow = true;
    carton[/lid/.test(m.name) ? 'lid' : 'base'].add(m);
  }

  // How high a flat hand reaches under the box, and how low the other one hangs over the lid: so they touch it and no more.
  const holding = () => { hand.wrist(grip.tilt + arm.pitch, arm.sway, arm.roll); hand.rotation.set(0, degToRad(arm.yaw), degToRad(arm.pitch), 'YXZ'); };
  const covering = () => { second.curl(upperCurl); second.wrist(upper.bend, upper.sway); second.quaternion.copy(upper.forearm); };
  const heights = (h) => { h.updateMatrixWorld(true); return h.patches.flatMap((p) => h.points(p, 1)).filter((p) => Math.abs(p.x) < 6.1 && Math.abs(p.z) < 4.6).map((p) => p.y); };
  hand.curl(FLAT); holding(); hand.position.fromArray(grip.seat);
  const top = Math.max(...heights(hand));
  covering(); second.position.copy(upper.wrist);
  const bottom = Math.min(...heights(second));

  // The two reaching arms: palms down, thumbs towards the visitor, forearms falling away to the sides. Where is the very tip?
  const reaching = {
    right() { hand.curl(GIVING); hand.wrist(-6, 0); hand.rotation.set(degToRad(180 - 24), 0, degToRad(-13), 'ZXY'); },
    left() { second.curl(WAITING); second.wrist(3, 0); second.rotation.set(degToRad(180 - 30), 0, degToRad(12), 'ZXY'); },
  };
  const tipOf = (h, way) => { h.position.set(0, 0, 0); h.updateMatrixWorld(true); return h.points('index', 1).reduce((far, p) => (p.x * way > far.x * way ? p : far)).clone(); };
  reaching.right(); const giving = tipOf(hand, -1);
  reaching.left(); const waiting = tipOf(second, 1);

  const group = new THREE.Group();
  group.add(carton.base, carton.lid);

  function pose({ adrift, hands, touch, box: shown, pack, cover, bye }, alive, drift) {
    group.visible = bye < 1;
    carton.base.visible = shown > 0;
    carton.lid.visible = shown > 0 && cover > 0;
    if (adrift === 0) return;
    for (const part of [product.root, product.base, product.lid, product.left, product.right]) part.visible = true;

    // The case tumbles slowly, whether anyone scrolls or not, and comes to rest facing the visitor as the finger arrives.
    const far = 1 - adrift, loose = 1 - clamp(touch * 1.15, 0, 1);
    product.root.scale.setScalar(clamp(adrift * 5, 0.001, 1)); // out of the dark, not out of nowhere
    const y = FLOAT + drift(0.5) * 0.35 * loose;
    product.root.position.set(far * -14, y + far * 9, -far * 210);
    product.root.rotation.set((Math.sin(alive * 0.31) * 0.34 + far * 4) * loose, (Math.sin(alive * 0.23) * 0.55 + far * 7) * loose, (Math.sin(alive * 0.27 + 1) * 0.22 + far * 2.4) * loose, 'YXZ');

    hand.visible = second.visible = hands > 0;
    if (hands > 0) {
      const away = 1 - hands;
      reaching.right();
      hand.position.set(3.24 + (1 - touch) * 2.7 + away * 34, FLOAT + 0.5 - away * 10 + drift(0.7) * 0.12 * loose, 0.2).sub(giving);
      reaching.left();
      second.position.set(-3.24 - (1 - touch) * 2.7 - away * 34, FLOAT + 0.35 - away * 13 + drift(0.6, 2) * 0.14 * loose, 0.2).sub(waiting);
    }

    if (shown > 0) {
      const down = 1 - shown, desk = DESK - down * 24;
      hand.visible = true;
      second.visible = cover > 0;
      hand.curl(FLAT); holding();
      hand.position.fromArray(grip.seat).y += desk - top - 0.03;
      carton.base.position.set(0, desk, 0);
      // It lies down on its back, its light looking up.
      product.root.rotation.set(-Math.PI / 2 * pack, 0, 0);
      product.root.position.set(0, lerp(FLOAT, desk + 1.78, pack), 0);
      const lid = desk + 2.4 + (1 - cover) * 21;
      carton.lid.position.set(0, lid - 2.4, 0);
      covering();
      second.position.copy(upper.wrist).y += lid + 1.6 - bottom + 0.03;
    }
  }
  return { group, pose };
}
