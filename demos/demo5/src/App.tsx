import { Fragment, useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  AtSign,
  BadgeCheck,
  Check,
  ChevronDown,
  CircleCheck,
  Globe,
  Mail,
  MapPin,
  Menu,
  PackageCheck,
  Phone,
  Plus,
  Rss,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react'

/**
 * CoreOs — Demo Website
 * A single-file demo site for a construction materials supplier.
 * Hero: full-screen video background, word-by-word staggered reveals.
 * Sections: products, stats, solutions, pricing, FAQ resources, quote form, footer.
 */

const VIDEO_URL =
  'https://cdn.sceneai.art/Hero%20Section%20Video/a8132a81-b526-4f91-8095-003ce931ecdd.mp4'

const PHONE_DISPLAY = '+1 (800) 555-0134'
const PHONE_HREF = 'tel:+18005550134'

const NAV_LINKS = [
  { label: 'Products', href: '#products', hasDropdown: false },
  { label: 'Pricing', href: '#pricing', hasDropdown: false },
  { label: 'Solutions', href: '#solutions', hasDropdown: true },
  { label: 'Resources', href: '#resources', hasDropdown: true },
]

const PRODUCTS = [
  {
    index: '01',
    title: 'Cement & Concrete',
    desc: 'Portland cement, ready-mix, and high-performance blends poured exactly to spec.',
    img: 'https://images.pexels.com/photos/37121348/pexels-photo-37121348.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    alt: 'Workers pouring concrete from a truck chute on a construction site',
  },
  {
    index: '02',
    title: 'Structural Steel',
    desc: 'Rebar, beams, and mesh — certified to ASTM standards and cut to length.',
    img: 'https://images.pexels.com/photos/46167/iron-rods-reinforcing-bars-rods-steel-bars-46167.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    alt: 'Stacked steel reinforcing bars',
  },
  {
    index: '03',
    title: 'Timber & Lumber',
    desc: 'Kiln-dried framing lumber and engineered wood, graded for structural loads.',
    img: 'https://images.pexels.com/photos/12278586/pexels-photo-12278586.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    alt: 'High stacks of wooden planks in a lumber yard',
  },
  {
    index: '04',
    title: 'Aggregates & Stone',
    desc: 'Crushed stone, gravel, and sand — washed, screened, and graded for any mix design.',
    img: 'https://images.pexels.com/photos/26925731/pexels-photo-26925731.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    alt: 'A shovel lying on a pile of graded gravel',
  },
]

const STATS = [
  { value: 2400, suffix: '+', label: 'Projects supplied' },
  { value: 98, suffix: '%', label: 'On-time delivery rate' },
  { value: 45, suffix: '', label: 'Distribution hubs' },
  { value: 32, suffix: '', label: 'Years in the trade' },
]

const SOLUTION_FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Certified & batch-tested',
    desc: 'Every load ships with mill certs and third-party lab results you can hand to an inspector.',
  },
  {
    icon: Truck,
    title: 'Just-in-time site delivery',
    desc: 'GPS-tracked fleets arrive in your pour window — no idle crews, no material sitting out.',
  },
  {
    icon: BadgeCheck,
    title: 'Dedicated account engineer',
    desc: 'One point of contact who knows your specs, your schedule, and your site constraints.',
  },
  {
    icon: PackageCheck,
    title: 'Full material traceability',
    desc: 'Scan any pallet to see origin, batch data, and chain of custody from quarry to site.',
  },
]

const PRICING = [
  {
    name: 'Crew',
    price: '$1,900',
    unit: '/project',
    blurb: 'For small residential jobs and remodels.',
    featured: false,
    features: [
      'Up to 15 tons of material',
      'Standard delivery windows',
      'Basic mix consultation',
      'Email support',
    ],
  },
  {
    name: 'Contractor',
    price: '$4,800',
    unit: '/project',
    blurb: 'For growing builders running active sites.',
    featured: true,
    features: [
      'Unlimited tonnage tiers',
      'Just-in-time scheduling',
      'Dedicated account engineer',
      'Priority 24/7 support',
    ],
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    unit: '',
    blurb: 'For multi-site and infrastructure work.',
    featured: false,
    features: [
      'Nationwide logistics',
      'Custom mix engineering',
      'On-site material testing',
      'SLA-backed delivery',
    ],
  },
]

const FAQS = [
  {
    q: 'How fast can you deliver materials to my site?',
    a: 'Standard orders ship within 48 hours from the nearest hub. Just-in-time scheduling lets you lock a delivery window down to the hour, and rush dispatch is available for critical pours in most metro areas.',
  },
  {
    q: 'Are your materials certified?',
    a: 'Yes. Every batch is tested and certified to ASTM, AASHTO, and ISO standards. Mill certificates and third-party lab reports are included with each delivery and archived in your account.',
  },
  {
    q: 'Do you offer contractor or bulk pricing?',
    a: 'Volume tiers start at 20 tons per month and scale with committed annual volume. Most contractors save 12–18% against list pricing, with consolidated billing across all of their job sites.',
  },
  {
    q: 'Can you engineer custom concrete mixes?',
    a: 'Our in-house materials lab designs mixes for specific strength, set time, and exposure requirements — from high-early foundations to architectural finishes. Trial batches are free on Contractor plans and above.',
  },
  {
    q: 'Which regions do you serve?',
    a: 'We operate 45 distribution hubs across the continental United States, with same-week delivery to most ZIP codes. Alaska, Hawaii, and cross-border projects are handled through our logistics partners.',
  },
]

const MARQUEE_ITEMS = [
  'Certified materials',
  '48-hour dispatch',
  'Nationwide delivery',
  'Bulk pricing tiers',
  'Custom mix lab',
  '24/7 site support',
]

/* -------------------------------------------------------------------------- */
/*  Word-by-word staggered animation component                                */
/* -------------------------------------------------------------------------- */
function AnimatedWords({
  text,
  baseDelay = 0,
  stagger = 0.08,
  duration = 0.9,
}: {
  text: string
  baseDelay?: number
  stagger?: number
  duration?: number
}) {
  const words = text.split(' ')

  return (
    <>
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom">
            <span
              className="hero-word inline-block will-change-transform"
              style={{
                animationDelay: `${baseDelay + i * stagger}s`,
                animationDuration: `${duration}s`,
              }}
            >
              {word}
            </span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </>
  )
}

/* -------------------------------------------------------------------------- */
/*  Scroll-reveal wrapper (IntersectionObserver, fires once)                  */
/* -------------------------------------------------------------------------- */
function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          obs.disconnect()
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Animated counter for the stats band                                       */
/* -------------------------------------------------------------------------- */
function Stat({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [n, setN] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        obs.disconnect()
        const start = performance.now()
        const dur = 1600
        const tick = (t: number) => {
          const p = Math.min(1, (t - start) / dur)
          const eased = 1 - Math.pow(1 - p, 3)
          setN(Math.round(eased * value))
          if (p < 1) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      },
      { threshold: 0.4 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [value])

  return (
    <div ref={ref} className="px-6 py-12 text-center md:py-16">
      <div className="text-4xl font-bold tracking-tight text-white tabular-nums md:text-5xl">
        {n.toLocaleString('en-US')}
        <span className="text-white/50">{suffix}</span>
      </div>
      <div className="mt-3 text-[12px] font-normal uppercase tracking-[0.18em] text-white/45">
        {label}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Logo — paths unchanged, fill -> currentColor (renders white via `color`)  */
/* -------------------------------------------------------------------------- */
function Logo() {
  return (
    <svg
      fill="currentColor"
      height="32"
      viewBox="0 0 145 48"
      width="96"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="CoreOs"
      role="img"
    >
      <g fill="currentColor">
        <path
          clipRule="evenodd"
          d="m15.2286 4.99951c-3.2154 0-6.18655 1.71539-7.79425 4.5l-5.7735 9.99999c-1.6076941 2.7846-1.607697 6.2154 0 9l5.7735 10c1.6077 2.7846 4.57885 4.5 7.79425 4.5h11.547c3.2154 0 6.1865-1.7154 7.7942-4.5l5.7735-10c1.6077-2.7846 1.6077-6.2154 0-9l-5.7735-9.99999c-1.6077-2.78461-4.5788-4.5-7.7942-4.5zm11.547 5.99999h-7.2169c-1.1547 0-1.8762 1.2499-1.298 2.2494 1.784 3.0838 3.5722 6.1653 5.3536 9.2506.5359.9282.5359 2.0718 0 3-1.7814 3.0854-3.5696 6.1668-5.3536 9.2506-.5782.9995.1433 2.2494 1.298 2.2494h7.2169c1.0718 0 2.0622-.5718 2.5981-1.5l5.7735-10c.5359-.9282.5359-2.0718 0-3l-5.7735-10c-.5359-.9282-1.5263-1.5-2.5981-1.5z"
          fillRule="evenodd"
        />
        <path d="m66.983 20.526h-4.536c-.513-1.809-1.809-2.781-3.645-2.781-2.781 0-4.374 2.322-4.374 6.102 0 3.807 1.566 6.048 4.374 6.048 1.728 0 3.078-.918 3.591-2.646h4.59c-.945 4.05-4.212 6.183-8.127 6.183-5.481 0-8.856-3.645-8.856-9.585s3.375-9.639 8.91-9.639c3.942 0 7.29 2.133 8.073 6.318z" />
        <path d="m75.1442 33.432c-4.401 0-7.128-2.916-7.128-7.695 0-4.941 2.808-7.722 7.128-7.722 4.401 0 7.155 2.97 7.155 7.722 0 4.914-2.835 7.695-7.155 7.695zm0-3.348c1.917 0 2.916-1.512 2.916-4.347 0-2.808-1.026-4.374-2.916-4.374s-2.889 1.539-2.889 4.374c0 2.808 1.026 4.347 2.889 4.347z" />
        <path d="m83.9439 33v-14.526h4.1309v2.025c.918-1.728 2.3221-2.484 3.8071-2.484.594 0 1.134.162 1.431.459v3.483c-.486-.108-.999-.162-1.647-.162-2.484 0-3.5911 1.404-3.5911 3.699v7.506z" />
        <path d="m107.851 28.221c-.756 3.348-3.456 5.211-7.02 5.211-4.5093 0-7.2903-2.916-7.2903-7.695 0-4.941 2.808-7.722 7.1283-7.722 4.347 0 7.074 2.889 7.074 7.641v.918h-9.9903c.216 2.322 1.296 3.564 3.0783 3.564 1.35 0 2.268-.594 2.7-1.917zm-7.182-6.912c-1.5393 0-2.5113.999-2.8353 2.889h5.6433c-.324-1.89-1.296-2.889-2.808-2.889z" />
        <path d="m118.324 33.432c-5.697 0-9.207-3.672-9.207-9.585 0-5.94 3.51-9.639 9.207-9.639 5.67 0 9.18 3.699 9.18 9.639 0 5.913-3.51 9.585-9.18 9.585zm0-3.537c2.997 0 4.752-2.268 4.752-6.048s-1.755-6.102-4.752-6.102c-3.024 0-4.779 2.295-4.779 6.102 0 3.78 1.755 6.048 4.779 6.048z" />
        <path d="m133.466 19.365c0 3.915 10.8.594 10.8 8.1 0 3.78-3.132 5.967-7.425 5.967-4.347 0-7.452-1.998-8.1-6.183h4.563c.351 1.809 1.62 2.808 3.564 2.808s2.97-.783 2.97-2.052c0-4.104-10.827-.972-10.827-8.235 0-3.078 2.565-5.562 7.074-5.562 3.807 0 7.101 1.809 7.668 6.048h-4.617c-.378-1.809-1.431-2.673-3.213-2.673-1.512 0-2.457.702-2.457 1.782z" />
      </g>
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*  Small building blocks                                                     */
/* -------------------------------------------------------------------------- */
function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-normal uppercase tracking-[0.28em] text-white/45">
      {children}
    </p>
  )
}

const inputClass =
  'w-full rounded-lg border border-white/15 bg-black/40 px-4 py-3 text-[14px] font-light text-white placeholder-white/35 outline-none transition-colors duration-300 focus:border-white/50'

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [videoReady, setVideoReady] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [submitted, setSubmitted] = useState(false)

  /* Header background once the user scrolls past the hero fold */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* Lock body scroll while the mobile menu is open */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  return (
    <div className="bg-black text-white antialiased">
      {/* ------------------------- Custom keyframes ------------------------- */}
      <style>{`
        html { scroll-behavior: smooth; }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(110%); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        @keyframes scrollHint {
          0%   { transform: scaleY(0); transform-origin: top; }
          45%  { transform: scaleY(1); transform-origin: top; }
          55%  { transform: scaleY(1); transform-origin: bottom; }
          100% { transform: scaleY(0); transform-origin: bottom; }
        }
        .hero-word {
          animation-name: fadeSlideUp;
          animation-fill-mode: both;
          animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hero-cta   { animation: fadeIn 1s ease-out both; animation-delay: 2.5s; }
        .menu-fade  { animation: fadeIn 0.35s ease-out both; }
        .hero-video { transition: opacity 1.4s ease-out; }
        .marquee-track { animation: marquee 32s linear infinite; }
        .marquee-track:hover { animation-play-state: paused; }
        .scroll-hint { animation: scrollHint 2.2s cubic-bezier(0.65, 0, 0.35, 1) infinite; }
        .reveal {
          opacity: 0;
          transform: translateY(28px);
          transition: opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1),
                      transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .reveal.is-visible { opacity: 1; transform: translateY(0); }
        @media (prefers-reduced-motion: reduce) {
          .hero-word, .hero-cta, .menu-fade { animation-duration: 0.01s !important; animation-delay: 0s !important; }
          .marquee-track, .scroll-hint { animation: none !important; }
          .hero-video, .reveal { transition: none !important; }
          .reveal { opacity: 1; transform: none; }
        }
      `}</style>

      {/* ---------------------------- Fixed header ---------------------------- */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
          scrolled
            ? 'border-b border-white/10 bg-black/75 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="flex items-center justify-between px-6 py-5 md:px-10 lg:px-14">
          <a href="#top" className="text-white" aria-label="CoreOs — home">
            <Logo />
          </a>

          {/* Center links — desktop only */}
          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="flex items-center gap-1 text-[14px] font-normal text-white/60 transition-colors duration-300 hover:text-white"
              >
                {link.label}
                {link.hasDropdown && (
                  <ChevronDown size={14} strokeWidth={2} className="mt-px opacity-70" />
                )}
              </a>
            ))}
          </nav>

          {/* Right side — desktop only */}
          <div className="hidden items-center gap-8 lg:flex">
            <a
              href={PHONE_HREF}
              className="flex items-center gap-2 text-[14px] font-normal text-white/60 transition-colors duration-300 hover:text-white"
            >
              <Phone size={14} strokeWidth={1.8} />
              {PHONE_DISPLAY}
            </a>
            <a
              href="#contact"
              className="text-[14px] font-normal text-white/60 transition-colors duration-300 hover:text-white"
            >
              Contact Us
            </a>
          </div>

          {/* Hamburger — mobile / tablet */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="p-2 -mr-2 text-white/80 transition-colors duration-300 hover:text-white lg:hidden"
          >
            <Menu size={24} strokeWidth={1.6} />
          </button>
        </div>
      </header>

      {/* -------------------------------- Hero -------------------------------- */}
      <section id="top" className="relative flex min-h-screen w-full flex-col overflow-hidden">
        {/* Video background layer */}
        <div className="absolute inset-0" aria-hidden="true">
          <video
            className={`hero-video h-full w-full object-cover ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
            src={VIDEO_URL}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            onLoadedData={() => setVideoReady(true)}
          />
          {/* Readability overlay */}
          <div className="absolute inset-0 bg-black/40" />
        </div>

        {/* Hero content — centered in the remaining viewport height */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-20 pt-28 text-center">
          <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.28em] text-white/55">
            Demo landing page
          </p>
          {/* Word animation starts at 0.5s */}
          <h1 className="text-[38px] font-bold leading-[1.06] tracking-tight text-white sm:text-[48px] md:text-[54px] lg:text-[62px]">
            <AnimatedWords text="Build Strong, Build Smart" baseDelay={0.5} stagger={0.1} />
          </h1>

          {/* Word animation starts at 1.4s. max-w-[330px] breaks the line right after "every" */}
          <p className="mt-6 max-w-[330px] text-[15px] font-light leading-relaxed text-white/80">
            <AnimatedWords
              text="High-quality construction materials for every project, from foundation to finish."
              baseDelay={1.4}
              stagger={0.05}
              duration={0.8}
            />
          </p>

          {/* Fades in at 2.5s, after the copy has finished animating */}
          <a
            href="#quote"
            className="hero-cta mt-9 inline-flex items-center rounded-full bg-white px-6 py-2.5 text-[14px] font-medium text-black shadow-lg shadow-black/25 transition-transform duration-300 ease-out hover:scale-105 active:scale-95"
          >
            Get a Quote
          </a>
        </div>

        {/* Scroll cue */}
        <div
          className="hero-cta absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3"
          aria-hidden="true"
        >
          <span className="text-[10px] font-normal uppercase tracking-[0.3em] text-white/45">
            Scroll
          </span>
          <span className="scroll-hint block h-10 w-px bg-white/50" />
        </div>
      </section>

      {/* ------------------------------ Marquee ------------------------------- */}
      <section aria-hidden="true" className="overflow-hidden border-y border-white/10 py-6">
        <div className="marquee-track flex w-max items-center gap-10">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="flex items-center gap-10">
              <span className="text-[12px] font-light uppercase tracking-[0.3em] text-white/50">
                {item}
              </span>
              <span className="h-1.5 w-1.5 rotate-45 bg-white/25" />
            </span>
          ))}
        </div>
      </section>

      {/* ------------------------------ Products ------------------------------ */}
      <section id="products" className="scroll-mt-24 px-6 py-24 md:px-10 md:py-32 lg:px-14">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <Reveal>
              <Eyebrow>Our materials</Eyebrow>
              <h2 className="mt-4 max-w-xl text-3xl font-bold leading-[1.1] tracking-tight md:text-5xl">
                Everything your project needs, from foundation to finish.
              </h2>
            </Reveal>
            <Reveal delay={120}>
              <p className="max-w-sm text-[15px] font-light leading-relaxed text-white/55">
                Four core material lines, one accountable supplier. Stocked deep, tested hard,
                delivered on your schedule.
              </p>
            </Reveal>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {PRODUCTS.map((product, i) => (
              <Reveal key={product.index} delay={(i % 2) * 100}>
                <a
                  href="#quote"
                  className="group block overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-colors duration-500 hover:border-white/25"
                >
                  <div className="overflow-hidden">
                    <img
                      src={product.img}
                      alt={product.alt}
                      loading="lazy"
                      className="aspect-[16/9] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 md:p-8">
                    <span className="text-[12px] font-normal tracking-[0.2em] text-white/35">
                      {product.index} /
                    </span>
                    <div className="mt-3 flex items-center justify-between gap-4">
                      <h3 className="text-xl font-semibold tracking-tight md:text-2xl">
                        {product.title}
                      </h3>
                      <ArrowUpRight
                        size={20}
                        strokeWidth={1.8}
                        className="shrink-0 text-white/40 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-white"
                      />
                    </div>
                    <p className="mt-3 text-[14px] font-light leading-relaxed text-white/55">
                      {product.desc}
                    </p>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------- Stats -------------------------------- */}
      <section className="border-y border-white/10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-white/10">
          {STATS.map((stat) => (
            <Stat key={stat.label} {...stat} />
          ))}
        </div>
      </section>

      {/* ----------------------------- Solutions ------------------------------ */}
      <section id="solutions" className="scroll-mt-24 px-6 py-24 md:px-10 md:py-32 lg:px-14">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <div className="overflow-hidden rounded-2xl border border-white/10">
              <img
                src="https://images.pexels.com/photos/19660456/pexels-photo-19660456.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
                alt="Construction cranes against a city skyline at dusk"
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </Reveal>

          <div>
            <Reveal>
              <Eyebrow>Solutions</Eyebrow>
              <h2 className="mt-4 text-3xl font-bold leading-[1.1] tracking-tight md:text-5xl">
                Supply chains that keep your crew moving.
              </h2>
              <p className="mt-5 max-w-md text-[15px] font-light leading-relaxed text-white/55">
                Materials are only half the job. We run the logistics, testing, and scheduling
                behind them — so your site never waits on a truck.
              </p>
            </Reveal>

            <div className="mt-10 space-y-7">
              {SOLUTION_FEATURES.map((feature, i) => (
                <Reveal key={feature.title} delay={i * 90}>
                  <div className="flex gap-5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04]">
                      <feature.icon size={18} strokeWidth={1.6} className="text-white/80" />
                    </span>
                    <div>
                      <h3 className="text-[15px] font-medium text-white">{feature.title}</h3>
                      <p className="mt-1.5 max-w-md text-[14px] font-light leading-relaxed text-white/55">
                        {feature.desc}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={360}>
              <a
                href="#contact"
                className="group mt-10 inline-flex items-center gap-2 text-[14px] font-normal text-white transition-colors duration-300 hover:text-white/70"
              >
                Talk to an expert
                <ArrowRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </a>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------ Pricing ------------------------------- */}
      <section
        id="pricing"
        className="scroll-mt-24 border-t border-white/10 px-6 py-24 md:px-10 md:py-32 lg:px-14"
      >
        <div className="mx-auto max-w-7xl">
          <Reveal className="text-center">
            <Eyebrow>Pricing</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold leading-[1.1] tracking-tight md:text-5xl">
              Simple plans, honest numbers.
            </h2>
            <p className="mx-auto mt-5 max-w-md text-[15px] font-light leading-relaxed text-white/55">
              Pick the tier that fits your pipeline. Upgrade, downgrade, or pause between projects
              — no lock-in.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {PRICING.map((tier, i) => (
              <Reveal key={tier.name} delay={i * 110}>
                <div
                  className={`flex h-full flex-col rounded-2xl border p-8 ${
                    tier.featured
                      ? 'border-white bg-white text-black'
                      : 'border-white/10 bg-white/[0.03] text-white'
                  }`}
                >
                  {tier.featured && (
                    <span className="mb-5 inline-flex w-fit rounded-full bg-black px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-white">
                      Most popular
                    </span>
                  )}
                  <h3 className="text-[15px] font-medium">{tier.name}</h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-4xl font-bold tracking-tight">{tier.price}</span>
                    {tier.unit && (
                      <span className={tier.featured ? 'text-black/50' : 'text-white/45'}>
                        {tier.unit}
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-3 text-[13px] font-light leading-relaxed ${
                      tier.featured ? 'text-black/60' : 'text-white/55'
                    }`}
                  >
                    {tier.blurb}
                  </p>
                  <ul className="mt-7 flex-1 space-y-3">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-[13.5px] font-light">
                        <Check
                          size={15}
                          strokeWidth={2.2}
                          className={`mt-0.5 shrink-0 ${
                            tier.featured ? 'text-black' : 'text-white/70'
                          }`}
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#quote"
                    className={`mt-8 inline-flex w-full items-center justify-center rounded-full px-6 py-3 text-[13px] font-medium transition-transform duration-300 hover:scale-[1.03] active:scale-95 ${
                      tier.featured
                        ? 'bg-black text-white'
                        : 'border border-white/25 text-white hover:border-white/60'
                    }`}
                  >
                    {tier.price === 'Custom' ? 'Contact Sales' : 'Get Started'}
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------- Resources ------------------------------ */}
      <section
        id="resources"
        className="scroll-mt-24 border-t border-white/10 px-6 py-24 md:px-10 md:py-32 lg:px-14"
      >
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <Eyebrow>Resources</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold leading-[1.1] tracking-tight md:text-5xl">
              Answers before you order.
            </h2>
            <p className="mt-5 max-w-sm text-[15px] font-light leading-relaxed text-white/55">
              Specs, certifications, lead times, and logistics — the questions every estimator
              asks, answered straight.
            </p>
          </Reveal>

          <div>
            {FAQS.map((faq, i) => {
              const isOpen = openFaq === i
              return (
                <Reveal key={faq.q} delay={i * 60}>
                  <div className="border-b border-white/10">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="flex w-full items-center justify-between gap-6 py-6 text-left"
                      aria-expanded={isOpen}
                    >
                      <span className="text-[15px] font-normal text-white md:text-base">
                        {faq.q}
                      </span>
                      <Plus
                        size={18}
                        strokeWidth={1.6}
                        className={`shrink-0 text-white/50 transition-transform duration-300 ${
                          isOpen ? 'rotate-45' : ''
                        }`}
                      />
                    </button>
                    <div
                      className={`grid transition-all duration-500 ease-out ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="max-w-2xl pb-6 text-[14px] font-light leading-relaxed text-white/55">
                          {faq.a}
                        </p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------- Quote -------------------------------- */}
      <section
        id="quote"
        className="scroll-mt-24 border-t border-white/10 px-6 py-24 md:px-10 md:py-32 lg:px-14"
      >
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-2 lg:items-start">
          <Reveal>
            <Eyebrow>Get a quote</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold leading-[1.1] tracking-tight md:text-5xl">
              Ready to build? Send the spec, we send the numbers.
            </h2>
            <p className="mt-5 max-w-md text-[15px] font-light leading-relaxed text-white/55">
              Tell us what you're pouring, framing, or paving. A real person — not a ticket queue
              — replies with pricing and lead times within one business day.
            </p>
            <div className="mt-10 space-y-5">
              <a
                href={PHONE_HREF}
                className="flex w-fit items-center gap-3 text-[14px] font-light text-white/60 transition-colors duration-300 hover:text-white"
              >
                <Phone size={16} strokeWidth={1.6} />
                {PHONE_DISPLAY}
              </a>
              <a
                href="mailto:quotes@coreos.build"
                className="flex w-fit items-center gap-3 text-[14px] font-light text-white/60 transition-colors duration-300 hover:text-white"
              >
                <Mail size={16} strokeWidth={1.6} />
                quotes@coreos.build
              </a>
            </div>
          </Reveal>

          <Reveal delay={140}>
            {submitted ? (
              <div className="flex flex-col items-center rounded-2xl border border-white/10 bg-white/[0.03] px-8 py-16 text-center">
                <CircleCheck size={40} strokeWidth={1.4} className="text-white" />
                <h3 className="mt-6 text-2xl font-semibold tracking-tight">Request received</h3>
                <p className="mt-3 max-w-sm text-[14px] font-light leading-relaxed text-white/55">
                  Thanks — your quote request is in. Our team will reach out within one business
                  day with pricing and delivery windows.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-8 inline-flex items-center rounded-full border border-white/25 px-6 py-2.5 text-[13px] font-medium text-white transition-colors duration-300 hover:border-white/60"
                >
                  Submit another request
                </button>
              </div>
            ) : (
              <form
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-8"
                onSubmit={(e) => {
                  e.preventDefault()
                  setSubmitted(true)
                }}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="mb-1.5 block text-[12px] font-normal text-white/50">
                      Full name
                    </label>
                    <input id="name" required placeholder="Jordan Miller" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-[12px] font-normal text-white/50">
                      Work email
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      placeholder="jordan@buildco.com"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="mb-1.5 block text-[12px] font-normal text-white/50">
                      Phone
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      placeholder="(555) 000-1234"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="type" className="mb-1.5 block text-[12px] font-normal text-white/50">
                      Project type
                    </label>
                    <select id="type" className={`${inputClass} appearance-none`} defaultValue="Commercial">
                      <option>Residential</option>
                      <option>Commercial</option>
                      <option>Industrial</option>
                      <option>Infrastructure</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="details" className="mb-1.5 block text-[12px] font-normal text-white/50">
                      Project details
                    </label>
                    <textarea
                      id="details"
                      rows={4}
                      placeholder="Tell us about the materials, quantities, and timeline…"
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-medium text-black transition-transform duration-300 hover:scale-[1.02] active:scale-95"
                >
                  Request a Quote
                  <ArrowRight size={15} />
                </button>
                <p className="mt-4 text-center text-[11px] font-light text-white/35">
                  Demo form — nothing is sent or stored.
                </p>
              </form>
            )}
          </Reveal>
        </div>
      </section>

      {/* ------------------------------- Footer ------------------------------- */}
      <footer id="contact" className="scroll-mt-24 border-t border-white/10 px-6 md:px-10 lg:px-14">
        <div className="mx-auto grid max-w-7xl gap-12 py-16 md:grid-cols-[1.6fr_1fr_1fr_1.3fr] md:py-20">
          <div>
            <span className="text-white">
              <Logo />
            </span>
            <p className="mt-5 max-w-xs text-[13.5px] font-light leading-relaxed text-white/50">
              High-quality construction materials for every project — sourced, tested, and
              delivered by people who've swung the hammer themselves.
            </p>
            <div className="mt-7 flex gap-3">
              {[
                { icon: Globe, label: 'Website' },
                { icon: AtSign, label: 'Social' },
                { icon: Rss, label: 'Blog' },
              ].map((social) => (
                <a
                  key={social.label}
                  href="#top"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/60 transition-all duration-300 hover:border-white/50 hover:text-white"
                >
                  <social.icon size={15} strokeWidth={1.6} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-[12px] font-medium uppercase tracking-[0.2em] text-white/40">
              Explore
            </h4>
            <ul className="mt-5 space-y-3">
              {NAV_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-[13.5px] font-light text-white/60 transition-colors duration-300 hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#quote"
                  className="text-[13.5px] font-light text-white/60 transition-colors duration-300 hover:text-white"
                >
                  Get a Quote
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[12px] font-medium uppercase tracking-[0.2em] text-white/40">
              Materials
            </h4>
            <ul className="mt-5 space-y-3">
              {PRODUCTS.map((product) => (
                <li key={product.index}>
                  <a
                    href="#products"
                    className="text-[13.5px] font-light text-white/60 transition-colors duration-300 hover:text-white"
                  >
                    {product.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[12px] font-medium uppercase tracking-[0.2em] text-white/40">
              Contact
            </h4>
            <ul className="mt-5 space-y-4">
              <li>
                <a
                  href={PHONE_HREF}
                  className="flex items-center gap-3 text-[13.5px] font-light text-white/60 transition-colors duration-300 hover:text-white"
                >
                  <Phone size={15} strokeWidth={1.6} className="shrink-0" />
                  {PHONE_DISPLAY}
                </a>
              </li>
              <li>
                <a
                  href="mailto:quotes@coreos.build"
                  className="flex items-center gap-3 text-[13.5px] font-light text-white/60 transition-colors duration-300 hover:text-white"
                >
                  <Mail size={15} strokeWidth={1.6} className="shrink-0" />
                  quotes@coreos.build
                </a>
              </li>
              <li className="flex items-start gap-3 text-[13.5px] font-light text-white/60">
                <MapPin size={15} strokeWidth={1.6} className="mt-0.5 shrink-0" />
                4200 Industrial Parkway
                <br />
                Gary, IN 46406
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl flex-col gap-3 border-t border-white/10 py-7 text-[12px] font-light text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 CoreOs Materials. All rights reserved.</span>
          <span>Built for builders, by builders.</span>
        </div>
      </footer>

      {/* ------------------------ Mobile overlay menu ------------------------ */}
      {menuOpen && (
        <div className="menu-fade fixed inset-0 z-[60] flex flex-col bg-black/95 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between px-6 py-5">
            <span className="text-white">
              <Logo />
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="p-2 -mr-2 text-white/80 transition-colors duration-300 hover:text-white"
            >
              <X size={24} strokeWidth={1.6} />
            </button>
          </div>

          <nav className="flex flex-1 flex-col items-start justify-center gap-7 px-8">
            {NAV_LINKS.map((link, i) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="hero-word flex items-center gap-2 text-3xl font-light text-white/85 transition-colors duration-300 hover:text-white"
                style={{ animationDelay: `${0.08 + i * 0.07}s`, animationDuration: '0.7s' }}
              >
                {link.label}
                {link.hasDropdown && (
                  <ChevronDown size={20} strokeWidth={1.8} className="text-white/40" />
                )}
              </a>
            ))}
          </nav>

          <div className="flex flex-col gap-5 px-8 pb-12">
            <a
              href={PHONE_HREF}
              className="hero-word flex items-center gap-3 text-[15px] font-light text-white/60 transition-colors duration-300 hover:text-white"
              style={{ animationDelay: '0.4s', animationDuration: '0.7s' }}
            >
              <Phone size={16} strokeWidth={1.6} />
              {PHONE_DISPLAY}
            </a>
            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className="hero-word inline-flex w-fit items-center rounded-full bg-white px-6 py-2.5 text-[14px] font-medium text-black transition-transform duration-300 hover:scale-105 active:scale-95"
              style={{ animationDelay: '0.48s', animationDuration: '0.7s' }}
            >
              Contact Us
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
