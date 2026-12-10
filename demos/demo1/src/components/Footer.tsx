const LINE = "rgba(240,240,238,0.16)";
const DIM = "rgba(240,240,238,0.55)";

export default function Footer() {
  return (
    <footer className="px-6 pb-10 pt-24 md:px-16" aria-label="footer">
      <div
        className="flex flex-wrap items-end justify-between gap-x-10 gap-y-8 border-t pt-16"
        style={{ borderColor: LINE }}
      >
        <div>
          <div className="text-[13px] tracking-[0.02em]" style={{ color: DIM }}>
            ( contact )
          </div>
          <div className="mt-3 flex flex-col gap-1 text-[15px] font-medium tracking-[0.02em]">
            <a href="mailto:hello@faruq.studio">hello@faruq.studio</a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer">
              @faruq.archive
            </a>
          </div>
        </div>

        <div className="text-[13px] leading-[1.7] tracking-[0.02em]" style={{ color: DIM }}>
          demo website — concept build
          <br />
          react + vite + tailwind, set in archivo
        </div>

        <div className="text-[13px] leading-[1.7] tracking-[0.02em]" style={{ color: DIM }}>
          imagery — sceneai.art &amp; pexels
          <br />
          placeholder credits only
        </div>

        <div className="flex items-baseline gap-8 text-[14px] tracking-[0.02em]">
          <a href="#top">back to top ↑</a>
          <span style={{ color: DIM }}>©2026</span>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="mt-16 select-none overflow-hidden whitespace-nowrap text-[clamp(88px,17.5vw,264px)] font-medium leading-[0.82] tracking-[-0.035em]"
      >
        faruq®
      </div>

      <div
        className="mt-8 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-t pt-5 text-[12px] tracking-[0.02em]"
        style={{ borderColor: LINE, color: DIM }}
      >
        <span>night work only — 21:00 / 04:00</span>
        <span>visual archive, vol.01</span>
        <span>this is a demonstration build</span>
      </div>
    </footer>
  );
}
