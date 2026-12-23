import gsap from 'gsap';

// Every value the 3D scene needs, as plain numbers. Scrolling moves the timeline, the timeline
// changes these numbers, and stage.js poses the scene from them.
export const start = () => ({
  drop: 0,      // 0 = case above the hand, 1 = resting in the palm
  reach: 0,     // how far the hand has risen to meet the case
  dip: 0,       // how far it gives under the weight. Below 0 it jolts upwards
  pinky: 0, ring: 0, middle: 0, index: 0, thumb: 0, // each finger: 0 = open, 1 = touching the case
  relax: 0,     // 1 = the back fingers have made room for the lid
  helper: 0,    // the second hand: 0 = out of frame, 1 = in place in front of the lid
  cock: 0,      // 1 = its index finger is loaded behind the thumb
  flick: 0,     // 1 = the finger has snapped out straight
  recoil: 0,    // the little kick back up the arm after the flick
  lid: 0,       // 0 = shut, 1 = fully open
  buds: 0,      // 0 = docked, 1 = hanging in the air
  spin: 0,      // turns the buds make on the way up
  leave: 0,     // the hand and the case sinking out of view
  bust: 0,      // the bronze head: 0 = below the frame and turned away, 1 = in profile
  drift: 0,     // the left bud's way through the air to a spot just outside the ear
  street: 0,    // how loud the street is. The whole picture trembles with it
  finger: 0,    // the hand coming back: 0 = out of frame, 1 = fingertip on the bud
  press: 0,     // the push that seats it
  hush: 0,      // the room going dim and still
  close: 0,     // the camera moving in
  turn: 0,      // the head turning round: 0 = left ear to the visitor, 1 = right ear
  macro: 0,     // the camera going right up to the bud
  mics: 0,      // how many of the three microphones on this bud are lit
  unplug: 0,    // both buds sliding out of the ears
  sink: 0,      // the head going back down
  home: 0,      // the buds circling each other on the way back to the case
  toss: 0,      // the case in the air: 0 = leaving the palm, 1 = landing on the fingertip
  admire: 0,    // the camera moving in on the spinning case
  settle: 0,    // the spin coming to rest, facing the visitor
  out: 0,       // the lights in the room going out
  torch: 0,     // the other hand bringing the cable, held up like a torch: 0 = out of frame, 1 = waiting beside the case
  hop: 0,       // the case jumping from the fingertip onto the plug
  charge: 0,    // the green light coming up
  stow: 0,      // the torch and the case sinking out of view
  clasp: 0,     // one hand bringing a bud up, the other coming in over it
  part: 0,      // the hands pulling apart
  burst: 0,     // the bud coming apart between them
  names: 0,     // the names of the parts
  lift: 0,      // the upper hand going away again
  cup: 0,       // the hand cupping under the bud, and the camera coming in
  water: 0,     // seconds into the throw of water
  wet: 0,       // the bronze going glossy
  clear: 0,     // the wet hand and the bud sinking away
  adrift: 0,    // the case floating in from far away
  hands: 0,     // two hands reaching for it
  touch: 0,     // both of them touching it
  wake: 0,      // the buds inside lighting up
  dusk: 0,      // the museum at night, even for a visitor who came by day
  box: 0,       // a flat hand bringing up the open box
  pack: 0,      // the case lying down in it
  cover: 0,     // the other hand closing the lid
  bye: 0,       // everything sinking out of view, so the last scene can take its place
  offer: 0,     // the camera coming in on the case while its colours are picked
  shut: 0,      // the picture closing, like the case
  orbit: 0,     // the camera going round the water while it hangs in the air
});

/**
 * How high the case is during the fall.
 * t goes 0 -> 1 as the visitor scrolls. Return 1 for "high up" and 0 for "touching the palm".
 */
export function fallHeight(t) {
  // TODO(human): shape the fall. This straight line drops at one constant speed.
  return 1 - t;
}

// Lengths are in scenes: scene 1 fills 0-1, scene 2 fills 1-2.
export function buildStory(state) {
  const story = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } })
    .addLabel('catch', 0)
    .to(state, { drop: 1, duration: 0.36, ease: 'none' }, 0.06)
    .to(state, { reach: 1, duration: 0.24, ease: 'sine.out' }, 0.15)  // it sees the case coming and rises to meet it
    .to(state, { reach: 0, duration: 0.14, ease: 'sine.in' }, 0.42)   // then goes down with it, which softens the catch
    .to(state, { dip: 1, duration: 0.12, ease: 'power2.out' }, 0.42)
    .to(state, { dip: -0.12, duration: 0.17 }, 0.54)
    .to(state, { dip: 0, duration: 0.14 }, 0.71);
  // The fingers close one after another, from the little finger to the thumb. All at once looks like a machine.
  ['pinky', 'ring', 'middle', 'index', 'thumb'].forEach((finger, i) => {
    story.to(state, { [finger]: 1, duration: 0.16, ease: 'sine.out' }, 0.42 + i * 0.022);
  });
  story
    .addLabel('flick', 1)
    .to(state, { helper: 1, duration: 0.34, ease: 'power2.out' }, 'flick+=0.04')
    .to(state, { cock: 1, duration: 0.16 }, 'flick+=0.27')
    .to(state, { relax: 1, duration: 0.12 }, 'flick+=0.4')
    .to(state, { flick: 1, duration: 0.035, ease: 'power3.in' }, 'flick+=0.53')
    .to(state, { recoil: 1, duration: 0.05, ease: 'power2.out' }, 'flick+=0.56')
    .to(state, { recoil: 0, duration: 0.16 }, 'flick+=0.61')
    .to(state, { lid: 1, duration: 0.13, ease: 'back.out(1.6)' }, 'flick+=0.565')
    .to(state, { dip: -0.6, duration: 0.05, ease: 'power2.out' }, 'flick+=0.575')
    .to(state, { dip: 0, duration: 0.16 }, 'flick+=0.625')
    .to(state, { buds: 1, spin: 1, duration: 0.3, ease: 'power2.out' }, 'flick+=0.7')
    .to(state, { helper: 0, duration: 0.24, ease: 'power1.in' }, 'flick+=0.61')
    .addLabel('quiet', 2)
    .to(state, { leave: 1, duration: 0.15, ease: 'power2.in' }, 'quiet+=0.04')
    .to(state, { bust: 1, duration: 0.34, ease: 'power2.out' }, 'quiet+=0.12')
    .to(state, { drift: 1, duration: 0.34 }, 'quiet+=0.12')
    .to(state, { street: 1, duration: 0.3, ease: 'power1.in' }, 'quiet+=0.2')
    .to(state, { finger: 1, duration: 0.2, ease: 'power2.out' }, 'quiet+=0.38')
    .to(state, { press: 1, duration: 0.035, ease: 'power2.in' }, 'quiet+=0.6')
    .to(state, { street: 0, duration: 0.004, ease: 'none' }, 'quiet+=0.636') // it seats, and the street is gone
    .to(state, { hush: 1, duration: 0.11, ease: 'power2.out' }, 'quiet+=0.64')
    .to(state, { finger: 0, duration: 0.2, ease: 'power1.in' }, 'quiet+=0.69')
    .to(state, { close: 1, duration: 0.62 }, 'quiet+=0.36')
    .addLabel('call', 3)
    .to(state, { turn: 1, duration: 0.36, ease: 'power2.inOut' }, 'call+=0.06')
    .to(state, { street: 0.5, duration: 0.24 }, 'call+=0.16')  // the street comes back while the ear is turned away
    .to(state, { macro: 1, duration: 0.34, ease: 'power2.inOut' }, 'call+=0.14')
    .to(state, { mics: 1, duration: 0.03, ease: 'none' }, 'call+=0.45')
    .to(state, { mics: 2, duration: 0.03, ease: 'none' }, 'call+=0.53')
    .to(state, { street: 0.36, duration: 0.03, ease: 'none' }, 'call+=0.45') // each microphone takes some of the street away
    .to(state, { street: 0.22, duration: 0.03, ease: 'none' }, 'call+=0.53')
    .to(state, { street: 0, duration: 0.03, ease: 'none' }, 'call+=0.61')
    .to(state, { mics: 3, duration: 0.03, ease: 'none' }, 'call+=0.61')
    .addLabel('back', 4)
    .to(state, { mics: 0, duration: 0.03, ease: 'none' }, 'back+=0.03')
    .to(state, { turn: 0.5, duration: 0.24, ease: 'power2.inOut' }, 'back+=0.05')   // round to face the visitor
    .to(state, { macro: 0, close: 0, duration: 0.24, ease: 'power2.inOut' }, 'back+=0.04')
    .to(state, { unplug: 1, duration: 0.08, ease: 'power2.out' }, 'back+=0.29')
    .to(state, { sink: 1, duration: 0.18, ease: 'power2.in' }, 'back+=0.37')
    .to(state, { hush: 0, duration: 0.18 }, 'back+=0.4')
    .to(state, { leave: 0, duration: 0.18, ease: 'power2.out' }, 'back+=0.53')      // the hand comes up with the open case
    .to(state, { home: 1, duration: 0.28 }, 'back+=0.44')
    .to(state, { buds: 0, spin: 0, duration: 0.15, ease: 'power2.in' }, 'back+=0.74')
    .to(state, { lid: 0, duration: 0.04, ease: 'power2.in' }, 'back+=0.91')
    .to(state, { dip: 0.45, duration: 0.035, ease: 'power2.out' }, 'back+=0.945')   // the snap runs down the arm
    .to(state, { dip: 0, duration: 0.08 }, 'back+=0.98')
    .to(state, { relax: 0, duration: 0.06 }, 'back+=0.96')
    .to(state, { dip: 0.8, duration: 0.07, ease: 'power1.inOut' }, 'back+=1.06')    // down first, then the throw
    .to(state, { dip: 0, duration: 0.04, ease: 'power2.in' }, 'back+=1.13')
    .to(state, { toss: 1, duration: 0.2, ease: 'none' }, 'back+=1.17')
    .to(state, { dip: 0.55, duration: 0.04, ease: 'power2.out' }, 'back+=1.37')     // the finger gives as the case lands
    .to(state, { dip: 0, duration: 0.09 }, 'back+=1.41')
    .to(state, { admire: 1, duration: 0.24 }, 'back+=1.3')
    .addLabel('charge', 5.7)
    .to(state, { settle: 1, duration: 0.2, ease: 'power2.out' }, 'charge+=0.03')
    .to(state, { out: 1, duration: 0.05, ease: 'power2.out' }, 'charge+=0.13')                 // somebody throws the breaker
    .to(state, { torch: 1, duration: 0.24, ease: 'power2.out' }, 'charge+=0.12')
    .to(state, { admire: 0.35, duration: 0.3 }, 'charge+=0.1')
    .to(state, { dip: 0.5, duration: 0.06 }, 'charge+=0.32')
    .to(state, { dip: 0, duration: 0.04, ease: 'power2.in' }, 'charge+=0.38')
    .to(state, { hop: 1, duration: 0.18, ease: 'none' }, 'charge+=0.41')
    .to(state, { dip: 0.4, duration: 0.03, ease: 'power2.out' }, 'charge+=0.59')
    .to(state, { dip: 0, duration: 0.09 }, 'charge+=0.62')
    .to(state, { charge: 1, duration: 0.24, ease: 'power2.inOut' }, 'charge+=0.68') // a moment of dark first
    .to(state, { admire: 0.8, duration: 0.42 }, 'charge+=0.62')
    .addLabel('inside', 7)
    .to(state, { charge: 0, duration: 0.1 }, 'inside+=0.03')
    .to(state, { out: 0, duration: 0.24 }, 'inside+=0.06')
    .to(state, { stow: 1, duration: 0.18, ease: 'power2.in' }, 'inside+=0.05')
    .to(state, { clasp: 1, duration: 0.2, ease: 'power2.out' }, 'inside+=0.24')
    .to(state, { part: 1, duration: 0.3, ease: 'power3.out' }, 'inside+=0.5')
    .to(state, { burst: 1, duration: 0.32, ease: 'power3.out' }, 'inside+=0.5')
    .to(state, { names: 1, duration: 0.12, ease: 'none' }, 'inside+=0.72')
    .to(state, { names: 0, duration: 0.06, ease: 'none' }, 'inside+=1.16')
    .to(state, { burst: 0, duration: 0.2, ease: 'power2.in' }, 'inside+=1.2')
    .to(state, { part: 0.55, duration: 0.2, ease: 'power2.inOut' }, 'inside+=1.2')
    .to(state, { lift: 1, duration: 0.16, ease: 'power2.in' }, 'inside+=1.38')
    // Scene 8. Fast until it hits, then almost still while the camera goes round it, then fast again.
    .addLabel('splash', 8.55)
    .to(state, { cup: 1, duration: 0.24, ease: 'power2.inOut' }, 'splash+=0.02')
    .to(state, { water: 0.05, duration: 0.12, ease: 'none' }, 'splash+=0.27')
    .to(state, { wet: 1, duration: 0.12, ease: 'none' }, 'splash+=0.37')
    .to(state, { water: 0.1, duration: 0.62, ease: 'none' }, 'splash+=0.39')
    .to(state, { orbit: 1, duration: 0.78, ease: 'power1.inOut' }, 'splash+=0.33')
    .to(state, { water: 0.29, duration: 0.4, ease: 'power1.in' }, 'splash+=1.01')
    // Scene 9. Darkness, a case that weighs nothing, two hands that touch it at the same moment. Then everything lights up.
    .addLabel('capsule', 10.05)
    .to(state, { clear: 1, duration: 0.16, ease: 'power2.in' }, 'capsule+=0.02')
    .to(state, { out: 0.62, dusk: 1, duration: 0.14, ease: 'power2.out' }, 'capsule+=0.12') // closing time, whatever the hour
    .to(state, { wet: 0, duration: 0.04, ease: 'none' }, 'capsule+=0.18')
    .to(state, { adrift: 1, duration: 0.5, ease: 'power2.out' }, 'capsule+=0.2')
    .to(state, { hands: 1, duration: 0.46, ease: 'power2.out' }, 'capsule+=0.42')
    .to(state, { touch: 1, duration: 0.14, ease: 'power1.in' }, 'capsule+=1.06')
    .to(state, { wake: 1, duration: 0.05, ease: 'power2.out' }, 'capsule+=1.2')
    .to(state, { out: 0, dusk: 0, duration: 0.12, ease: 'power1.inOut' }, 'capsule+=1.24')
    .to(state, { hands: 0, duration: 0.16, ease: 'power2.in' }, 'capsule+=1.4')
    .to(state, { wake: 0, duration: 0.12 }, 'capsule+=1.44')
    // Scene 10. Into the box.
    .addLabel('box', 11.65)
    .to(state, { box: 1, duration: 0.24, ease: 'power2.out' }, 'box+=0.01')
    .to(state, { pack: 1, duration: 0.24, ease: 'power2.inOut' }, 'box+=0.28')
    .to(state, { cover: 1, duration: 0.3, ease: 'power2.inOut' }, 'box+=0.54')
    .set({}, {}, 13.05);

  // Scene 11. The story comes round to where it began: a hand holding the open case, with the buds over it. Everything sinks
  // out of view, and while nothing is there to see, each number goes back to what it was at the end of scene 2. The ones that
  // move the camera travel there, the rest jump.
  story.time(1.98);
  const again = { ...state };
  story.time(0);
  for (const key of ['bye', 'dusk', 'out']) delete again[key];
  const travel = ['stow', 'cup', 'orbit', 'adrift', 'box', 'admire', 'settle', 'hop', 'close', 'bust'];
  const camera = Object.fromEntries(travel.map((key) => [key, again[key]])), jump = { ...again };
  for (const key of travel) delete jump[key];
  story.addLabel('yours', 13.05)
    .to(state, { bye: 1, duration: 0.18, ease: 'power2.in' }, 'yours+=0.02')
    .set(state, jump, 'yours+=0.21')
    .to(state, { ...camera, duration: 0.16 }, 'yours+=0.21')
    .to(state, { bye: 0, duration: 0.26, ease: 'power2.out' }, 'yours+=0.38')
    .to(state, { offer: 1, buds: 0.72, duration: 0.34 }, 'yours+=0.4') // the buds hang closer, so the whole product fits in one look
    .to(state, { spin: again.spin + 0.5, duration: 0.8, ease: 'none' }, 'yours+=0.6')
    // Closing time. The buds go home, the lid snaps shut, and the whole picture shuts with it.
    .addLabel('made', 14.85)
    .to(state, { buds: 0, duration: 0.2, ease: 'power2.in' }, 'made-=0.36')
    .to(state, { lid: 0, duration: 0.05, ease: 'power2.in' }, 'made-=0.13')
    .to(state, { shut: 1, duration: 0.2, ease: 'none' }, 'made-=0.08')
    .to(state, { out: 1, duration: 0.05 }, 'made-=0.08')
    .set({}, {}, 15.65);
  return story;
}
