import { WORKS, PROCESS } from "../lib/data";

const LINE = "rgba(240,240,238,0.16)";
const DIM = "rgba(240,240,238,0.55)";

/* ---------- demo disclaimer strip ---------- */

export function DemoStrip() {
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-y px-6 py-[18px] text-[13px] tracking-[0.02em] md:px-16"
      style={{ borderColor: LINE }}
    >
      <div className="flex items-center gap-4">
        <span
          className="inline-block rounded-full border-[1.5px] border-[#f0f0ee] px-[14px] py-[2px] text-[12px] font-medium leading-[1.4]"
        >
          demo
        </span>
        <span style={{ color: DIM }}>
          concept preview — all copy, works &amp; imagery are placeholders
        </span>
      </div>
      <span>selected work below ↓</span>
    </div>
  );
}

/* ---------- selected work — vol.01 ---------- */

export function WorkSection() {
  return (
    <section className="px-6 pb-28 pt-24 md:px-16" aria-label="selected work">
      <div
        className="mb-16 flex flex-wrap items-end justify-between gap-4 border-b pb-6"
        style={{ borderColor: LINE }}
      >
        <h2 className="text-[clamp(28px,3.4vw,44px)] font-medium leading-none tracking-[-0.01em]">
          selected work — vol.01
        </h2>
        <div className="flex gap-6 text-[13px] tracking-[0.02em]" style={{ color: DIM }}>
          <span>06 pieces</span>
          <span>2024 — 26</span>
          <span>lagos, ng</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-x-8 gap-y-20 lg:grid-cols-12">
        {WORKS.map((w) => (
          <figure key={w.id} className={`group ${w.span}`}>
            <div className={`overflow-hidden ${w.aspect}`}>
              <img
                src={w.src}
                alt={w.alt}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="h-full w-full select-none object-cover transition-transform duration-700 ease-out will-change-transform group-hover:scale-[1.045]"
              />
            </div>
            <figcaption className="mt-3 flex items-baseline justify-between gap-4 text-[13px] tracking-[0.02em]">
              <span>
                ({w.id}) {w.title}
              </span>
              <span style={{ color: DIM }}>{w.meta}</span>
            </figcaption>
            <div className="mt-1 text-[12px] tracking-[0.02em]" style={{ color: DIM }}>
              {w.location}
            </div>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ---------- about / statement ---------- */

export function AboutSection() {
  const facts: [string, string][] = [
    ["practice", "long-exposure photography"],
    ["based", "lagos, nigeria"],
    ["hours", "21:00 — 04:00, strictly"],
    ["equipment", "one camera, one tripod, no lights"],
  ];

  return (
    <section
      className="grid grid-cols-1 gap-y-10 border-t px-6 py-24 md:px-16 lg:grid-cols-12 lg:gap-x-8"
      style={{ borderColor: LINE }}
      aria-label="about"
    >
      <div className="lg:col-span-3">
        <span className="text-[13px] tracking-[0.02em]" style={{ color: DIM }}>
          ( about )
        </span>
      </div>
      <div className="lg:col-span-8 lg:col-start-5">
        <p className="max-w-[720px] text-justify text-[clamp(17px,1.6vw,21px)] leading-[1.6] tracking-[0.01em]">
          faruq is a night photographer working exclusively after dark. the
          practice treats the camera as a seismograph for light — the shutter
          opens, the city moves, and whatever passes through the frame writes
          itself onto the sensor. nothing is staged, lit, or repeated. each
          piece is a single exposure: a small negotiation between patience and
          chance, printed once and filed into the archive.
        </p>
        <dl className="mt-14 max-w-[720px]">
          {facts.map(([k, v]) => (
            <div
              key={k}
              className="flex items-baseline justify-between gap-6 border-t py-[14px] text-[14px] tracking-[0.02em]"
              style={{ borderColor: LINE }}
            >
              <dt style={{ color: DIM }}>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ---------- process index ---------- */

export function ProcessSection() {
  return (
    <section className="px-6 pb-28 md:px-16" aria-label="process">
      <div className="mb-10 flex items-baseline justify-between">
        <h2 className="text-[clamp(22px,2.6vw,32px)] font-medium tracking-[-0.01em]">
          method index
        </h2>
        <span className="text-[13px] tracking-[0.02em]" style={{ color: DIM }}>
          four rules, no others
        </span>
      </div>
      <div className="border-b" style={{ borderColor: LINE }}>
        {PROCESS.map((p) => (
          <div
            key={p.id}
            className="group flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-t py-6 transition-colors duration-300 hover:bg-[rgba(240,240,238,0.035)]"
            style={{ borderColor: LINE }}
          >
            <div className="flex items-baseline gap-8">
              <span className="text-[13px]" style={{ color: DIM }}>
                ({p.id})
              </span>
              <span className="text-[clamp(18px,2vw,26px)] font-medium tracking-[-0.01em] transition-transform duration-300 group-hover:translate-x-2">
                {p.name}
              </span>
            </div>
            <span className="text-[13px] tracking-[0.02em]" style={{ color: DIM }}>
              {p.note}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
