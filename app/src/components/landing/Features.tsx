"use client";

import { useEffect, useRef } from "react";

/* Stacking cards: each card scales + fades as the next overlaps it,
   using its own sticky-top offset (80 / 96 / 112px) per design. */
export function Features() {
  const cardsRef = useRef<HTMLElement[]>([]);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      for (const el of cardsRef.current) {
        if (!el) continue;
        const stickyTop = parseFloat(getComputedStyle(el).top) || 0;
        const overshoot = stickyTop - el.getBoundingClientRect().top;
        if (overshoot > 0) {
          const k = Math.min(1, overshoot / 300);
          el.style.transform = `scale(${(1 - k * 0.04).toFixed(3)})`;
          el.style.opacity = (1 - k * 0.3).toFixed(3);
        } else {
          el.style.transform = "";
          el.style.opacity = "";
        }
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const cards = [
    {
      accent: "#2D3630",
      accentBg: "rgba(45,54,48,.08)",
      tag: "Course Catalog",
      title: ["1,000+ courses,", "ready to assign."],
      desc: "Browse compliance, onboarding, leadership, and technical courses — all pre-built, all configurable to your brand.",
      initials: "SR",
      name: "Sophia Reyes",
      role: "Content Lead",
      stat: "1,000+",
      statLabel: "courses",
      top: "top-20",
      visual: <CatalogVisual />,
    },
    {
      accent: "#868B86",
      accentBg: "rgba(134,139,134,.1)",
      tag: "Progress Tracking",
      title: ["Progress you", "can act on."],
      desc: "Real-time dashboards show exactly where everyone stands — by team, role, or individual. No more spreadsheets.",
      initials: "LP",
      name: "Liam Park",
      role: "Analytics Lead",
      stat: "98%",
      statLabel: "completion avg",
      top: "top-24",
      visual: <ProgressVisual />,
    },
    {
      accent: "#4a5e52",
      accentBg: "rgba(74,94,82,.1)",
      tag: "Compliance Reports",
      title: ["Audit-ready", "in one click."],
      desc: "Generate compliance reports for ISO, GDPR, and SOC 2 without calling IT. Always ready for the next audit.",
      initials: "AC",
      name: "Aria Chen",
      role: "Compliance Lead",
      stat: "1-click",
      statLabel: "export",
      top: "top-28",
      visual: <ComplianceVisual />,
    },
  ];

  return (
    <section className="bg-white-off px-5 py-16 sm:px-14 sm:py-30">
      <div className="mx-auto max-w-[1200px]">
        <div data-anim className="mb-20">
          <div className="mb-4 font-mono text-[11px] uppercase tracking-[2px] text-text-tertiary">
            Built for teams
          </div>
          <h2 className="text-[clamp(36px,5vw,60px)] font-extrabold leading-[1.05] tracking-[-2px] text-forest-dark">
            Everything your team
            <br />
            <em className="font-medium italic text-text-secondary">needs to stay ahead.</em>
          </h2>
        </div>

        <div>
          {cards.map((c, i) => (
            <article
              key={c.tag}
              ref={(el) => {
                if (el) cardsRef.current[i] = el;
              }}
              className={`sticky ${c.top} mb-6 grid origin-top grid-cols-1 gap-8 overflow-hidden rounded-[26px] border border-border-mid bg-white-off p-6 will-change-transform sm:p-11 lg:grid-cols-[1.1fr_1fr] lg:gap-12`}
              style={{ zIndex: i + 1 }}
            >
              <div className="flex flex-col justify-between gap-6">
                <div>
                  <div
                    className="mb-5 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5"
                    style={{ background: c.accentBg }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.accent }} />
                    <span className="text-xs font-semibold" style={{ color: c.accent }}>
                      {c.tag}
                    </span>
                  </div>
                  <h3 className="mb-4 text-[clamp(28px,3.4vw,44px)] font-extrabold leading-[1.05] tracking-[-1.2px] text-forest-dark">
                    {c.title[0]}
                    <br />
                    {c.title[1]}
                  </h3>
                  <p className="max-w-[380px] text-[15px] leading-[1.65] text-text-secondary">{c.desc}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3.5">
                  <span
                    className="grid h-[34px] w-[34px] flex-none place-items-center rounded-full text-[13px] font-bold text-white-off"
                    style={{ background: c.accent }}
                  >
                    {c.initials}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-forest-dark">{c.name}</div>
                    <div className="text-xs text-text-secondary">{c.role}</div>
                  </div>
                  <div className="ml-auto whitespace-nowrap text-2xl font-extrabold tracking-[-1px] text-forest-dark">
                    {c.stat}
                    <span className="ml-1 text-sm font-medium tracking-normal text-text-secondary">
                      {c.statLabel}
                    </span>
                  </div>
                </div>
              </div>

              {c.visual}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CatalogVisual() {
  const cards = [
    { top: "#2D3630", w: "88%", fill: "65%", fillColor: "#2D3630" },
    { top: "#4a5e52", w: "76%", fill: "30%", fillColor: "#868B86" },
    { top: "#3d4e44", w: "82%", fill: "0%", fillColor: "#868B86" },
    { top: "#576660", w: "72%", fill: "88%", fillColor: "#2D3630" },
  ];
  return (
    <div className="flex min-h-[280px] flex-col overflow-hidden rounded-[16px] border border-border-mid bg-forest-dark/[0.05]">
      <div className="flex gap-1.5 border-b border-border-mid px-4 py-3.5">
        <div className="rounded-full bg-forest-dark px-3 py-1 text-[11px] font-bold text-white-off">All</div>
        <div className="rounded-full border border-border-mid px-3 py-1 text-[11px] text-text-secondary">Required</div>
        <div className="rounded-full border border-border-mid px-3 py-1 text-[11px] text-text-secondary">Optional</div>
      </div>
      <div className="grid flex-1 grid-cols-2 gap-2.5 p-4">
        {cards.map((c, i) => (
          <div key={i} className="overflow-hidden rounded-[10px] border border-border-mid bg-white-off">
            <div className="h-16" style={{ background: c.top }} />
            <div className="p-2.5">
              <div className="mb-1.5 h-[7px] rounded bg-border-mid" style={{ width: c.w }} />
              <div className="h-1.5 overflow-hidden rounded bg-border-light">
                <div className="h-full rounded" style={{ width: c.fill, background: c.fillColor }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProgressVisual() {
  return (
    <div className="flex min-h-[280px] flex-col gap-3 rounded-[16px] border border-border-mid bg-[rgba(134,139,134,.07)] p-5">
      <div className="grid grid-cols-3 gap-2">
        {["4", "12", "68%"].map((v, i) => (
          <div key={v} className="rounded-[9px] border border-border-mid bg-white-off p-2.5">
            <div className="text-lg font-extrabold leading-none text-forest-dark">{v}</div>
            <div className="mt-1.5 h-[5px] rounded bg-border-light" style={{ width: ["65%", "58%", "75%"][i] }} />
          </div>
        ))}
      </div>
      <div className="flex-1 rounded-[11px] border border-border-mid bg-white-off p-3.5">
        <div className="mb-3.5 h-[7px] w-24 rounded bg-forest-dark" />
        <div className="flex flex-col gap-2.5">
          {[
            { w: "48%", color: "#2D3630", label: "130px" },
            { w: "72%", color: "#868B86", label: "110px" },
            { w: "30%", color: "#A0A6A3", label: "150px" },
          ].map((r, i) => (
            <div key={i}>
              <div className="mb-1.5 h-1.5 rounded bg-border-mid" style={{ width: r.label }} />
              <div className="h-2 overflow-hidden rounded bg-border-light">
                <div className="h-full" style={{ width: r.w, background: r.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ComplianceVisual() {
  return (
    <div className="flex min-h-[280px] flex-col gap-3 rounded-[16px] border border-border-mid bg-[rgba(74,94,82,.07)] p-5">
      <div className="flex items-center justify-between">
        <div className="h-2 w-28 rounded bg-forest-dark" />
        <div className="rounded-[7px] bg-forest-dark px-3.5 py-1.5">
          <div className="h-1.5 w-11 rounded bg-white-off" />
        </div>
      </div>
      <div className="flex-1 rounded-[11px] border border-border-mid bg-white-off p-3.5">
        <div className="mb-3 h-[7px] w-[72px] rounded bg-forest-dark" />
        <div className="flex flex-col gap-2.5">
          {[
            { v: "92%", w: "92%", color: "#2D3630" },
            { v: "74%", w: "74%", color: "#868B86" },
            { v: "58%", w: "58%", color: "#A0A6A3" },
          ].map((r) => (
            <div key={r.v} className="flex items-center gap-2">
              <div className="h-1 w-14 flex-none rounded bg-border-mid" />
              <div className="h-4 flex-1 overflow-hidden rounded bg-border-light">
                <div className="h-full" style={{ width: r.w, background: r.color }} />
              </div>
              <span className="flex-none text-[11px] font-bold text-forest-dark">{r.v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
