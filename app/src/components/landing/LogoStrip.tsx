const widths = [84, 70, 98, 76, 90, 64];

export function LogoStrip() {
  return (
    <section className="border-b border-border-light bg-white-off py-11">
      <div className="mx-auto max-w-[960px] px-6 sm:px-20">
        <p
          data-anim
          className="mb-5 text-center text-[11px] font-semibold uppercase tracking-[2px] text-text-tertiary"
        >
          Trusted by training teams at
        </p>
        <div data-anim className="flex flex-wrap items-center justify-center gap-6 sm:gap-12">
          {widths.map((w, i) => (
            <div key={i} className="h-[19px] rounded-[3px] bg-border-light" style={{ width: w }} />
          ))}
        </div>
      </div>
    </section>
  );
}
