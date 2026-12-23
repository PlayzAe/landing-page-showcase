import assert from 'node:assert/strict';
import { scenes } from './scenes.js';
import { buildStory, fallHeight, start } from './story.js';

assert.ok(Math.abs(fallHeight(0) - 1) < 1e-6, 'the fall must start high up');
assert.ok(Math.abs(fallHeight(1)) < 1e-6, 'the fall must end in the palm');

const state = start();
const story = buildStory(state);
assert.ok(Math.abs(story.duration() - scenes.reduce((sum, { length = 1 }) => sum + length, 0)) < 1e-9, 'the scenes and the timeline have different lengths');
for (let i = 0; i <= story.duration() * 200; i++) {
  story.time(i / 200);
  if (state.bye === 1) continue; // nothing is on show
  const h = fallHeight(state.drop);
  assert.ok(Number.isFinite(h) && h >= -1e-6, `the case sinks through the palm at ${i / 200}`);
  const undoing = i > 800;
  if (state.buds > 0.02) assert.ok(state.lid > 0.75, `a bud hits the lid at ${i / 200}`);
  if (state.helper > 0.02) assert.ok(state.thumb === 1, `the second hand arrives before the case is held at ${i / 200}`);
  if (state.pinky > 0.05) assert.ok(state.drop > 0.97, `the fingers close before the case has arrived at ${i / 200}`);
  if (state.lid > 0.02) assert.ok(state.relax === 1, `the lid opens into the fingers at ${i / 200}`);
  if (state.lid > 0.02) assert.ok(state.flick === 1, `the lid opens before the flick at ${i / 200}`);
  if (state.finger > 0) assert.ok(state.leave === 1, `the hand is in two places at ${i / 200}`);
  if (state.press > 0) assert.ok(state.finger === 1 || state.press === 1, `the bud goes in before the finger is there at ${i / 200}`);
  if (state.hush > 0 && i <= 600) assert.ok(state.press === 1 && state.street === 0, `it goes quiet before the bud is in at ${i / 200}`);
  if (state.turn > 0) assert.ok(state.finger === 0, `the head turns with the finger still at its ear at ${i / 200}`);
  if (state.mics > 0 && !undoing) assert.ok(state.turn === 1 && state.macro > 0.95, `the microphones light up before anyone can see them at ${i / 200}`);
  if (state.sink > 0) assert.ok(state.unplug === 1 && Math.abs(state.turn - 0.5) < 1e-6, `the head goes with the buds still in its ears at ${i / 200}`);
  if (undoing && i < 2600 && state.buds < 0.98 && state.toss === 0 && state.lid > 0) assert.ok(state.home === 1 && state.leave < 1e-3, `the buds dock before the case is there at ${i / 200}`);
  if (undoing && state.lid < 0.98) assert.ok(state.buds < 1e-3, `the lid shuts on a bud at ${i / 200}`);
  if (state.toss > 0) assert.ok(state.lid === 0 && state.relax === 0, `the case is thrown open at ${i / 200}`);
  if (state.hop > 0) assert.ok(state.settle === 1 && state.torch === 1 && state.toss === 1, `the case jumps before the cable is there at ${i / 200}`);
  if (state.charge > 0 && i <= 1400) assert.ok(state.hop === 1 && state.out === 1, `it charges before it is plugged in at ${i / 200}`);
  if (state.clasp > 0) assert.ok(state.stow === 1, `the hands are still holding the torch at ${i / 200}`);
  if (state.burst > 0) assert.ok(state.clasp === 1 && state.part > 0, `it comes apart inside closed hands at ${i / 200}`);
  if (state.water > 0) assert.ok(state.cup === 1 && state.lift === 1 && state.burst === 0, `the water was simulated for one closed bud over a cupped hand, not for ${i / 200}`);
  if (state.adrift > 0) assert.equal(state.clear, 1, `the case floats in while the wet hand is still there at ${i / 200}`);
  if (state.box > 0) assert.ok(state.hands === 0 && state.touch === 1, `the box comes while the hands still reach at ${i / 200}`);
  if (state.wake > 0) assert.equal(state.touch, 1, `the buds wake up before both fingers are there at ${i / 200}`);
  if (state.shut > 0) assert.equal(state.lid, 0, `the picture shuts before the case at ${i / 200}`);
  if (state.cover > 0) assert.equal(state.pack, 1, `the lid closes before the case is in at ${i / 200}`);
  if (state.lift > 0.02) assert.ok(state.burst < 0.1, `the upper hand leaves while parts are in the air at ${i / 200}`);
}
story.time(0);
for (const [key, value] of Object.entries(start())) assert.equal(state[key], value, `${key} is not restored at the top`);
console.log('story ok');
