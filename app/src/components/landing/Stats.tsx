"use client";

import { useEffect, useRef, useState } from "react";

const stats = [
  { target: 500, suffix: "+", label: "Enterprise customers worldwide" },
  { target: 2, suffix: "M+", label: "Active learners on the platform" },
  { target: 98, suffix: "%", label: "Average course completion rate" },
];

export function Stats() {
  const sectionRef = useRef<HTMLElement>(null);
  const [values, setValues] = useState(stats.map(() => 0));

  /* Count up once when the section enters the viewport (easeOutCubic, 1.4s) */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let done = false;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting || done) return;
          done = true;
          stats.forEach((stat, i) => {
            let start: number | null = null;
            const tick = (ts: number) => {
              if (start === null) start = ts;
              const p = Math.min(1, (ts - start) / 1400);
              const ease = 1 - Math.pow(1 - p, 3);
              setValues((prev) => {
                const next = [...prev];
                next[i] = Math.round(ease * stat.target);
                return next;
              });
              if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          });
        });
      },
      { threshold: 0.5 },
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="border-b border-border-light bg-white-off py-16 sm:py-30">
      <div className="mx-auto grid max-w-[1000px] grid-cols-1 gap-10 px-8 sm:grid-cols-3 sm:gap-0 sm:px-20">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            data-anim
            className={`sm:px-12 ${i < stats.length - 1 ? "sm:border-r sm:border-border-mid" : ""}`}
          >
            <div className="mb-2.5 font-sans text-[52px] font-extrabold leading-none tracking-[-3px] text-forest-dark sm:text-[72px]">
              {values[i]}
              {stat.suffix}
            </div>
            <p className="text-[15px] leading-[1.5] text-text-secondary">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
