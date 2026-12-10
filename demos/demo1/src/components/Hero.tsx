import { useEffect, useRef } from "react";
import { HERO_SRCS, HERO_ORIGINALS, fallbackToOriginal } from "../lib/data";

export default function Hero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const spotRef = useRef<HTMLDivElement | null>(null);
  const spotImgRef = useRef<HTMLImageElement | null>(null);
  const rafRef = useRef(0);
  const spot = useRef({ cx: 0, cy: 0, tx: 0, ty: 0, revealed: false });

  useEffect(() => {
    const hero = heroRef.current;
    const aperture = spotRef.current;
    const img = spotImgRef.current;
    if (!hero || !aperture || !img) return;

    // Keep the counter-translated gold image exactly the size of the hero so
    // its pixels line up with the base layers at all times.
    const sizeInner = () => {
      img.style.width = `${hero.clientWidth}px`;
      img.style.height = `${hero.clientHeight}px`;
    };
    sizeInner();
    const ro = new ResizeObserver(sizeInner);
    ro.observe(hero);

    let detachPointer = () => {};

    // Desktop-only spotlight; touch devices keep the static state.
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const paint = () => {
        const { cx, cy } = spot.current;
        const ox = cx - 55;
        const oy = cy - 70;
        // Aperture glides with the cursor…
        aperture.style.transform = `translate3d(${ox}px, ${oy}px, 0)`;
        // …image counter-glides so the gold stays pinned to the portrait.
        img.style.transform = `translate3d(${-ox}px, ${-oy}px, 0)`;
      };

      const step = () => {
        const s = spot.current;
        const dx = s.tx - s.cx;
        const dy = s.ty - s.cy;
        if (Math.hypot(dx, dy) < 0.3) {
          s.cx = s.tx;
          s.cy = s.ty;
          paint();
          rafRef.current = 0;
          return;
        }
        s.cx += dx * 0.22;
        s.cy += dy * 0.22;
        paint();
        rafRef.current = requestAnimationFrame(step);
      };

      const onMove = (e: MouseEvent) => {
        const rect = hero.getBoundingClientRect();
        const s = spot.current;
        s.tx = e.clientX - rect.left;
        s.ty = e.clientY - rect.top;
        if (!s.revealed) {
          s.revealed = true;
          s.cx = s.tx;
          s.cy = s.ty;
          paint();
          aperture.style.opacity = "1";
        }
        if (!rafRef.current) rafRef.current = requestAnimationFrame(step);
      };

      const onLeave = () => {
        aperture.style.opacity = "0";
      };

      hero.addEventListener("mousemove", onMove, { passive: true });
      hero.addEventListener("mouseleave", onLeave);
      detachPointer = () => {
        hero.removeEventListener("mousemove", onMove);
        hero.removeEventListener("mouseleave", onLeave);
      };
    }

    return () => {
      detachPointer();
      ro.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, []);

  return (
    <section ref={heroRef} className="hero" aria-label="faruq — visual archive">
      {/* 1 — clean portrait */}
      <img
        src={HERO_SRCS.clean}
        alt=""
        draggable={false}
        fetchPriority="high"
        onError={(e) => fallbackToOriginal(e, HERO_ORIGINALS.clean)}
        className="hero-layer hero-layer--base"
      />

      {/* 2 — gold base at 10% */}
      <img
        src={HERO_SRCS.gold}
        alt=""
        aria-hidden="true"
        draggable={false}
        onError={(e) => fallbackToOriginal(e, HERO_ORIGINALS.gold)}
        className="hero-layer hero-layer--gold-dim"
      />

      {/* 3 — gold reveal: transform-driven oval spotlight (GPU-only) */}
      <div ref={spotRef} className="hero-spot" aria-hidden="true">
        <img
          ref={spotImgRef}
          src={HERO_SRCS.gold}
          alt=""
          draggable={false}
          onError={(e) => fallbackToOriginal(e, HERO_ORIGINALS.gold)}
          className="hero-spot__img"
        />
      </div>

      {/* 4 — scrim */}
      <div className="hero-scrim" aria-hidden="true" />

      {/* content */}
      <div className="hero-content">
        <header className="hero-topbar">
          <div className="hero-topbar__left">
            <span>faruq®</span>
            <span>visual archive</span>
          </div>
          <span className="hero-pill">©2026</span>
          <div className="hero-topbar__right" aria-label="long exposure / low light">
            <span>(</span>
            <span>long exposure</span>
            <span>/</span>
            <span>low light</span>
            <span>)</span>
          </div>
        </header>

        <h1 className="hero-headline">
          <span className="block">stories in light</span>
          <span className="hero-headline__row">
            <span className="plus-circle" aria-hidden="true">
              <span className="plus-circle__glyph">+</span>
            </span>
            <span>motion</span>
          </span>
        </h1>

        <div className="hero-bottom">
          <div className="hero-bottom__tag">night work only</div>
          <div className="hero-bottom__block">
            <p className="hero-bottom__copy">
              slow shutters, moving light. i make short visual stories after
              dark — where motion becomes the subject and light does the
              drawing. no studio, no staging: just time, left open long
              enough to leave a trace.
            </p>
            <div className="hero-bottom__meta">
              <span>selected work — vol.01</span>
              <span>( scroll ↓ )</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
