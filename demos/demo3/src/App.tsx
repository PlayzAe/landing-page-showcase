import type { CSSProperties, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "./utils/cn";

/* ------------------------------------------------------------------ */
/*  Footage                                                            */
/* ------------------------------------------------------------------ */
const VIDEO_URL =
  "https://cdn.sceneai.art/Hero%20Section%20Video/ab1347aa-b8fc-4f38-ac9d-9a6238bf8647.mov";
const POSTER_URL = `${import.meta.env.BASE_URL}images/jet-poster.jpg`;

/* ------------------------------------------------------------------ */
/*  Copy                                                               */
/* ------------------------------------------------------------------ */
const NAV_LINKS = ["Fleet", "Services", "Safety", "About us"];

type Token = { t: string; serif?: boolean };

const HEADLINE: Token[][] = [
  [{ t: "Gulfstream" }, { t: "Charters" }],
  [{ t: "On" }, { t: "Your", serif: true }, { t: "Schedule" }],
];

const DESCRIPTION =
  "From first call to final descent, every detail is composed around you: the aircraft, the crew, the hour of departure.";

/* ------------------------------------------------------------------ */
/*  Choreography — smooth step-by-step                                 */
/* ------------------------------------------------------------------ */
const OVERLINE_AT = 320;
const HEAD_AT = 500;
const HEAD_STEP = 120;
const HEAD_WORDS = HEADLINE.flat().length;

const DESC_AT = HEAD_AT + HEAD_WORDS * HEAD_STEP + 220;
const DESC_STEP = 40;
const DESC_WORDS = DESCRIPTION.split(" ").length;

const CTA_AT = DESC_AT + DESC_WORDS * DESC_STEP + 240;
const SUB_AT = CTA_AT + 140;
const META_AT = CTA_AT + 260;

const ease: CSSProperties = { animationTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)" };

/* ------------------------------------------------------------------ */
/*  A single animated word                                             */
/* ------------------------------------------------------------------ */
function Word({
  children,
  delay,
  serif = false,
}: {
  children: ReactNode;
  delay: number;
  serif?: boolean;
}) {
  return (
    <span
      className={cn("word", serif && "serif-word")}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Header — sits in the white frame, outside the video card           */
/* ------------------------------------------------------------------ */
function Header() {
  return (
    <header className="header-in relative z-10 flex shrink-0 items-center justify-between px-2 py-3.5 md:px-4 md:py-4">
      <div className="flex items-center gap-2">
        <a
          href="#"
          className="select-none text-[20px] font-medium tracking-[-0.02em] text-neutral-950"
        >
          JetCrest
        </a>
        <span className="rounded-full border border-neutral-200 px-2 py-1 text-[8px] font-medium uppercase tracking-[0.08em] text-neutral-500">
          Demo landing page
        </span>
      </div>

      {/* Center — perfectly centered nav */}
      <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 md:flex">
        {NAV_LINKS.map((link) => (
          <a
            key={link}
            href="#"
            className="group relative text-[14px] font-normal text-neutral-500 transition-colors duration-300 hover:text-neutral-950"
          >
            {link}
            <span className="absolute -bottom-1 left-0 h-px w-0 bg-neutral-950 transition-all duration-300 ease-out group-hover:w-full" />
          </a>
        ))}
      </nav>

      {/* Right — black pill */}
      <a
        href="#"
        className="rounded-full bg-neutral-950 px-4 py-2 text-[13px] font-medium text-white shadow-[0_12px_30px_-10px_rgba(0,0,0,0.4)] transition-all duration-300 ease-out hover:-translate-y-px hover:bg-black hover:shadow-[0_16px_36px_-10px_rgba(0,0,0,0.45)] md:px-5 md:py-2.5 md:text-[14px]"
      >
        Request a quote
      </a>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero — the nested video card                                       */
/* ------------------------------------------------------------------ */
function Hero() {
  let headIndex = 0;

  return (
    <main className="relative min-h-0 flex-1 overflow-hidden rounded-[28px] bg-neutral-950 ring-1 ring-black/5 md:rounded-[48px]">
      {/* Background footage */}
      <video
        className="video-drift absolute inset-0 h-full w-full object-cover"
        src={VIDEO_URL}
        poster={POSTER_URL}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />

      {/* Vignette — transparent top to 50% black at the base */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.18) 38%, rgba(0,0,0,0) 62%), linear-gradient(to bottom, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0) 26%)",
        }}
      />

      {/* Content — centered horizontally, anchored to the bottom */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-end px-5 pb-7 text-center md:px-10 md:pb-11">
        {/* Overline */}
        <div
          className="rise mb-4 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.42em] text-white/70 md:mb-5 md:text-[11px]"
          style={{ animationDelay: `${OVERLINE_AT}ms`, ...ease }}
        >
          <span className="h-px w-6 bg-white/35 md:w-9" />
          Private Gulfstream Charter
          <span className="h-px w-6 bg-white/35 md:w-9" />
        </div>

        {/* Headline */}
        <h1
          className="text-[40px] font-light leading-[1.06] tracking-[-0.025em] text-white md:text-[76px] md:leading-[1.02]"
          style={{ textShadow: "0 2px 10px rgba(0,0,0,0.3)" }}
        >
          {HEADLINE.map((line, li) => (
            <span key={li} className="block">
              {line.map((token, ti) => {
                const delay = HEAD_AT + headIndex * HEAD_STEP;
                headIndex += 1;
                return (
                  <span key={ti}>
                    <Word delay={delay} serif={token.serif}>
                      {token.t}
                    </Word>
                    {ti < line.length - 1 ? " " : ""}
                  </span>
                );
              })}
            </span>
          ))}
        </h1>

        {/* Description */}
        <p className="mt-4 max-w-[440px] text-[15px] font-normal leading-[1.72] text-white/90 md:mt-5">
          {DESCRIPTION.split(" ").map((word, i) => (
            <span key={i}>
              <Word delay={DESC_AT + i * DESC_STEP}>{word}</Word>
              {i < DESC_WORDS - 1 ? " " : ""}
            </span>
          ))}
        </p>

        {/* CTA */}
        <a
          href="#"
          className="rise group mt-6 inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-[15px] font-medium text-neutral-950 shadow-[0_20px_55px_-14px_rgba(0,0,0,0.6)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_26px_65px_-14px_rgba(0,0,0,0.65)] md:mt-8 md:px-8 md:py-4"
          style={{ animationDelay: `${CTA_AT}ms`, ...ease }}
        >
          Instant Charter Request
          <ArrowRight
            className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1"
            strokeWidth={2}
          />
        </a>

        {/* Trust line */}
        <p
          className="rise mt-3.5 text-[11px] font-normal tracking-[0.14em] text-white/60 md:text-[12px]"
          style={{ animationDelay: `${SUB_AT}ms`, ...ease }}
        >
          Airborne in as little as four hours — response within 15 minutes
        </p>
      </div>

      {/* Quiet spec notes in the lower corners */}
      <div
        className="rise pointer-events-none absolute inset-x-0 bottom-7 z-10 hidden items-end justify-between px-10 text-[10px] font-medium uppercase tracking-[0.32em] text-white/50 lg:flex"
        style={{ animationDelay: `${META_AT}ms`, ...ease }}
      >
        <span>N715JC — G650ER</span>
        <span>Range 7,500 NM · 24/7 Concierge</span>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/*  Frame — white page, constant padding, nested card                  */
/* ------------------------------------------------------------------ */
export default function App() {
  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-white p-[10px] md:p-5">
      <Header />
      <Hero />
    </div>
  );
}
