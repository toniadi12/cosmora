const steps = [
  {
    n: "01",
    title: "Create your account",
    desc: "Sign up with your work email. Workspace ready in seconds — no IT, no professional services.",
  },
  {
    n: "02",
    title: "Assign training",
    desc: "Pick from 1,000+ courses or upload your own. Assign by role, department, or individual in minutes.",
  },
  {
    n: "03",
    title: "Track and prove it",
    desc: "Live dashboards, auto certificates, and one-click compliance exports — always ready.",
  },
];

export function HowItWorks() {
  return (
    <section className="border-t border-forest-deep bg-forest-dark py-16 sm:py-30">
      <div className="mx-auto max-w-[960px] px-6 sm:px-20">
        <div data-anim className="mb-20">
          <div className="mb-4.5 font-mono text-[11px] uppercase tracking-[2px] text-text-secondary">
            How it works
          </div>
          <h2 className="text-[clamp(40px,5vw,56px)] font-extrabold leading-[1.08] tracking-[-1.5px] text-white-off">
            Up in three steps.
          </h2>
        </div>

        {steps.map((step, i) => (
          <div
            key={step.n}
            data-anim
            className={`grid grid-cols-[52px_1fr] items-start gap-5 border-t border-forest-deep py-8 sm:grid-cols-[96px_1fr] sm:gap-10 sm:py-12 ${
              i === steps.length - 1 ? "border-b" : ""
            }`}
          >
            <span className="font-sans text-[34px] font-extrabold leading-none text-forest-deep sm:text-[56px]">
              {step.n}
            </span>
            <div className="pt-1.5">
              <h3 className="mb-2.5 text-[22px] font-bold tracking-[-0.3px] text-white-off">
                {step.title}
              </h3>
              <p className="text-[15px] leading-[1.7] text-text-secondary">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
