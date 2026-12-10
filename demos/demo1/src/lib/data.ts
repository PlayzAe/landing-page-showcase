/* ---------- media helpers ---------- */

const CLEAN_ORIGINAL =
  "https://cdn.sceneai.art/Bg%20images/ddfc017a-6d87-42c8-b9d6-c068c2854910.png";
const GOLD_ORIGINAL =
  "https://cdn.sceneai.art/Bg%20images/27a6b99b-8093-439e-be9c-1c96311e8fb8.png";

export const HERO_ORIGINALS = { clean: CLEAN_ORIGINAL, gold: GOLD_ORIGINAL };

/** Serve hero art as resized WebP via a free image CDN (falls back to the
    original PNG at runtime if the CDN is unreachable). */
const wserv = (url: string, width: number, quality = 80) =>
  `https://images.weserv.nl/?url=${encodeURIComponent(
    url.replace(/^https?:\/\//, ""),
  )}&w=${width}&q=${quality}&output=webp`;

export const HERO_SRCS = {
  clean: wserv(CLEAN_ORIGINAL, 2000),
  gold: wserv(GOLD_ORIGINAL, 2000),
};

/** Swap to the untouched original if the optimized URL fails to load. */
export function fallbackToOriginal(
  e: React.SyntheticEvent<HTMLImageElement>,
  original: string,
) {
  const el = e.currentTarget;
  if (el.dataset.fbk) return;
  el.dataset.fbk = "1";
  el.src = original;
}

/* ---------- selected work (demo content) ---------- */

export interface Work {
  id: string;
  title: string;
  meta: string;
  location: string;
  src: string;
  alt: string;
  span: string; // grid placement classes (desktop)
  aspect: string; // aspect-ratio class
}

export const WORKS: Work[] = [
  {
    id: "01",
    title: "amber crossing",
    meta: "8s · f/11 · iso 100",
    location: "lagos island",
    src: "https://images.pexels.com/photos/8537024/pexels-photo-8537024.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    alt: "light trails crossing a city street at night",
    span: "lg:col-span-7",
    aspect: "aspect-[4/3]",
  },
  {
    id: "02",
    title: "northbound static",
    meta: "4s · f/8 · iso 200",
    location: "sabo, yaba",
    src: "https://images.pexels.com/photos/17673997/pexels-photo-17673997.jpeg?auto=compress&cs=tinysrgb&w=940&h=1410&fit=crop",
    alt: "vertical composition of night light trails on a city street",
    span: "lg:col-span-5 lg:mt-28",
    aspect: "aspect-[3/4]",
  },
  {
    id: "03",
    title: "terminal glow",
    meta: "6s · f/9 · iso 160",
    location: "oshodi interchange",
    src: "https://images.pexels.com/photos/14780175/pexels-photo-14780175.jpeg?auto=compress&cs=tinysrgb&w=940&h=1175&fit=crop",
    alt: "long exposure traffic lights glowing at an interchange",
    span: "lg:col-span-5",
    aspect: "aspect-[4/5]",
  },
  {
    id: "04",
    title: "green hour",
    meta: "10s · f/13 · iso 100",
    location: "ikoyi link bridge",
    src: "https://images.pexels.com/photos/5134745/pexels-photo-5134745.jpeg?auto=compress&cs=tinysrgb&w=940&h=1410&fit=crop",
    alt: "empty night road washed in green city light",
    span: "lg:col-span-7 lg:mt-28",
    aspect: "aspect-[16/10]",
  },
  {
    id: "05",
    title: "red river, going home",
    meta: "15s · f/16 · iso 64",
    location: "third mainland",
    src: "https://images.pexels.com/photos/1235528/pexels-photo-1235528.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    alt: "a river of red tail light traced across the frame",
    span: "lg:col-span-7",
    aspect: "aspect-[4/3]",
  },
  {
    id: "06",
    title: "market neon drift",
    meta: "12s · f/14 · iso 80",
    location: "balogun, after close",
    src: "https://images.pexels.com/photos/734775/pexels-photo-734775.jpeg?auto=compress&cs=tinysrgb&w=940&h=1410&fit=crop",
    alt: "neon and headlights smeared across a busy night street",
    span: "lg:col-span-5 lg:mt-28",
    aspect: "aspect-[3/4]",
  },
];

export const PROCESS: { id: string; name: string; note: string }[] = [
  { id: "01", name: "long exposure", note: "2 — 30 seconds, shutter left open" },
  { id: "02", name: "moving light", note: "traffic, torches, neon — never staged" },
  { id: "03", name: "camera movement", note: "icm & swipe, the frame as brush" },
  { id: "04", name: "single after-dark rule", note: "21:00 — 04:00, no exceptions" },
];
