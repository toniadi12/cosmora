"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

const links = ["Product", "Pricing", "Customers", "Blog"];

export function Nav() {
  const [light, setLight] = useState(false);

  /* Switch to light theme once scrolled past the bottom of the hero */
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const hero = document.getElementById("hero-sec");
      const heroBottom = hero ? hero.offsetTop + hero.offsetHeight - 80 : 0;
      setLight(window.scrollY > heroBottom);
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

  return (
    <nav
      className={cn(
        "fixed inset-x-0 top-0 z-50 h-[60px] border-b backdrop-blur-xl transition-colors duration-[450ms]",
        light ? "border-border-mid/55 bg-surface-light/90" : "border-forest-deep/40 bg-forest-dark/90",
      )}
    >
      <div className="mx-auto flex h-full max-w-[1280px] items-center px-5 md:px-13">
        <a href="/" className="flex flex-none items-center gap-2.5">
          <div
            className={cn(
              "grid h-[26px] w-[26px] place-items-center rounded-[7px] transition-colors duration-[450ms]",
              light ? "bg-forest-dark" : "bg-white-off",
            )}
          >
            <div
              className={cn(
                "h-3 w-3 rounded-[3px] opacity-85 transition-colors duration-[450ms]",
                light ? "bg-white-off" : "bg-forest-dark",
              )}
            />
          </div>
          <span
            className={cn(
              "text-[15px] font-extrabold tracking-[-0.3px] transition-colors duration-[450ms]",
              light ? "text-forest-dark" : "text-white-off",
            )}
          >
            Cosmora
          </span>
        </a>

        <div className="mx-auto hidden gap-7 md:flex">
          {links.map((link) => (
            <span
              key={link}
              className={cn(
                "cursor-pointer text-[13px] font-medium transition-colors duration-[450ms]",
                light ? "text-text-secondary hover:text-forest-dark" : "text-text-tertiary hover:text-white-off",
              )}
            >
              {link}
            </span>
          ))}
        </div>

        <div className="ml-auto flex flex-none items-center gap-3 md:ml-0">
          <a
            href="/login"
            className={cn(
              "text-[13px] transition-colors duration-[450ms]",
              light ? "text-text-secondary hover:text-forest-dark" : "text-text-tertiary hover:text-white-off",
            )}
          >
            Sign in
          </a>
          <a
            href="/register"
            className={cn(
              "rounded-full px-5 py-2 text-[13px] font-bold transition-colors duration-[450ms]",
              light ? "bg-forest-dark text-white-off" : "bg-white-off text-forest-dark",
            )}
          >
            Start free →
          </a>
        </div>
      </div>
    </nav>
  );
}
