import { Fragment, useEffect, useRef, useState } from 'react';
import { autoplay } from './autoplay.js';
import ChargeIntro from './components/ChargeIntro.jsx';
import Swatches from './components/Swatches.jsx';
import TopBar from './components/TopBar.jsx';
import { pidgin } from './pidgin.js';
import { microphones, parts, scenes } from './scenes.js';
import { createSound } from './sound.js';
import { createStage } from './stage.js';

const labels = [...microphones, ...Object.values(parts), 'Drag to spin'];
const length = scenes.reduce((sum, { length = 1 }) => sum + length, 0);
// Words that come in one by one and leave together. Plain CSS, so scrolling back and forth can never leave two copies behind.
const Words = ({ className, children }) => (
  <div className={`words ${className}`}>{children.split(' ').map((word, i) => <Fragment key={i}><span style={{ '--i': i }}>{word}</span>{' '}</Fragment>)}</div>
);
const credits = (
  <footer>
    Fan-made concept, not affiliated with oraimo. Arms adapted from{' '}
    <a href="https://sketchfab.com/3d-models/free-gameready-fps-female-arms-007f5dd998ad4376943ed6fb3dfa2e15">FREE GameReady [FPS Female Arms]</a>{' '}
    by BAMEN. Music: “Eternal Hope” by Kevin MacLeod, <a href="https://incompetech.com">incompetech.com</a>. Both{' '}
    <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
  </footer>
);
const savedTheme = localStorage.getItem('theme');
const startsDark = savedTheme ? savedTheme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;

export default function App() {
  const canvas = useRef(null);
  const stage = useRef(null);
  const marks = useRef([]);
  const glint = useRef(null);
  const [loaded, setLoaded] = useState(0);
  const [open, setOpen] = useState(false); // true once the intro has cleared
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  const [dark, setDark] = useState(startsDark);
  const [sound] = useState(createSound);
  if (import.meta.env.DEV) window.sound = sound;
  const [loud, setLoud] = useState(false); // always starts silent: browsers insist, and so do people on buses

  const [levels, setLevels] = useState(() => ({ music: 0.8, effects: 0.8, ...JSON.parse(localStorage.getItem('levels') ?? '{}') }));
  useEffect(() => { sound.levels(levels); localStorage.setItem('levels', JSON.stringify(levels)); }, [sound, levels]);
  const [paint, setPaint] = useState([0, 0]); // the finish of the case and of the buds, see finish.js

  // On every frame: where the story is.
  const follow = (now, state, seen) => {
    sound.follow(now, state, seen);
    // The ending: the picture closes to a line of light where the case shuts, and the line goes out like an old television.
    const { shut } = state, fall = Math.min(1, shut / 0.55) ** 2, thin = Math.max(0, (shut - 0.6) / 0.4);
    canvas.current.style.clipPath = shut ? `inset(calc(${56 * fall}% - 2px) ${50 * thin}% calc(${44 * fall}% - 2px) ${50 * thin}% round ${40 * fall}px)` : '';
    Object.assign(glint.current.style, { opacity: shut < 1 ? Math.max(0, Math.min(1, (shut - 0.3) * 4)) : 0, transform: `scaleX(${1 - thin})` });
  };

  useEffect(() => {
    let gone = false;
    createStage(canvas.current, { dark: startsDark, count: scenes.length, onProgress: setLoaded, onScene: setActive, onMove: follow,
      // The stage says where each named thing is on the screen, so its label can sit next to it.
      onMark: (i, x, y, on, left) => Object.assign(marks.current[i].style, { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${left ? ' translateX(calc(-100% - 2rem))' : ''}`, opacity: on }) })
      .then((made) => {
        if (gone) made.destroy();
        else stage.current = made;
      })
      .catch((error) => {
        console.error(error);
        setFailed(true);
        setLoaded(100);
      });
    return () => { gone = true; stage.current?.destroy(); sound.destroy(); };
  }, [sound]);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    stage.current?.setDark(dark);
  }, [dark]);

  const switchSound = () => { sound.set(!loud); setLoud(!loud); };
  const [playing, setPlaying] = useState(null); // while the page scrolls by itself: the function that stops it
  const switchPlay = () => { if (playing) playing(); else { const stop = autoplay(length, () => setPlaying(null)); setPlaying(() => stop); } };
  // Back to the start: the picture dips, the page jumps, and it comes back there. Flying through every scene in half a second looked like a fault.
  const again = () => {
    playing?.();
    canvas.current.style.opacity = 0;
    setTimeout(() => { scrollTo({ top: 0, behavior: 'instant' }); stage.current?.skip(); canvas.current.style.opacity = ''; }, 200);
  };
  const colour = (k, v) => {
    setPaint((both) => both.map((old, n) => (n === k ? v : old)));
    stage.current?.paint(['case', 'buds'][k], v);
  };
  const [naija, setNaija] = useState(() => localStorage.getItem('words') === 'pcm');
  const switchWords = () => { localStorage.setItem('words', naija ? 'en' : 'pcm'); setNaija(!naija); };
  const words = naija ? scenes.map((s) => { const [title, text, more, again] = pidgin[s.id]; return { ...s, title, text, again, list: s.list && more, paint: s.paint && more, link: s.link && [more, s.link[1]] }; }) : scenes;
  const switchTheme = () => {
    sound.click();
    localStorage.setItem('theme', dark ? 'light' : 'dark');
    setDark(!dark);
  };

  return (
    <>
      {!open && (
        <ChargeIntro loaded={loaded} onCharge={sound.charging} stage={stage} onOpen={() => { setOpen(true); sound.open(); }}>
          <button type="button" className="charge-sound" aria-pressed={loud} onClick={switchSound}>{loud ? 'Sound is on' : 'Turn sound on'}</button>
          <p>Best with headphones</p>
        </ChargeIntro>
      )}
      {/* Every word, drawn once while the intro is up and too faint to see. Large letters stall the page the first time. */}
      {!open && (
        <div className="prime" aria-hidden="true" inert>
          {scenes.map(({ id, title, text }) => <div key={id}><div className="title">{title}</div><div className="text">{text}</div></div>)}
          <ul className="marks">{labels.map((name, i) => <li key={i}>{name}</li>)}</ul>
          {credits}
        </div>
      )}
      {!failed && <canvas ref={canvas} id="stage" aria-hidden="true" />}
      <TopBar {...{ playing: !!playing, onPlay: switchPlay, loud, onSound: switchSound, levels, paint, dark, naija, onPaint: colour, onTheme: switchTheme, onWords: switchWords }}
        parts={words.find((w) => w.paint).paint} onLevel={(key, v) => setLevels((all) => ({ ...all, [key]: v }))} />
      {!failed && (
        <ul className="marks" aria-hidden="true">
          {labels.map((name, i) => <li key={i} ref={(el) => { marks.current[i] = el; }}>{name}</li>)}
        </ul>
      )}
      {!failed && <div className="glint" ref={glint} aria-hidden="true" />}
      <main data-flat={failed || undefined}>
        {words.map(({ id, title, text, list, link, paint: names, again: replay, length = 1 }, i) => {
          const Heading = i === 0 ? 'h1' : 'h2';
          return (
            <section key={id} id={id} lang={naija ? 'pcm' : undefined} style={{ '--length': length }}>
              <div className="copy" data-on={open && (failed || active === i)}>
                {/* The plain text is always here for screen readers. The moving copy comes and goes. */}
                <Heading className="sr-only">{title}</Heading>
                <p className="sr-only">{text}</p>
                <div aria-hidden="true">
                  <Words className="title">{title}</Words>
                  <Words className="text">{text}</Words>
                </div>
                {list && <ol className="card">{list.map((line) => <li key={line}>{line}</li>)}</ol>}
                {names && <div className="paints">{names.map((name, k) => <Swatches key={k} name={name} value={paint[k]} onPick={(v) => colour(k, v)} />)}</div>}
                {(link || replay) && (
                  <div className="ways">
                    {replay && <button type="button" className="buy" onClick={again}>{replay}</button>}
                    {link && <a className={replay ? 'buy quiet' : 'buy'} href={link[1]} target="_blank" rel="noreferrer">{link[0]}</a>}
                  </div>
                )}
              </div>
            </section>
          );
        })}
        {credits}
      </main>
      {failed && <p className="notice" role="status">The 3D view could not load. The text still works.</p>}
    </>
  );
}
