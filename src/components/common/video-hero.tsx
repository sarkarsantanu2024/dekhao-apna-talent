"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { Cake, Trophy, Store, Star, Camera, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EVENT_YEAR } from "@/constants";
import { Magnetic } from "./magnetic";
import { HeroMedia } from "./hero-media";

gsap.registerPlugin(useGSAP);

const CHIPS = [
  { Icon: Cake, label: "Ages 6–14" },
  { Icon: Trophy, label: "₹5,000 top prize" },
  { Icon: Store, label: "200+ centres" },
];

export function VideoHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.3 });
      tl.from("[data-hero-eyebrow]", { y: 18, autoAlpha: 0, duration: 0.5 })
        .from("[data-hero-line]", { yPercent: 115, duration: 0.8, stagger: 0.12 }, "-=0.1")
        .from("[data-hero-sub]", { y: 18, autoAlpha: 0, duration: 0.55 }, "-=0.4")
        .from("[data-hero-chip]", { y: 14, autoAlpha: 0, duration: 0.4, stagger: 0.07 }, "-=0.3")
        .from("[data-hero-cta]", { y: 16, autoAlpha: 0, duration: 0.45, stagger: 0.08 }, "-=0.25")
        .from("[data-hero-media]", { autoAlpha: 0, y: 30, duration: 0.9 }, "-=1.0")
        .from("[data-hero-seal]", { scale: 0.6, autoAlpha: 0, duration: 0.6, ease: "back.out(1.7)" }, "-=0.4");
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative isolate flex min-h-[100svh] w-full items-center overflow-hidden bg-ink text-[#f8f1e3]"
    >
      {/* Full-width media banner behind the copy */}
      <div data-hero-media className="absolute inset-0 z-0">
        <HeroMedia variant="bleed" />
      </div>

      {/* Copy — the wrapper lets clicks through to the media (play buttons,
          arrows); only the copy block itself is interactive. */}
      <div className="pointer-events-none container relative z-20 mx-auto px-6 pt-32 pb-28 sm:pt-36 lg:pt-40 lg:pb-32">
        <div className="pointer-events-auto max-w-2xl min-w-0">
          <div data-hero-eyebrow className="flex items-center gap-4">
            <span className="h-px w-10 bg-gold" />
            <span className="eyebrow text-gold-soft">The Inaugural Edition · {EVENT_YEAR}</span>
          </div>

          <h1 className="mt-7 font-display font-semibold leading-[0.92] tracking-[-0.03em] drop-shadow-[0_2px_24px_rgba(0,0,0,0.35)]">
            <span className="block overflow-hidden">
              <span data-hero-line className="block text-5xl sm:text-6xl md:text-[5rem]">
                Dekhao Apna
              </span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span data-hero-line className="block text-6xl italic text-gold-soft sm:text-7xl md:text-[6rem]">
                Talent.
              </span>
            </span>
          </h1>

          <p data-hero-sub className="mt-7 max-w-lg text-lg leading-relaxed text-[#f3ead9]/85">
            Mind Mantra Abacus presents its first-ever national talent stage for children
            6–14. Dance, sing, solve mental math or bring your own gift — and shine before
            celebrated judges.
          </p>

          <div className="mt-8 flex flex-wrap gap-2.5">
            {CHIPS.map((c) => (
              <span
                key={c.label}
                data-hero-chip
                className="inline-flex items-center gap-2 rounded-full border border-[#f3ead9]/20 bg-ink/40 px-4 py-2 text-sm font-medium text-[#f8f1e3] backdrop-blur-md"
              >
                <c.Icon className="size-4 text-gold-soft" strokeWidth={1.75} />
                {c.label}
              </span>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Magnetic data-hero-cta>
              <Button asChild variant="fun" size="xl" className="group">
                <Link href="/gallery" className="inline-flex items-center gap-2">
                  <Camera className="size-4" strokeWidth={2} />
                  See the 2026 finale
                </Link>
              </Button>
            </Magnetic>
            <Magnetic data-hero-cta>
              <Button
                asChild
                variant="outline"
                size="xl"
                className="group border-[#f3ead9]/40 bg-transparent text-[#f8f1e3] hover:border-[#f8f1e3] hover:bg-[#f8f1e3] hover:text-ink"
              >
                <Link href="/categories" className="inline-flex items-center gap-2">
                  Explore categories
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
                </Link>
              </Button>
            </Magnetic>
          </div>
        </div>
      </div>

      {/* Rotating circular seal — premium-playful signature */}
      <div className="pointer-events-none absolute right-6 top-28 z-20 sm:right-10 lg:right-16 lg:top-32">
          <div
            data-hero-seal
            className="hidden size-28 place-items-center rounded-full bg-card shadow-float md:grid"
          >
            <svg viewBox="0 0 100 100" className="animate-spin-slow size-full">
              <defs>
                <path id="seal-arc" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
              </defs>
              <text className="fill-ink-soft" style={{ fontSize: "9.5px", letterSpacing: "2.6px", fontWeight: 600 }}>
                <textPath href="#seal-arc" startOffset="0">
                  DEKHAO · APNA · TALENT · {EVENT_YEAR} ·
                </textPath>
              </text>
            </svg>
            <span className="absolute grid size-12 place-items-center rounded-full bg-gold text-ink">
              <Star className="size-4 fill-current" strokeWidth={0} />
            </span>
          </div>
      </div>
    </section>
  );
}
