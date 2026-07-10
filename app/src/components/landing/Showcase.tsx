"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

const stages = [
  {
    title: "Katalog training\nyang lengkap.",
    desc: "Browse 1,000+ kursus untuk compliance, onboarding, dan leadership — semua pre-built, semua bisa dikustomisasi.",
  },
  {
    title: "Progress yang\nterukur, nyata.",
    desc: "Dashboard real-time menampilkan posisi setiap orang — per tim, role, atau individu. Tanpa spreadsheet.",
  },
  {
    title: "Compliance report.\nSatu klik.",
    desc: "ISO, GDPR, SOC 2 — laporan audit siap kapan saja, tanpa bantuan IT. Export PDF langsung dari dashboard.",
  },
  {
    title: "Sertifikat yang\nbermakna.",
    desc: "Auto-issued saat selesai, bisa di-share ke LinkedIn, dan diverifikasi. Dinilai instruktur — bukan auto-grader.",
  },
];

export function Showcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const section = sectionRef.current;
      const card = cardRef.current;
      if (!section || !card) return;

      const rect = section.getBoundingClientRect();
      const scrollable = section.offsetHeight - window.innerHeight;
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));

      const rotY = -18 + p * 36;
      const rotX = 8 - p * 12;
      const scale = 0.86 + p * 0.18;
      const ty = -(p * 18);
      card.style.transform = `translateY(${ty}px) scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg)`;

      setStage(Math.min(3, Math.floor(p * 3.999)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[400vh] bg-forest-dark">
      <div
        className="sticky top-0 mx-auto grid h-screen max-w-[1280px] grid-cols-1 items-center gap-8 px-6 sm:px-16 lg:grid-cols-2 lg:gap-12"
        style={{ perspective: 1400 }}
      >
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[2px] text-text-secondary">
            <span>Platform Features</span>
            <span>·</span>
            <span className="font-semibold text-text-tertiary">Cosmo</span>
          </div>

          <div className="relative min-h-[320px]">
            {stages.map((s, i) => (
              <div
                key={i}
                className={cn(
                  "absolute inset-0 transition-all duration-500",
                  stage === i ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
                )}
              >
                <h2 className="mb-4 whitespace-pre-line text-[clamp(40px,5vw,68px)] font-extrabold leading-[1.04] tracking-[-2px] text-white-off">
                  {s.title}
                </h2>
                <p className="max-w-[440px] text-[17px] leading-[1.6] text-text-secondary">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {stages.map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  stage === i ? "w-6 bg-white-off" : "w-1.5 bg-white-off/25",
                )}
              />
            ))}
          </div>
        </div>

        <div className="grid place-items-center" style={{ transformStyle: "preserve-3d" }}>
          <div
            ref={cardRef}
            className="relative aspect-[3/4] w-[min(400px,90%)] overflow-hidden rounded-[28px] will-change-transform"
            style={{
              background: "linear-gradient(155deg,#3d5248 0%,#2D3630 100%)",
              boxShadow: "0 32px 80px rgba(0,0,0,.45),0 8px 24px rgba(0,0,0,.25)",
            }}
          >
            <div
              className="pointer-events-none absolute inset-0 z-10 rounded-[28px]"
              style={{ background: "radial-gradient(110% 70% at 35% 20%,rgba(253,254,253,.18) 0%,transparent 55%)" }}
            />
            <div className="absolute inset-0 p-7">
              {stages.map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "absolute inset-0 p-7 transition-opacity duration-500",
                    stage === i ? "opacity-100" : "opacity-0",
                  )}
                >
                  <ShowcaseFrame index={i} />
                </div>
              ))}
            </div>

            <div
              className="absolute inset-x-0 bottom-0 flex items-center justify-between px-6 pb-5 pt-4"
              style={{ background: "linear-gradient(to top,rgba(45,54,48,.8) 0%,transparent 100%)" }}
            >
              <div>
                <div className="text-sm font-bold text-white-off">Cosmora</div>
                <div className="mt-0.5 text-[11px] text-white-off/55">Employee dashboard</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ShowcaseFrame({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="flex h-full flex-col gap-2">
        <div className="mb-1 h-2 w-24 rounded bg-white-off/50" />
        <div className="grid flex-1 grid-cols-2 gap-1.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-[10px] bg-white-off/10">
              <div className="h-[48%] bg-white-off/15" />
              <div className="space-y-1 p-2">
                <div className="h-1.5 rounded bg-white-off/25" />
                <div className="h-1 w-2/3 rounded bg-white-off/15" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className="flex h-full flex-col gap-2.5">
        <div className="grid grid-cols-3 gap-1.5">
          {["4", "12", "68%"].map((v) => (
            <div key={v} className="rounded-[9px] bg-white-off/10 p-2.5">
              <div className="text-lg font-extrabold leading-none text-white-off">{v}</div>
            </div>
          ))}
        </div>
        <div className="flex-1 space-y-2.5 rounded-[11px] bg-white-off/10 p-3">
          {[48, 72, 30].map((w) => (
            <div key={w} className="h-1.5 overflow-hidden rounded bg-white-off/15">
              <div className="h-full rounded bg-white-off/70" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (index === 2) {
    return (
      <div className="flex h-full flex-col gap-2.5">
        <div className="h-2 w-28 rounded bg-white-off/50" />
        <div className="flex-1 space-y-2.5 rounded-[11px] bg-white-off/10 p-3">
          {[92, 74, 58].map((v) => (
            <div key={v} className="flex items-center gap-2">
              <div className="h-3.5 flex-1 overflow-hidden rounded bg-white-off/10">
                <div className="h-full bg-white-off/70" style={{ width: `${v}%` }} />
              </div>
              <span className="text-[10px] font-bold text-white-off">{v}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
      <div className="grid h-16 w-16 place-items-center rounded-full bg-white-off/20">
        <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
          <path d="M5 15l7 7L25 7" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="h-2.5 w-36 rounded bg-white-off/50" />
      <div className="h-1.5 w-24 rounded bg-white-off/25" />
      <div className="mt-4 rounded-full border border-white-off/30 bg-white-off/25 px-6 py-2.5">
        <div className="h-1.5 w-20 rounded bg-white-off/70" />
      </div>
    </div>
  );
}
