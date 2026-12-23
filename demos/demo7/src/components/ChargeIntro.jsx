import { useEffect, useRef, useState } from 'react';
import { SlidingNumber } from './sliding-number';
import SplitReveal from './split-reveal';

const FIRST_VISIT = 6500; // ms for a full charge. Slow on purpose: this is the opening act.
const LATER_VISIT = 1800;
const HOLD = 520, FADE = 360; // ms at 100%, then for the number to go

// The case charges from empty to full. It never runs ahead of the real download, and it never
// finishes faster than the times above.
export default function ChargeIntro({ loaded, stage, onCharge, onOpen, children }) {
  const [charge, setCharge] = useState(0);
  const real = useRef(0);
  real.current = loaded;

  useEffect(() => { onCharge(charge / 100); }, [charge, onCharge]);

  // At 100% the lights come up, and the picture of the case hands over to the 3D case (`land` in stage.js moves both).
  const picture = useRef(null);
  useEffect(() => {
    if (charge < 100) return;
    const timer = setTimeout(() => {
      const { left, top, width, height } = picture.current.getBoundingClientRect(); // the case fills 71% of the picture's width
      if (!stage.current?.land(picture.current, left + width / 2, top + height * 0.495, width * 0.712)) picture.current.style.opacity = 0;
    }, HOLD + FADE);
    return () => clearTimeout(timer);
  }, [charge, stage]);

  useEffect(() => {
    const full = sessionStorage.getItem('charged') ? LATER_VISIT : FIRST_VISIT;
    const began = performance.now();
    let frame;
    const tick = (now) => {
      const next = Math.min(real.current, Math.floor(((now - began) / full) * 100), 100);
      setCharge((was) => Math.max(was, next));
      if (next < 100) frame = requestAnimationFrame(tick);
      else sessionStorage.setItem('charged', '1');
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
    <SplitReveal progress={{ loaded: charge, total: 100 }} ready={charge >= 100}
      backgroundColor="#0f1214" foregroundColor="#f3f5f2" holdMs={HOLD} progressFadeMs={FADE} revealDuration={1.5} onComplete={onOpen}>
      <SplitReveal.Overlay>
        <div className="charge-dark" />
        <SplitReveal.ProgressSlot className="charge" style={{ '--charge': charge }} data-full={charge >= 100 || undefined}>
          <div className="charge-case" aria-hidden="true" />
          <div className="charge-number" role="progressbar" aria-label="Charging" aria-valuemin={0} aria-valuemax={100} aria-valuenow={charge}>
            <SlidingNumber value={charge} /><span>%</span>
          </div>
          <div className="charge-offer">{children}</div>
        </SplitReveal.ProgressSlot>
      </SplitReveal.Overlay>
    </SplitReveal>
    {/* The picture has a layer of its own, above the dark, so it is still there when the lights come up. */}
    <div className="charge charge-picture" style={{ '--charge': charge }} data-full={charge >= 100 || undefined} aria-hidden="true">
      <div>
        <div className="charge-case" ref={picture}>
          <img src={`${import.meta.env.BASE_URL}img/case-off.webp`} alt="" width="1000" height="800" />
          <img className="lit" src={`${import.meta.env.BASE_URL}img/case-on.webp`} alt="" width="1000" height="800" />
        </div>
        <div className="charge-number">0</div>
        <div className="charge-offer">{children}</div>
      </div>
    </div>
    </>
  );
}
