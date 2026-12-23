// What the page sounds like. Every file in public/audio is a real recording (see CREDITS.md there), nothing is made in code.
// Nothing plays until the visitor turns sound on. Best with headphones: each sound comes from where the thing is.
//
//   a sound -> its place around the listener -+-> world -> water -> master
//                                             +-> the echo of a real museum -> world
//   music   -> a speaker somewhere in the room, or straight into the ears once a bud is in
import * as THREE from 'three';

const { lerp, clamp, smoothstep } = THREE.MathUtils;

// One entry per moment. `at` is the point in the story, in scenes, when the picture shows the contact. `from` is the thing
// that makes the sound. `wet` is how much of the room answers.
export const cues = [
  { at: 0.1, file: 'whoosh', volume: 0.4, rate: 0.8, from: 'case' },             // the case falls
  { at: 0.42, file: 'catch', volume: 0.8, rate: 0.85, from: 'case', wet: 0.7 },  // it lands in the palm
  { at: 0.42, file: 'ring', volume: 0.1, rate: 0.5, from: 'case', wet: 0.9 },    // and the bronze answers
  { at: 1.1, file: 'whoosh', volume: 0.4, rate: 0.62, from: 'helper' },          // the second arm reaches in
  { at: 1.55, file: 'swish', volume: 0.35, rate: 1.5, from: 'lid' },
  { at: 1.563, file: 'tap', volume: 0.6, rate: 1.1, from: 'lid' },               // a fingertip hits the lid
  { at: 1.565, file: 'flick', volume: 0.95, from: 'lid', wet: 0.6 },             // and it flies open
  { at: 1.71, file: 'out', volume: 0.55, from: 'case' },                         // the buds leave the case
  { at: 2.634, file: 'tap', volume: 0.9, rate: 0.8, from: 'ear', wet: 0 },       // a fingertip presses the bud in
  { at: 2.635, file: 'seat', volume: 0.7, from: 'ear', wet: 0 },
  { at: 3.24, file: 'laugh1', volume: 0.4, wet: 0 },                             // a friend laughing on the phone, lost in the street
  { at: 3.66, file: 'laugh', volume: 0.85, wet: 0 },                             // the same laugh, with nothing else
  { at: 4.3, file: 'out', volume: 0.5, from: 'ear' },                            // both buds come out
  { at: 4.88, file: 'seat', volume: 0.4, rate: 1.25, from: 'case' },             // and drop into the case
  { at: 4.95, file: 'shut', volume: 0.95, from: 'case', wet: 0.75 },             // the lid snaps shut
  { at: 5.17, file: 'swish', volume: 0.55, rate: 0.8, from: 'case' },            // the throw
  { at: 5.37, file: 'catch', volume: 0.55, rate: 1.1, from: 'case', wet: 0.6 },  // caught on one finger
  { at: 5.37, file: 'ring', volume: 0.07, rate: 0.75, from: 'case', wet: 0.9 },
  { at: 5.83, file: 'breaker', volume: 0.9, wet: 1 },                            // somebody throws the lights
  { at: 6.11, file: 'swish', volume: 0.45, from: 'case' },                       // off the finger
  { at: 6.29, file: 'plug', volume: 1, from: 'plug', wet: 0.6 },                 // onto the plug
  { at: 6.4, file: 'buzz', volume: 0.7, from: 'plug', wet: 0.4 },                // the light comes on, and it answers like a phone does
  { at: 6.4, file: 'ring', volume: 0.3, rate: 1, after: 0.16, wet: 0.7 },
  { at: 6.4, file: 'ring', volume: 0.34, rate: 1.335, after: 0.3, wet: 0.8 },
  { at: 7.27, file: 'whoosh', volume: 0.45, rate: 0.7, from: 'bud' },            // two hands arrive with one bud
  { at: 7.502, file: 'parts', volume: 0.5, from: 'bud' },                        // it comes apart, each piece from its own place
  { at: 7.505, file: 'apart1', volume: 0.85, from: 'disc' },
  { at: 7.52, file: 'metal', volume: 0.5, rate: 1.2, from: 'board' },
  { at: 7.54, file: 'apart2', volume: 0.7, rate: 1.1, from: 'battery' },
  { at: 7.56, file: 'apart3', volume: 0.65, rate: 1.2, from: 'tip' },
  { at: 7.58, file: 'metal', volume: 0.35, rate: 1.6, from: 'antenna' },
  { at: 8.24, file: 'parts', volume: 0.4, rate: 1.25, from: 'bud' },             // and closes up again
  { at: 8.4, file: 'seat', volume: 0.6, rate: 1.1, from: 'bud', wet: 0.5 },
  { at: 8.83, file: 'swish', volume: 0.5, rate: 0.6, from: 'above' },            // the water on its way down
  { at: 8.899, file: 'dunk', volume: 0.75, from: 'bud', wet: 0.6 },              // it hits
  { at: 8.899, file: 'splash', volume: 1, wet: 0.7 },
  { at: 9.57, file: 'emerge', volume: 0.6, wet: 0.5 },                           // the head comes back up out of the water
  { at: 9.76, file: 'drip1', volume: 0.7, from: 'under', wet: 1 },
  { at: 9.84, file: 'drip2', volume: 0.6, from: 'under', wet: 1 },
  { at: 9.93, file: 'drip3', volume: 0.6, rate: 0.9, from: 'under', wet: 1 },
  { at: 10.2, file: 'breaker', volume: 0.55, rate: 0.9, wet: 1 },                // the lights go
  { at: 10.3, file: 'whoosh', volume: 0.35, rate: 0.45, from: 'case', wet: 1 },  // something coming, far down the hall
  { at: 11.25, file: 'tap', volume: 0.75, rate: 0.9, from: 'leftTip', wet: 0.6 },  // two fingertips, one in each ear
  { at: 11.25, file: 'tap', volume: 0.75, rate: 1.05, from: 'rightTip', wet: 0.6, after: 0.035 },
  { at: 11.25, file: 'bowl', volume: 0.95, rate: 0.75, after: 0.05, wet: 0.9 },   // and a singing bowl fills the hall
  { at: 11.25, file: 'ring', volume: 0.16, rate: 1.5, after: 0.12, wet: 1 },
  { at: 11.68, file: 'whoosh', volume: 0.4, rate: 0.75 },                        // the box arrives
  { at: 12.16, file: 'tap', volume: 0.6, rate: 0.75, from: 'case', wet: 0.6 },   // the case lies down in it
  { at: 12.28, file: 'slide', volume: 0.5, from: 'case', wet: 0.4 },             // the lid goes on
  { at: 12.485, file: 'closed', volume: 0.95, from: 'case', wet: 0.8 },
  { at: 13.09, file: 'whoosh', volume: 0.4, rate: 0.6 },                         // the box goes
  { at: 13.45, file: 'whoosh', volume: 0.35, rate: 0.75, from: 'case' },         // and the hand comes back with the case
  { at: 14.68, file: 'seat', volume: 0.55, rate: 1.1, from: 'case', wet: 0.5 },  // the buds go home
  { at: 14.76, file: 'shut', volume: 1, from: 'case', wet: 0.9 },                // the lid, and the picture with it
  { at: 14.8, file: 'tvoff', volume: 0.9, wet: 0.7 },
];

// Sounds that run all the time, turned up and down. `loop` is how long until they repeat, in seconds: see tools/sound/cut.py.
const beds = {
  hall: { loop: 24, to: 'world' }, day: { loop: 40, at: 'window', wet: 0.5 }, night: { loop: 40, at: 'window', wet: 0.5 },
  breeze: { loop: 30, at: 'window', wet: 0.6 }, rush: { file: 'breeze', loop: 30, at: 'case', rate: 1.7 }, steps: { loop: 22, at: 'walker', wet: 1 },
  street: { loop: 40, to: 'water' }, under: { loop: 14, to: 'master' }, hum: { loop: 4, at: 'plug', wet: 0.3 }, glass: { loop: 12, at: 'case', wet: 1 }, spinner: { loop: 7, at: 'orbit', wet: 0.25 },
};
const WINDOW = new THREE.Vector3(170, 60, -60); // cm. The windows are on the right, and so is everything outside them

export function createSound() {
  let audio, master, world, water, room, echo, music, on = false, opened = false, was = 0, reached = 0, pace = 0, wasTime = 0, speed = 0, nextDrip = 0, view, last = {};
  let set = { music: 0.8, effects: 0.8 }; // what the visitor chose. 0.8 is how it was mixed
  const share = (key) => set[key] / 0.8;
  const clips = new Map(), playing = {}, spot = new THREE.Vector3(), ahead = new THREE.Vector3(), up = new THREE.Vector3();
  const near = (param, value, slow = 0.08) => param.setTargetAtTime(value, audio.currentTime, slow);

  const load = async (file) => clips.set(file, await audio.decodeAudioData(await (await fetch(`${import.meta.env.BASE_URL}audio/${file}.mp3`)).arrayBuffer()));
  // Files start on their attack, but mp3 decoders put a little silence in front. Where does the sound really start?
  const leads = new Map();
  function lead(buffer) {
    if (!leads.has(buffer)) {
      const x = buffer.getChannelData(0);
      let i = 0;
      while (i < 4000 && Math.abs(x[i]) < 0.004) i++;
      leads.set(buffer, i < 4000 ? i / buffer.sampleRate : 0);
    }
    return leads.get(buffer);
  }
  const place = () => new PannerNode(audio, { panningModel: 'HRTF', rolloffFactor: 0 }); // direction only. How loud it is, is decided here
  function put(panner, { x, y, z }, slow = 0.03) {
    if (slow) [near(panner.positionX, x, slow), near(panner.positionY, y, slow), near(panner.positionZ, z, slow)];
    else [panner.positionX.value, panner.positionY.value, panner.positionZ.value] = [x, y, z];
  }

  async function begin() {
    audio = new AudioContext({ latencyHint: 'interactive' });
    master = new GainNode(audio, { gain: 0 });
    master.connect(new DynamicsCompressorNode(audio, { threshold: -10, ratio: 6, attack: 0.002, release: 0.2 })).connect(audio.destination);
    water = new BiquadFilterNode(audio, { type: 'lowpass', frequency: 20000, Q: 0.4 }); // closes when the head goes under
    water.connect(master);
    world = new GainNode(audio, { gain: 0 }); // everything a pair of earbuds shuts out
    world.connect(water);
    echo = new GainNode(audio);               // what the room gets to hear
    room = new ConvolverNode(audio);
    echo.connect(room).connect(new GainNode(audio, { gain: 0.8 })).connect(world);

    // The music is long, so it plays while it downloads instead of waiting for all of it.
    const song = Object.assign(new Audio(`${import.meta.env.BASE_URL}audio/music.mp3`), { loop: true });
    const out = new MediaElementAudioSourceNode(audio, { mediaElement: song });
    music = { song, far: new GainNode(audio, { gain: 0 }), close: new GainNode(audio, { gain: 0 }) };
    // In the room: one small speaker, up on the left, and mostly its echo.
    const speaker = place();
    put(speaker, { x: -160, y: 90, z: -120 }, 0);
    out.connect(new GainNode(audio, { channelCount: 1, channelCountMode: 'explicit' })).connect(new BiquadFilterNode(audio, { type: 'lowpass', frequency: 4200 })).connect(music.far);
    music.far.connect(speaker).connect(world);
    music.far.connect(new GainNode(audio, { gain: 0.9 })).connect(echo);
    out.connect(music.close).connect(water);  // in the ears: all of it, and no room
    song.play().catch(() => {});

    const wanted = [...new Set([...cues.map((c) => c.file), ...Object.entries(beds).map(([name, b]) => b.file ?? name)])];
    // A sound that fails to load is skipped. The page is still complete without it.
    await Promise.allSettled([load('museum').then(() => { room.buffer = clips.get('museum'); }), ...wanted.map(load)]);
    for (const [name, { file = name, loop, at, to, wet = 0, rate = 1 }] of Object.entries(beds)) {
      const buffer = clips.get(file);
      if (!buffer) continue;
      // The file holds a little more than one round, so the join can sit well inside it, away from the silence at the ends.
      const source = new AudioBufferSourceNode(audio, { buffer, loop: true, loopStart: 0.2, loopEnd: 0.2 + loop, playbackRate: rate });
      const level = new GainNode(audio, { gain: 0 }), bed = playing[name] = { source, level, at };
      source.connect(level);
      if (at) { bed.panner = place(); level.connect(bed.panner).connect(world); } else level.connect({ world, water, master }[to]);
      if (wet) level.connect(new GainNode(audio, { gain: wet })).connect(echo);
      source.start(0, Math.random() * loop);
    }
    // A bus stop heard through walls has no top end, and wind that something makes by moving has no bottom.
    if (playing.hum) { playing.hum.tone = new BiquadFilterNode(audio, { type: 'lowpass', frequency: 700 }); playing.hum.source.disconnect(); playing.hum.source.connect(playing.hum.tone).connect(playing.hum.level); }
    if (playing.rush) { const thin = new BiquadFilterNode(audio, { type: 'highpass', frequency: 260 }); playing.rush.source.disconnect(); playing.rush.source.connect(thin).connect(playing.rush.level); }
  }

  function play({ at, file, volume = 1, rate = 1, from, wet = 0.4, after = 0 }) {
    const buffer = clips.get(file);
    if (!buffer) return;
    const source = new AudioBufferSourceNode(audio, { buffer, playbackRate: rate }), level = new GainNode(audio, { gain: volume * share('effects') });
    source.connect(level);
    if (from && view) { const panner = place(); put(panner, view.where(from, spot), 0); level.connect(panner).connect(water); } else level.connect(water);
    if (wet) level.connect(new GainNode(audio, { gain: wet })).connect(echo);
    source.start(audio.currentTime + after, lead(buffer));
    source.onended = () => level.disconnect();
    api.log?.push({ file, at, t: was, time: audio.currentTime }); // for tools/sound/record.js
  }

  const awake = () => on && !document.hidden;
  async function settle() {
    if (!audio) return;
    if (awake()) { await audio.resume(); music.song.play().catch(() => {}); } else setTimeout(() => { if (!awake()) { music.song.pause(); audio.suspend(); } }, on ? 0 : 1200);
    near(master.gain, awake() ? 0.8 : 0, 0.25);
  }
  document.addEventListener('visibilitychange', settle);

  const api = {
    async set(value) {
      on = value;
      if (on && !audio) begin();
      settle();
    },
    levels(value) { set = value; }, // { music, effects }, each 0 to 1
    // While the intro charges, the mains hum climbs with it.
    charging(full) {
      if (!audio || opened) return;
      last.charging = full;
      if (playing.hum) { near(playing.hum.level.gain, (0.05 + 0.3 * full) * share('effects')); near(playing.hum.source.playbackRate, 0.8 + 0.25 * full); near(world.gain, 1); }
    },
    open() { opened = true; if (audio && on) { play({ file: 'switch', volume: 0.6, wet: 1 }); play({ file: 'whoosh', volume: 0.5, rate: 0.55, wet: 0.8 }); } },
    click() { if (audio && on) play({ file: 'switch', volume: 0.5, rate: 0.85, wet: 1 }); }, // the day and night switch
    // Called on every frame with where the story is and what can be seen.
    follow(now, state, seen) {
      view = seen;
      if (!audio) { was = reached = now; return; }
      const time = audio.currentTime, gone = Math.max(0.004, time - wasTime), { night, camera, spin, angle } = seen;
      wasTime = time;
      speed = lerp(speed, Math.min(3, Math.abs(now - was) / gone), Math.min(1, gone * 9)); // scenes a second
      pace = lerp(pace, (now - was) / gone, Math.min(1, gone * 14));
      if (opened && on) {
        // The listener is the camera.
        const { listener } = audio;
        camera.getWorldDirection(ahead);
        up.setFromMatrixColumn(camera.matrixWorld, 1);
        if (listener.positionX) {
          ['X', 'Y', 'Z'].forEach((k, i) => { near(listener[`position${k}`], camera.position.getComponent(i), 0.03); near(listener[`forward${k}`], ahead.getComponent(i), 0.03); near(listener[`up${k}`], up.getComponent(i), 0.03); });
        } else { listener.setPosition(...camera.position); listener.setOrientation(...ahead, ...up); } // Firefox

        const { hush, street, out, charge, toss, settle: settled, macro } = state;
        const under = smoothstep(state.water, 0.045, 0.054) * (1 - smoothstep(state.water, 0.1, 0.125));
        const day = 1 - night, calm = 1 - hush;
        near(world.gain, calm * calm * (1 - 0.75 * state.shut), hush > 0 && calm > 0 ? 0.04 : 0.2);
        near(echo.gain, 1 - 0.7 * macro);
        near(water.frequency, 20000 * (380 / 20000) ** under, 0.05);
        // The music is in the room until a bud goes in. Then nothing at all for a moment, and then it is inside your head.
        near(music.far.gain, share('music') * 1.15 * (1 - 0.75 * street) * (1 - state.shut));
        near(music.close.gain, share('music') * 0.5 * hush * smoothstep(now, 2.8, 3.02) * (1 - 0.8 * street), 0.12);

        // What each bed's level should be right now.
        const levels = {
          hall: 0.09, breeze: 0.13 + 0.06 * night, day: 0.3 * day, night: 0.34 * night, steps: 0.09 * day * (1 - out),
          rush: Math.min(0.4, speed * 0.16), street: 3.4 * street * street * (1 + 0.5 * hush), under: 0.7 * under,
          glass: 0.5 * state.hands * smoothstep(now, 10.75, 11.24) * (1 - state.wake) * (now < 11.4 ? 1 : 0), // a wet finger on a glass, louder as the fingers get closer
          hum: 0.32 * charge * (1 - state.stow), spinner: toss === 1 ? Math.min(0.8, Math.abs(spin) * 0.09) * (1 - settled) : 0,
        };
        for (const [name, bed] of Object.entries(playing)) {
          near(bed.level.gain, levels[name] * share('effects'), name === 'street' && street < 0.05 ? 0.012 : name === 'rush' || name === 'glass' ? 0.05 : 0.15);
          if (!bed.at || levels[name] < 0.001) continue;
          if (bed.at === 'window') spot.copy(WINDOW);
          else if (bed.at === 'walker') spot.set(Math.sin(time / 7) * 260, 20, 330 + Math.cos(time / 11) * 90); // somebody else's visit, behind you
          else if (bed.at === 'orbit') spot.set(Math.sin(angle), 0.1, Math.cos(angle)).multiplyScalar(55).add(camera.position); // round your head as it turns
          else seen.where(bed.at, spot);
          put(bed.panner, spot);
        }
        if (playing.hum) near(playing.hum.source.playbackRate, 0.85 + 0.15 * charge);
        if (playing.spinner) near(playing.spinner.source.playbackRate, 0.7 + Math.min(1.6, Math.abs(spin) * 0.09));
        // A hand that throws the case round hears it pass.
        if (toss === 1 && settled === 0 && Math.abs(spin) > 3 && Math.floor(angle / Math.PI) !== last.half) play({ file: 'swish', volume: Math.min(0.5, Math.abs(spin) * 0.04), rate: 0.7 + Math.abs(spin) * 0.05, from: 'case' });
        last.half = Math.floor(angle / Math.PI);
        // The palm is still full of water, so it keeps dripping, whether anyone scrolls or not.
        if (now > 9.9 && now < 10.15 && time > nextDrip) {
          if (nextDrip) play({ file: `drip${1 + Math.floor(Math.random() * 3)}`, volume: 0.25 + Math.random() * 0.35, rate: 0.8 + Math.random() * 0.4, from: 'under', wet: 1 });
          nextDrip = time + 0.7 + Math.random() * 2.2;
        }
        // Plays whatever is just being reached, going forwards only. The sound card needs a moment (about 50 ms), so at a steady
        // scroll each sound sets off that much early and arrives with the picture. A big jump (a dragged scrollbar) plays
        // nothing, or it would fire everything at once.
        const next = now + clamp(pace * (audio.baseLatency + (audio.outputLatency || 0) + 0.012), 0, 0.04);
        if (now < was) reached = now;
        else if (next > reached) {
          if (next - reached < 0.24) for (const cue of cues) if (cue.at > reached && cue.at <= next) play(cue);
          reached = next;
        }
      } else reached = now;
      was = now;
    },
    destroy() { document.removeEventListener('visibilitychange', settle); music?.song.pause(); audio?.close(); },
    get audio() { return audio; },
    get parts() { return { playing, music }; }, // for the tools
  };
  return api;
}
