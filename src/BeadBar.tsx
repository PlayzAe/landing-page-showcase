import { useEffect, useImperativeHandle, useRef, type PointerEvent, type ReactNode, type Ref } from "react";

export interface BeadBarHandle {
  /** Where the bead should be: 0 is the first tab, 1.5 is halfway between the second and the third. */
  move(place: number): void;
}

interface Props {
  ref: Ref<BeadBarHandle>;
  label: string;
  items: { name: string; icon: ReactNode; tint: string }[];
  current: number;
  onPick(index: number): void;
  onDrag(place: number): void;
  onDrop(): void;
}

const outline = (w: number, h: number, x: number, half: number, deep: number, r: number) =>
  `M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}` +
  `H${x + half + 9}C${x + half - 5} ${h} ${x + half - 3} ${h - deep} ${x} ${h - deep}S${x - half + 5} ${h} ${x - half - 9} ${h}` +
  `H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`;

// A bar with a bead hanging in a notch in its bottom edge. Drag the bead, press a tab, or let the page move it.
// Painted straight to the page, not through React, because it moves on every frame.
export function BeadBar({ ref, label, items, current, onPick, onDrag, onDrop }: Props) {
  const bar = useRef<HTMLElement>(null);
  const path = useRef<SVGPathElement>(null);
  const bead = useRef<HTMLSpanElement>(null);
  const now = useRef(0);
  const hold = useRef<{ x: number; moved: boolean } | null>(null);

  function paint(place: number) {
    now.current = place;
    const el = bar.current;
    if (!el || !bead.current) return;
    const tabs = el.querySelectorAll("button");
    const size = bead.current.offsetWidth / 2;
    const x = tabs[0].offsetLeft + (place + 0.5) * tabs[0].offsetWidth;
    const i = Math.min(items.length - 2, Math.floor(place));
    path.current?.setAttribute("d", outline(el.offsetWidth, el.offsetHeight, x, size + 8, size + 6, 16));
    bead.current.style.transform = `translate(${x - size}px, ${el.offsetHeight - size}px)`;
    document.documentElement.style.setProperty("--tint", `color-mix(in oklab, ${items[i + 1].tint} ${((place - i) * 100).toFixed(1)}%, ${items[i].tint})`);
    tabs.forEach((tab, n) => tab.style.setProperty("--near", Math.max(0, 1 - Math.abs(n - place) * 1.6).toFixed(3)));
  }

  useImperativeHandle(ref, () => ({ move: (place) => { if (!hold.current?.moved) paint(place); } }));
  useEffect(() => {
    paint(now.current);
    const watch = new ResizeObserver(() => paint(now.current));
    watch.observe(bar.current!);
    return () => watch.disconnect();
  }, []);

  const release = () => {
    const moved = hold.current?.moved;
    hold.current = null;
    if (moved) onDrop();
  };
  const move = (e: PointerEvent) => {
    const held = hold.current;
    const el = bar.current;
    if (!held || !el || (!held.moved && Math.abs(e.clientX - held.x) < 5)) return;
    if (!held.moved) {
      held.moved = true; // from here on it is a drag, not a press on a tab
      el.setPointerCapture(e.pointerId);
    }
    const tab = el.querySelector("button")!;
    const at = (e.clientX - el.getBoundingClientRect().left - tab.offsetLeft) / tab.offsetWidth - 0.5;
    const place = Math.min(items.length - 1, Math.max(0, at));
    paint(place);
    onDrag(place);
  };

  return (
    <nav
      className="beadbar"
      ref={bar}
      aria-label={label}
      onPointerDown={(e) => { if (!e.button) hold.current = { x: e.clientX, moved: false }; }}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <svg aria-hidden="true"><path ref={path} /></svg>
      <span className="bead" ref={bead} aria-hidden="true" />
      {items.map(({ name, icon }, i) => (
        <button key={name} type="button" aria-label={name} title={name} aria-current={current === i ? "true" : undefined} onClick={() => onPick(i)}>
          {icon}
        </button>
      ))}
    </nav>
  );
}
