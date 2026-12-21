"use client";

import Image from "next/image";
import { createContext, useContext, useState } from "react";
import { Swiper, SwiperSlide, useSwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Pagination, Navigation, Keyboard } from "swiper/modules";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { HERO_MEDIA, type HeroSlide } from "@/constants/media";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";

/**
 * Editorial media carousel for the hero. Renders a mix of slide kinds —
 * local/CDN video, photos, YouTube, Facebook, or any iframe embed — driven by
 * HERO_MEDIA. Fade transitions, gold pagination, autoplay (videos hold the
 * slide until done), and lazy iframes so only the active embed loads.
 */
/** "card": framed rounded tile. "bleed": fills its positioned parent edge to
 *  edge — used as a full-width banner background, copy is overlaid on top. */
type Variant = "card" | "bleed";
const VariantCtx = createContext<Variant>("card");

export function HeroMedia({ variant = "card" }: { variant?: Variant }) {
  const [prevEl, setPrevEl] = useState<HTMLElement | null>(null);
  const [nextEl, setNextEl] = useState<HTMLElement | null>(null);
  const bleed = variant === "bleed";

  return (
    <VariantCtx.Provider value={variant}>
    <div
      className={
        bleed
          ? "hero-swiper absolute inset-0 overflow-hidden bg-ink"
          : "hero-swiper relative aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] border border-ink/10 bg-ink shadow-float sm:aspect-[4/3] lg:aspect-[5/6]"
      }
    >
      <Swiper
        modules={[Autoplay, EffectFade, Pagination, Navigation, Keyboard]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        speed={800}
        loop
        autoplay={{ delay: 5500, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        navigation={{ prevEl, nextEl }}
        keyboard={{ enabled: true }}
        className="h-full w-full"
      >
        {HERO_MEDIA.map((slide, i) => (
          <SwiperSlide key={i}>
            <Slide slide={slide} />
          </SwiperSlide>
        ))}
      </Swiper>

      {/* readability + frame */}
      {bleed ? (
        <>
          {/* left wash keeps the overlaid headline legible; top wash for the header */}
          <div aria-hidden className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-ink/90 via-ink/60 to-ink/10" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-10 h-40 bg-gradient-to-b from-ink/70 to-transparent" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-48 bg-gradient-to-t from-ink/80 to-transparent" />
        </>
      ) : (
        <>
          <div aria-hidden className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
          <div aria-hidden className="pointer-events-none absolute inset-0 z-10 rounded-[1.75rem] ring-1 ring-inset ring-[#f3ead9]/15" />
        </>
      )}

      {/* arrows */}
      <div className={`absolute z-30 flex items-center gap-2 ${bleed ? "bottom-6 right-6 sm:bottom-8 sm:right-10" : "bottom-4 right-4"}`}>
        <button
          ref={setPrevEl}
          type="button"
          aria-label="Previous"
          className="grid size-9 place-items-center rounded-full bg-ink/55 text-[#f3ead9] backdrop-blur-md transition-colors hover:bg-gold hover:text-ink"
        >
          <ChevronLeft className="size-4" strokeWidth={2} />
        </button>
        <button
          ref={setNextEl}
          type="button"
          aria-label="Next"
          className="grid size-9 place-items-center rounded-full bg-ink/55 text-[#f3ead9] backdrop-blur-md transition-colors hover:bg-gold hover:text-ink"
        >
          <ChevronRight className="size-4" strokeWidth={2} />
        </button>
      </div>
    </div>
    </VariantCtx.Provider>
  );
}

function Caption({ text }: { text?: string }) {
  const bleed = useContext(VariantCtx) === "bleed";
  if (!text) return null;
  return (
    <span className={`absolute z-20 ${bleed ? "bottom-7 right-32 hidden sm:inline-flex sm:bottom-9 sm:right-36" : "bottom-4 left-4 inline-flex"} items-center gap-2 rounded-full bg-ink/65 px-3.5 py-1.5 text-xs font-medium text-[#f3ead9] backdrop-blur-md`}>
      <span className="size-1.5 animate-twinkle rounded-full bg-gold-soft" />
      {text}
    </span>
  );
}

function Slide({ slide }: { slide: HeroSlide }) {
  const bleed = useContext(VariantCtx) === "bleed";
  switch (slide.kind) {
    case "video":
      return <VideoSlide slide={slide} />;
    case "image":
      return (
        <div className="relative size-full">
          <Image src={slide.src} alt={slide.alt} fill sizes={bleed ? "100vw" : "(max-width: 1024px) 100vw, 50vw"} className="object-cover" />
          <Caption text={slide.caption} />
        </div>
      );
    case "youtube":
      return <EmbedSlide src={`https://www.youtube-nocookie.com/embed/${slide.id}?rel=0&modestbranding=1`} caption={slide.caption} />;
    case "facebook":
      return (
        <EmbedSlide
          src={`https://www.facebook.com/plugins/video.php?show_text=false&href=${encodeURIComponent(slide.url)}`}
          caption={slide.caption}
        />
      );
    case "embed":
      return <EmbedSlide src={slide.url} caption={slide.caption} />;
  }
}

/** Local/CDN mp4 — plays only while its slide is active; holds the slide for
 *  its full length by overriding autoplay delay on this slide. */
function VideoSlide({ slide }: { slide: Extract<HeroSlide, { kind: "video" }> }) {
  const { isActive } = useSwiperSlide();
  return (
    <div className="relative size-full" data-swiper-autoplay="9000">
      <video
        className="size-full object-cover"
        autoPlay={isActive}
        loop
        muted
        playsInline
        preload="metadata"
        poster={slide.poster}
      >
        <source src={slide.src} type="video/mp4" />
      </video>
      <Caption text={slide.caption} />
    </div>
  );
}

/** YouTube / Facebook / generic iframe. Loads behind a poster button and only
 *  when the slide is active, so off-screen embeds never autoplay or fetch. */
function EmbedSlide({ src, caption }: { src: string; caption?: string }) {
  const { isActive } = useSwiperSlide();
  const [open, setOpen] = useState(false);

  if (open && isActive) {
    return (
      <div className="relative size-full bg-ink">
        <iframe
          src={src}
          title={caption ?? "Video"}
          className="size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="group relative grid size-full place-items-center bg-[radial-gradient(circle_at_50%_40%,#2a2017,#140f0a)]"
    >
      <span className="grid size-16 place-items-center rounded-full bg-gold text-ink shadow-gold transition-transform group-hover:scale-110">
        <Play className="size-6 translate-x-0.5 fill-current" strokeWidth={0} />
      </span>
      <span className="eyebrow absolute bottom-16 text-[#f3ead9]/70">Tap to play</span>
      <Caption text={caption} />
    </button>
  );
}
