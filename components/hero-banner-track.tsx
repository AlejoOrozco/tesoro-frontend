"use client";

import Image from "next/image";
import type { CSSProperties, ReactElement, TransitionEvent } from "react";

import { HERO_SLIDES, type HeroSlide } from "@/assets/hero";
import { HERO_TRACK } from "@/components/hero-banner-loop";
import { LineChevron } from "@/components/icons";

export function BannerArrow({
  direction,
  onClick,
}: {
  readonly direction: "prev" | "next";
  readonly onClick: () => void;
}): ReactElement {
  const isPrev = direction === "prev";
  return (
    <button
      type="button"
      aria-label={isPrev ? "Promoción anterior" : "Siguiente promoción"}
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => {
        onClick();
        event.currentTarget.blur();
      }}
      className={[
        "hero-arrow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        isPrev ? "hero-arrow-prev" : "hero-arrow-next",
      ].join(" ")}
    >
      <span className={["line-arrow inline-flex size-11 items-center justify-center text-chrome-foreground", "active:scale-[0.97]"].join(" ")}>
        <LineChevron direction={direction} />
      </span>
    </button>
  );
}

interface HeroFocusStyle extends CSSProperties {
  readonly "--hero-focus": string;
}

function HeroFrame({
  slide,
  isActive,
  preload,
}: {
  readonly slide: HeroSlide;
  readonly isActive: boolean;
  readonly preload: boolean;
}): ReactElement {
  const focusStyle: HeroFocusStyle = { "--hero-focus": slide.mobileFocus };
  return (
    <div className="relative h-full min-w-full shrink-0 basis-full" aria-hidden={!isActive} inert={!isActive} style={focusStyle}>
      <Image
        src={slide.image}
        alt={isActive ? slide.alt : ""}
        fill
        preload={preload}
        quality={90}
        sizes="100vw"
        className="object-cover object-center"
      />
    </div>
  );
}

export function HeroTrack({
  visual,
  animate,
  onSettle,
}: {
  readonly visual: number;
  readonly animate: boolean;
  readonly onSettle: (event: TransitionEvent<HTMLDivElement>) => void;
}): ReactElement {
  const motion = animate ? "transition-transform duration-standard ease-out motion-reduce:transition-none" : "";
  return (
    <div className="hero-track relative w-full overflow-hidden">
      <div
        className={["flex h-full w-full", motion].filter(Boolean).join(" ")}
        style={{ transform: `translateX(-${visual * 100}%)` }}
        onTransitionEnd={onSettle}
      >
        {HERO_TRACK.map((slide, trackIndex) => (
          <HeroFrame key={slide.id} slide={slide} isActive={trackIndex === visual} preload={slide.id === HERO_SLIDES[0]?.id} />
        ))}
      </div>
    </div>
  );
}
