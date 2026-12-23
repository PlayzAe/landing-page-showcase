import { useEffect, useRef, useState } from 'react';
import { finishes } from '../finish.js';
import { icons } from './icons.jsx';
import Swatches from './Swatches.jsx';

// Everything a visitor can set, in one bar at the top. Sound and Colours open a second row inside the bar itself, so nothing floats over the picture.
export default function TopBar({ playing, onPlay, loud, onSound, levels, onLevel, paint, parts, onPaint, dark, onTheme, naija, onWords }) {
  const [open, setOpen] = useState(null);
  const [last, setLast] = useState('sound'); // what the second row still shows while it closes
  const bar = useRef(null);
  const toggle = (row) => { setOpen(open === row ? null : row); setLast(row); };
  useEffect(() => {
    document.documentElement.dataset.bar = open ? 'open' : 'shut';
    if (!open) return;
    const away = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !bar.current.contains(e.target)) setOpen(null); };
    addEventListener('pointerdown', away);
    addEventListener('keydown', away);
    return () => { removeEventListener('pointerdown', away); removeEventListener('keydown', away); };
  }, [open]);

  return (
    <header className="bar" ref={bar}>
      <div className="bar-main">
        <p className="brand"><strong>SpaceBuds Pro</strong><span>Unofficial concept</span></p>
        <div className="tools">
          <button type="button" aria-pressed={playing} aria-label={playing ? 'Pause' : 'Auto play'} onClick={onPlay}>{playing ? icons.pause : icons.play}<span>{playing ? 'Pause' : 'Auto play'}</span></button>
          <button type="button" aria-expanded={open === 'sound'} aria-controls="bar-more" aria-label="Sound" onClick={() => { if (!loud) onSound(); if (loud || open !== 'sound') toggle('sound'); }}>{loud ? icons.loud : icons.silent}<span>Sound</span></button>
          <button type="button" aria-expanded={open === 'colours'} aria-controls="bar-more" aria-label="Colours" onClick={() => toggle('colours')}>
            <i className="dots" aria-hidden="true">{paint.map((v, k) => <i key={k} style={{ '--metal': finishes[v][1] }} />)}</i><span>Colours</span>
          </button>
          <button type="button" aria-label={dark ? 'Switch to day' : 'Switch to night'} title={dark ? 'Switch to day' : 'Switch to night'} onClick={onTheme}>{dark ? icons.day : icons.night}</button>
          <button type="button" className="words-button" onClick={onWords}>{naija ? 'English' : 'Pidgin'}</button>
        </div>
      </div>
      <div className="bar-more" id="bar-more" data-open={!!open} inert={!open}>
        <div>
          {last === 'colours'
            ? <div className="bar-row">{parts.map((name, k) => <Swatches key={k} name={name} value={paint[k]} onPick={(v) => onPaint(k, v)} />)}</div>
            : (
              <div className="bar-row">
                {[['music', 'Music'], ['effects', 'Effects']].map(([key, name]) => (
                  <label key={key} className="level">{name}
                    <input type="range" min="0" max="1" step="0.01" value={levels[key]} style={{ '--full': `${levels[key] * 100}%` }} onChange={(e) => onLevel(key, Number(e.target.value))} />
                  </label>
                ))}
                <button type="button" className="mute" aria-pressed={!loud} onClick={onSound}>{loud ? 'Turn off' : 'Turn on'}</button>
              </div>
            )}
        </div>
      </div>
    </header>
  );
}
