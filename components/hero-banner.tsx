"use client";

import { useState } from "react";
import type { CSSProperties, ReactElement, ReactNode, TransitionEvent } from "react";

import { HERO_SLIDES } from "@/assets/hero";
import {
  FIRST_CLONE,
  FIRST_VISUAL,
  LAST_CLONE,
  ROTATE_MS,
  SLIDE_COUNT,
  SLIDE_LABELS,
  restingVisual,
  slideIndexFromVisual,
} from "@/components/hero-banner-loop";
import { HeroBannerProgress } from "@/components/hero-banner-progress";
import { BannerArrow, HeroTrack } from "@/components/hero-banner-track";
import { prefersReducedMotion } from "@/lib/motion";

interface HeroAmbientStyle extends CSSProperties {
  readonly "--hero-edge": string;
}

function ambientStyle(index: number): HeroAmbientStyle | undefined {
  const edgeColor = HERO_SLIDES[index]?.edgeColor;
  if (edgeColor === undefined) return undefined;
  return { "--hero-edge": edgeColor };
}

export function HeroBanner({ children }: { readonly children: ReactNode }): ReactElement {
  const [visual, setVisual] = useState(FIRST_VISUAL);
  const [animate, setAnimate] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const index = slideIndexFromVisual(visual);

  function moveTo(nextVisual: number): void {
    if (prefersReducedMotion()) {
      setAnimate(false);
      setVisual(restingVisual(nextVisual));
      return;
    }
    setAnimate(true);
    setVisual(nextVisual);
  }

  function goBy(delta: number): void {
    const current = restingVisual(visual);
    const currentIndex = slideIndexFromVisual(current);
    if (delta > 0 && currentIndex === SLIDE_COUNT - 1) {
      moveTo(FIRST_CLONE);
      return;
    }
    if (delta < 0 && currentIndex === 0) {
      moveTo(LAST_CLONE);
      return;
    }
    moveTo(current + delta);
  }

  function goToIndex(nextIndex: number): void {
    moveTo(nextIndex + FIRST_VISUAL);
  }

  function handleElapsed(fromIndex: number): void {
    if (index !== fromIndex) return;
    goBy(1);
  }

  function settleTrack(event: TransitionEvent<HTMLDivElement>): void {
    if (event.target !== event.currentTarget) return;
    if (event.propertyName !== "transform") return;
    if (visual !== FIRST_CLONE && visual !== LAST_CLONE) return;
    setAnimate(false);
    setVisual(restingVisual(visual));
  }

  return (
    <>
      <div className="bg-chrome pt-[var(--header-offset)]">
        <div
          role="region"
          aria-roledescription="carrusel"
          aria-label="Promociones"
          className="hero-cover relative w-full"
          style={ambientStyle(index)}
        >
          <div
            className="relative"
            onFocusCapture={() => setIsPaused(true)}
            onBlurCapture={(event) => {
              const nextFocus = event.relatedTarget;
              if (nextFocus instanceof Node && event.currentTarget.contains(nextFocus)) return;
              setIsPaused(false);
            }}
          >
            <HeroTrack visual={visual} animate={animate} onSettle={settleTrack} />
            <BannerArrow direction="prev" onClick={() => goBy(-1)} />
            <BannerArrow direction="next" onClick={() => goBy(1)} />
            <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center">
              <HeroBannerProgress
                index={index}
                labels={SLIDE_LABELS}
                durationMs={ROTATE_MS}
                isPaused={isPaused}
                onElapsed={handleElapsed}
                onSelect={goToIndex}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="relative z-10 mt-4 sm:mt-6">{children}</div>
    </>
  );
}
