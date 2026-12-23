// Scrolls the page by itself, at the pace of the sounds: quick where something hits, slow where there is something to read.
// Each line: up to this point in the story (in scenes), this many seconds.
export const tempo = [
  [0.42, 1.9], [1, 3.4], [1.53, 2.2], [1.7, 0.8], [2, 2.2],          // the fall and the catch, a look, the flick
  [2.6, 3.4], [2.66, 0.3], [3, 3.2], [3.44, 2.8], [3.64, 1.5], [4, 3.6], // the street, the press, the silence, the microphones
  [4.88, 3], [4.98, 0.4], [5.17, 0.8], [5.38, 0.75], [5.92, 5],      // home, the snap, the throw, the spin
  [6.1, 1], [6.3, 0.7], [7, 4.4], [7.48, 2.2], [7.8, 1.3], [8.2, 4.6], [8.55, 1.8], // the torch, the bud in pieces
  [8.82, 1.3], [8.94, 0.35], [9.56, 3.6], [10.05, 2.2],              // the water comes down, hangs, and runs off
  [10.25, 1.2], [10.9, 4.6], [11.11, 3.2], [11.25, 1.1], [11.42, 1.8], [11.67, 1.4], // dark, the case, the hands, the touch, the light
  [12.17, 2.4], [12.5, 1.5], [13.05, 5],                             // the box
  [13.26, 1.1], [13.62, 1.9], [14.46, 6.5], [14.7, 1.7], [14.95, 0.6], [15.65, 3], // the colours, and closing time
];

// Starts scrolling from where the page is. `stopped` is called when it reaches the end or the visitor takes over.
export function autoplay(length, stopped) {
  const page = document.documentElement, span = () => page.scrollHeight - innerHeight;
  let t = (scrollY / span()) * length, last = performance.now(), frame;
  if (t > length - 0.05) t = 0; // from the end it starts over
  const pace = (at) => { let from = 0; for (const [to, seconds] of tempo) { if (at < to) return (to - from) / seconds; from = to; } return 0.25; }; // scenes a second
  const stop = () => {
    cancelAnimationFrame(frame);
    for (const e of ['wheel', 'touchstart', 'keydown']) removeEventListener(e, stop);
    stopped();
  };
  const step = (now) => {
    t = Math.min(length, t + pace(t) * Math.min(0.1, (now - last) / 1000));
    last = now;
    scrollTo({ top: (t / length) * span(), behavior: 'instant' });
    if (t < length) frame = requestAnimationFrame(step); else stop();
  };
  for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, stop, { passive: true });
  frame = requestAnimationFrame(step);
  return stop;
}
