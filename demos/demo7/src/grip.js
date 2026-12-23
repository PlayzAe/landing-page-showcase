// How far each finger is closed, from 0 (straight) to 1 (fist), for the poses the hands use.
// A resting hand is never flat: every finger curls a little more than the one before it.
export const open = { thumb: 0.05, index: 0.07, middle: 0.1, ring: 0.15, pinky: 0.2 };
export const point = { thumb: 0.55, index: 0.03, middle: 0.74, ring: 0.82, pinky: 0.86 };

// Holding the charging cable upright in a fist, like a torch. Found by tools/find-torch.js: the cable runs through the
// hand at `through`, leaning by `lean` degrees against the hand's own width. `finger` is the way the knuckles face.
export const torch = {
  curl: { thumb: 0.2, index: 0.838, middle: 0.83, ring: 0.775, pinky: 0.766 },
  through: [-6.5, 3, 0], lean: [-12, 8], top: 6.05,
  finger: [0.4, 0, -0.92], elbow: [-0.46, -0.6, 0.66],
};

// Two hands and one bud. The lower one is the hand that held the case, open. The upper one comes in over it, palm down.
export const lower = { thumb: 0.12, index: 0.16, middle: 0.18, ring: 0.21, pinky: 0.26 };
export const upper = {
  curl: { thumb: 0.14, index: 0.14, middle: 0.17, ring: 0.21, pinky: 0.27 },
  yaw: 62, pitch: 4, roll: 0, elbow: [-0.62, 0.42, 0.66], palm: [-7.6, 0, 0.4],
};
export const apart = { low: [2.4, 11.3], high: [7.6, 12.7] }; // how far each palm is from the bud, before and after they pull, cm

// Scene 8: the same hand, a little cupped and nearer to the bud. The water in public/models/splash was simulated against
// exactly this pose (tools/water), so if it changes, the water has to be made again.
export const cup = { low: 4.4, curl: { thumb: 0.3, index: 0.36, middle: 0.38, ring: 0.4, pinky: 0.44 } };

// Balancing the case on one fingertip: the finger straight up, the palm half towards the visitor, the arm from below.
export const balance = {
  curl: { thumb: 0.62, index: 0, middle: 0.8, ring: 0.88, pinky: 0.92 },
  finger: [-0.04, 1, -0.05], palm: [-0.62, 0, 0.78], elbow: [0.26, -0.95, 0.16],
};

// Pressing the bud into the ear with one fingertip. `finger` and `palm` are the ways they face, `elbow` is where the arm
// comes from: low on the right, as if it were the visitor's own.
export const press = {
  curl: { thumb: 0.5, index: 0.1, middle: 0.62, ring: 0.74, pinky: 0.8 },
  finger: [-0.36, 0.3, -0.88], palm: [-0.62, -0.78, 0], elbow: [0.5, -0.62, 0.6],
};

// The flick, as three poses: hanging loose, index finger loaded against the thumb, and let go.
export const idle = { thumb: 0.16, index: 0.24, middle: 0.32, ring: 0.4, pinky: 0.46 };
export const cocked = { thumb: 0.279, index: 0.76, middle: 0.46, ring: 0.55, pinky: 0.6 };
export const released = { thumb: 0.2, index: 0.03, middle: 0.4, ring: 0.5, pinky: 0.56 };

// Where the flicking hand is when it flicks: palm down, reaching over from the left. Found by tools/find-flick.js.
// Only the straightened fingertip touches the lid. Everything else stays at least 6 mm from the case and the other hand.
export const flickGrip = {
  yaw: 25, pitch: -30, roll: 0,   // which way the hand points, in degrees
  seat: [-13.62, 12.63, 4.93],    // the wrist, in cm from the middle of the case's underside
  elbow: [-0.95, -0.34, 0.14],    // which way the elbow lies from the wrist. The wrist's bend follows from this
};

// Holding the case, seen as if the arm were the visitor's own. Measured against the real shell, not judged by eye:
// tools/find-grip.js tries many places on the palm and prints these numbers. Run it again if the case or hand changes.
export const caseGrip = {
  yaw: -90,               // the arm points straight away from the visitor
  tilt: 4,                // degrees the palm leans up at the fingers
  seat: [0.5, -2.51, 7.5], // the wrist, in cm from the middle of the case's underside
  hold: { thumb: 0.406, index: 0.541, middle: 0.541, ring: 0.469, pinky: 0.438 },
  // The same grip once the fingers have made way for the lid, which swings back into the space behind the case.
  lidOpen: { thumb: 0.335, index: 0.355, middle: 0.378, ring: 0.305, pinky: 0.41 },
};
