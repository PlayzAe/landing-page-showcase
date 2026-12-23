import { ArrowDown, ArrowUp, ArrowUpRight, Moon, Sun } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { BeadBar, type BeadBarHandle } from "./BeadBar";
import { demos } from "./demos";
import { createFigure, type FigureEngine, type FigureState, type PointerState, type Rig } from "./figure";

const COUNT = demos.length;
const items = demos.map(({ name, tint, icon: Icon }) => ({ name, tint, icon: <Icon size={20} strokeWidth={1.8} aria-hidden="true" /> }));
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wrap = (n: number) => ((n % COUNT) + COUNT) % COUNT;

/** What he can do in the footer: the word on the button and the state of the engine. */
const acts: [string, FigureState][] = [
  ["Listen", "voice"], ["Think", "thinking"], ["Read", "reading"], ["Talk", "speaking"], ["Glitch", "error"], ["Crumble", "streaming"], ["Sleep", "asleep"],
];

// The row. A page at the side is SMALL as big as the one in the middle, and there is always GAP between two pages, also halfway
// through a slide: a page shrinks exactly as fast as it moves out, so two of them can never touch.
const SMALL = 0.8;
const GAP = 28;
const lay = (away: number, width: number) => {
  const far = Math.abs(away);
  const first = Math.min(1, far);
  const x = first * (width * (1 + SMALL) * 0.5 + GAP) + Math.max(0, far - 1) * (width * SMALL + GAP);
  return { x: x * Math.sign(away), scale: 1 - (1 - SMALL) * first };
};

type Theme = "light" | "dark";
const savedTheme = localStorage.getItem("showcase-theme");
const ink = (theme: Theme): [number, number, number] => (theme === "light" ? [0.07, 0.08, 0.1] : [1, 1, 1]);

// Once per visit, and decided before the first picture, so the page never shows for a moment before the intro.
const meets = !calm && !sessionStorage.getItem("met") && scrollY < 10;
document.documentElement.dataset.intro = meets ? "on" : "off";

export default function App() {
  const [theme, setTheme] = useState<Theme>(savedTheme === "light" ? "light" : "dark");
  const [selected, setSelected] = useState(0);
  const [act, setAct] = useState<FigureState>("idle");
  const [intro, setIntro] = useState(meets);
  const row = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const den = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const bar = useRef<BeadBarHandle>(null);
  const figure = useRef<FigureEngine | null>(null);
  /** Which page is in the middle. It can be between two, and it goes round: 7 is the first one again. */
  const pos = useRef(0);
  const goal = useRef<number | null>(null);
  const held = useRef<{ x: number; pos: number; speed: number; at: number; moved: boolean } | null>(null);
  const waiting = useRef(intro); // the intro is on
  const began = useRef(0); // when he set off from the intro to his place
  const stirred = useRef(0); // when anything last moved
  const doing = useRef<FigureState>("idle");
  doing.current = act;

  const paint = () => {
    const width = slot.current?.offsetWidth ?? 0;
    cards.current.forEach((card, i) => {
      if (!card) return;
      let away = wrap(i - pos.current);
      if (away > COUNT / 2) away -= COUNT; // the short way round
      const { x, scale } = lay(away, width);
      card.style.transform = `translateX(${x}px) scale(${scale})`;
      card.style.setProperty("--dim", String(Math.min(1, Math.abs(away)) * 0.45));
      card.style.visibility = Math.abs(away) > COUNT / 2 - 0.5 ? "hidden" : "visible"; // it changes sides out of sight
    });
    const place = wrap(pos.current);
    bar.current?.move(place > COUNT - 1 ? (COUNT - place) * (COUNT - 1) : place); // from the last to the first it runs back along the bar
    stirred.current = performance.now();
    setSelected(wrap(Math.round(pos.current)));
  };

  const slideTo = (target: number) => {
    const running = goal.current !== null;
    goal.current = target;
    if (calm) pos.current = target;
    if (running) return;
    const step = () => {
      if (goal.current === null) return;
      const left = goal.current - pos.current;
      pos.current = Math.abs(left) < 0.001 ? goal.current : pos.current + left * 0.13;
      paint();
      if (pos.current === goal.current) goal.current = null;
      else requestAnimationFrame(step);
    };
    step();
  };
  const near = (index: number) => index + Math.round(((goal.current ?? pos.current) - index) / COUNT) * COUNT;
  const nudge = (by: number) => slideTo(Math.round(goal.current ?? pos.current) + by);

  useLayoutEffect(paint, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("showcase-theme", theme);
    figure.current?.setInk(...ink(theme));
  }, [theme]);
  useEffect(() => figure.current?.setState(act), [act]);

  // A new page in the middle: he glitches for a moment and light runs over his face.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    figure.current?.setState("error");
    figure.current?.ripple(1);
    const back = setTimeout(() => figure.current?.setState(doing.current), 260);
    return () => clearTimeout(back);
  }, [selected]);

  // The intro: he gathers in the middle of the screen, glitches, and goes to his place while the page arrives. Any input skips it.
  useEffect(() => {
    document.documentElement.dataset.intro = intro ? "on" : "off";
    if (!intro) return;
    const open = () => {
      waiting.current = false;
      began.current = performance.now();
      sessionStorage.setItem("met", "yes");
      setIntro(false);
      figure.current?.setState("idle");
    };
    const glitch = setTimeout(() => figure.current?.setState("error"), 2100);
    const done = setTimeout(open, 2600);
    const inputs = ["pointerdown", "keydown", "wheel"] as const;
    inputs.forEach((name) => addEventListener(name, open, { once: true, passive: true }));
    return () => {
      clearTimeout(glitch);
      clearTimeout(done);
      inputs.forEach((name) => removeEventListener(name, open));
    };
  }, [intro]);

  // Arrow keys, and rolling sideways.
  useEffect(() => {
    let rolled = 0;
    let quiet = 0;
    const key = (e: KeyboardEvent) => {
      if (scrollY > innerHeight / 2) return;
      if (e.key === "ArrowLeft") nudge(-1);
      if (e.key === "ArrowRight") nudge(1);
    };
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.timeStamp < quiet) return;
      rolled += e.deltaX;
      if (Math.abs(rolled) < 50) return;
      nudge(Math.sign(rolled));
      rolled = 0;
      quiet = e.timeStamp + 380;
    };
    addEventListener("keydown", key);
    addEventListener("wheel", wheel, { passive: true });
    return () => {
      removeEventListener("keydown", key);
      removeEventListener("wheel", wheel);
    };
  }, []);

  // The figure. He is drawn on one canvas behind the page and moves with it.
  useEffect(() => {
    const el = canvas.current!;
    const pointer: { current: PointerState } = { current: { x: 0, y: 0, on: false } };
    const zero = "yaw pitch roll occL occT occR occB occOn occInset hug hugL hugT hugR hugB hugScan hugScanY hugFlow hugRad".split(" ").map((k) => [k, 0]);
    const rig = { current: { ...Object.fromEntries(zero), x: 0, y: 0, u: 100 } as unknown as Rig };
    const place = { big: { x: 0, y: 0, u: 1 }, row: { x: 0, y: 0, u: 1 }, den: { x: 0, y: 0, u: 1 } };
    let home: "row" | "den" = "row";
    let scrolled = -1;

    const stand = () => {
      const { big } = place;
      const at = place[home];
      const y = at.y - scrollY;
      const t = waiting.current ? 0 : Math.min(1, (performance.now() - began.current) / 1000);
      const k = 1 - (1 - t) ** 3;
      Object.assign(rig.current, { x: big.x + (at.x - big.x) * k, y: big.y + (y - big.y) * k, u: big.u + (at.u - big.u) * k });
      return t < 1;
    };
    const made = createFigure(el, {
      reduced: calm, pointer, rig, level: { current: 0.4 },
      before() {
        const now = performance.now();
        if (scrollY !== scrolled) stirred.current = now;
        scrolled = scrollY;
        const next = scrollY > innerHeight * 0.42 ? "den" : "row";
        if (next !== home) { // on the way down he falls apart behind the pages and gathers again in the footer
          home = next;
          made?.scatter();
        }
        return stand() || now - stirred.current < 1500 || home === "den";
      },
    });
    if (!made) return; // no WebGL: the pages are still all there
    figure.current = made;
    made.setInk(...ink(document.documentElement.dataset.theme as Theme));

    const measure = () => {
      const width = innerWidth;
      const height = innerHeight;
      const top = (node: HTMLElement | null) => {
        let y = 0;
        for (let at = node; at; at = at.offsetParent as HTMLElement | null) y += at.offsetTop;
        return y;
      };
      const card = top(slot.current);
      const above = top(row.current); // the row starts right under the bar
      const u = Math.min((card - above - 10) / 1.67, width / 2.3); // crown to chest, the part that looks out over the page
      const box = den.current!;
      const large = Math.min(height / 3.2, width / 2.4);
      place.big = { x: width / 2, y: height * 0.4, u: large };
      place.row = { x: width / 2, y: card - 0.62 * u, u };
      const tall = Math.min(box.offsetHeight / 2.36, width / 2.3);
      place.den = { x: width / 2, y: top(box) + box.offsetHeight - tall * 1.05, u: tall };
      made.setFrame(width, height, 0, 0, u);
      stand();
      made.refresh();
      paint();
    };
    const watch = new ResizeObserver(measure);
    watch.observe(document.documentElement);
    watch.observe(slot.current!);
    addEventListener("resize", measure);
    measure();
    const look = (e: globalThis.PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer.current = { x: e.clientX, y: e.clientY, on: true };
      stirred.current = performance.now();
    };
    const leave = () => { pointer.current = { ...pointer.current, on: false }; };
    const still = () => { stand(); made.refresh(); };
    addEventListener("pointermove", look);
    document.documentElement.addEventListener("pointerleave", leave);
    if (calm) addEventListener("scroll", () => { home = scrollY > innerHeight * 0.42 ? "den" : "row"; still(); }, { passive: true });
    return () => {
      watch.disconnect();
      removeEventListener("resize", measure);
      removeEventListener("pointermove", look);
      document.documentElement.removeEventListener("pointerleave", leave);
      made.destroy();
      figure.current = null;
    };
  }, []);

  const grab = {
    onPointerDown(e: PointerEvent) {
      if (e.button) return;
      goal.current = null;
      held.current = { x: e.clientX, pos: pos.current, speed: 0, at: e.timeStamp, moved: false };
    },
    onPointerMove(e: PointerEvent) {
      const h = held.current;
      if (!h || (!h.moved && Math.abs(e.clientX - h.x) < 5)) return;
      if (!h.moved) {
        h.moved = true;
        row.current?.setPointerCapture(e.pointerId);
      }
      const before = pos.current;
      pos.current = h.pos - (e.clientX - h.x) / lay(1, slot.current?.offsetWidth ?? 1).x;
      h.speed = ((pos.current - before) / Math.max(1, e.timeStamp - h.at)) * 1000;
      h.at = e.timeStamp;
      paint();
    },
    onPointerUp() {
      const h = held.current;
      held.current = null;
      if (h) slideTo(Math.round(pos.current + Math.max(-2, Math.min(2, h.moved ? h.speed * 0.18 : 0)))); // a flick carries it on
    },
    onPointerCancel() {
      held.current = null;
      slideTo(Math.round(pos.current));
    },
  };

  const demo = demos[selected];
  const Other = theme === "light" ? Moon : Sun;
  const otherTheme = `Switch to ${theme === "light" ? "dark" : "light"} mode`;
  return (
    <>
      <canvas ref={canvas} aria-hidden="true" />
      {intro && <p className="hello" aria-hidden="true">Landing pages<span>by PlayzAe</span></p>}

      <main inert={intro}>
        <header>
          <h1>PlayzAe<span>Landing pages</span></h1>
          <BeadBar
            ref={bar}
            label="Pages"
            items={items}
            current={selected}
            onPick={(i) => slideTo(near(i))}
            onDrag={(place) => { goal.current = null; pos.current = near(Math.round(place)) + place - Math.round(place); paint(); }}
            onDrop={() => slideTo(Math.round(pos.current))}
          />
          <div className="tools">
            <a href="https://github.com/PlayzAe" target="_blank" rel="noreferrer">GitHub</a>
            <button type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={otherTheme} title={otherTheme}>
              <Other size={19} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="row" ref={row} {...grab}>
          <div className="slot" ref={slot}>
            {demos.map(({ id }, i) => (
              <a
                key={id}
                ref={(node) => { cards.current[i] = node; }}
                className="card"
                href={`./${id}/`}
                target="_blank"
                rel="noopener"
                tabIndex={-1}
                aria-hidden="true"
                draggable={false}
                onClick={(e) => {
                  if (i === selected) return;
                  e.preventDefault(); // a page at the side comes to the middle first
                  slideTo(near(i));
                }}
              >
                <img src={`./shots/${id}.webp`} alt="" width={1200} height={750} draggable={false} />
              </a>
            ))}
          </div>
        </div>

        <section className="caption" aria-live="polite">
          <div key={demo.id}>
            <h2>{demo.name}</h2>
            <p>{demo.about}</p>
          </div>
          <a className="open" href={`./${demo.id}/`} target="_blank" rel="noopener">
            Open page<ArrowUpRight size={18} strokeWidth={2.2} aria-hidden="true" />
          </a>
        </section>
        <a className="more" href="#him">Meet the dust guy<ArrowDown size={16} strokeWidth={2} aria-hidden="true" /></a>
      </main>

      <footer id="him">
        <div className="den" ref={den} onClick={() => figure.current?.pulse()} />
        <h2>Give him something to do</h2>
        <p>He is made of dust and watches your pointer. Press a button, or poke him.</p>
        <div className="acts" role="group" aria-label="What he does">
          {acts.map(([word, state]) => (
            <button key={word} type="button" aria-pressed={act === state} onClick={() => setAct(act === state ? "idle" : state)}>{word}</button>
          ))}
        </div>
        <div className="end">
          <p>Made by PlayzAe. These are demo pages, and SpaceBuds Pro is an unofficial concept.</p>
          <a href="#top" onClick={(e) => { e.preventDefault(); scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); }}>Back to the pages<ArrowUp size={16} strokeWidth={2} aria-hidden="true" /></a>
        </div>
      </footer>
    </>
  );
}
