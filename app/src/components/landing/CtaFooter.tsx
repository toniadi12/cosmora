const columns = [
  { title: "Product", links: ["Features", "Pricing", "Roadmap", "Changelog"] },
  { title: "Resources", links: ["Blog", "Webinars", "Docs", "API"] },
  { title: "Company", links: ["About", "Careers", "Press", "Contact"] },
];

export function CtaFooter() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest-dark px-6 py-24 text-center sm:px-20 sm:py-40">
        <div className="relative z-10 mx-auto max-w-[760px]">
          <h2
            data-anim
            className="mb-5.5 text-[clamp(38px,10vw,80px)] font-extrabold leading-[1.03] tracking-[-2.5px] text-white-off text-balance"
          >
            Start your free
            <br />
            30-day trial.
          </h2>
          <p data-anim className="mb-11 text-[18px] leading-[1.6] text-text-secondary">
            No credit card. No setup fee. Cancel anytime.
          </p>
          <div data-anim className="flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="/register"
              className="rounded-full bg-white-off px-10 py-4 text-[15px] font-bold text-forest-dark transition-transform hover:scale-[1.03]"
            >
              Get started free
            </a>
            <button className="rounded-full border border-text-tertiary/40 px-8 py-4 text-[15px] font-semibold text-border-mid transition-colors hover:bg-white-off/5">
              Talk to sales
            </button>
          </div>
        </div>
      </section>

      <footer className="relative overflow-hidden border-t border-forest-deep bg-forest-dark px-6 pb-10 pt-16 sm:px-20">
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-[4vw] -right-[2vw] select-none font-sans text-[clamp(120px,18vw,320px)] font-extrabold leading-[0.85] tracking-[-0.06em] text-white-off/[0.04]"
        >
          Cosmo.
        </div>

        <div className="relative mx-auto max-w-[1280px]">
          <div className="mb-14 grid grid-cols-1 gap-14 md:grid-cols-[2fr_1fr_1fr_1fr]">
            <div>
              <div className="mb-4.5 flex items-center gap-2.5">
                <div className="grid h-[26px] w-[26px] place-items-center rounded-[7px] bg-white-off">
                  <div className="h-3 w-3 rounded-[3px] bg-forest-dark" />
                </div>
                <span className="text-[15px] font-extrabold tracking-[-0.3px] text-white-off">Cosmora</span>
              </div>
              <p className="mb-5.5 max-w-[240px] text-[14px] leading-[1.7] text-text-secondary">
                The LMS your people actually want to use. Built for HR teams, loved by employees.
              </p>
              <div className="flex gap-2.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-[30px] w-[30px] rounded-[8px] bg-forest-deep" />
                ))}
              </div>
            </div>

            {columns.map((col) => (
              <div key={col.title}>
                <div className="mb-4 text-[11px] font-bold uppercase tracking-[1px] text-white-off">
                  {col.title}
                </div>
                <div className="flex flex-col gap-2.75">
                  {col.links.map((link) => (
                    <span
                      key={link}
                      className="cursor-pointer text-[14px] text-text-secondary transition-colors hover:text-white-off"
                    >
                      {link}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-forest-deep pt-6">
            <span className="text-[13px] text-text-secondary">© 2026 Cosmora, Inc. All rights reserved.</span>
            <div className="flex gap-5.5">
              {["Privacy", "Terms", "Cookies"].map((link) => (
                <span key={link} className="cursor-pointer text-[13px] text-text-secondary hover:text-white-off">
                  {link}
                </span>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
