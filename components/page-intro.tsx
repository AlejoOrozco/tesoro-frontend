"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactElement, ReactNode, RefObject } from "react";

import { brandAssets } from "@/assets/brand";
import { lockPageScroll, nextFrame, releaseScroll, revealPage, runFlight } from "@/components/page-intro-flight";
import { logger } from "@/lib/logger";
import { prefersReducedMotion } from "@/lib/motion";

interface PageIntroProps {
  readonly children: ReactNode;
}

function finishIntro(
  reveal: HTMLElement,
  unlockRef: RefObject<(() => void) | null>,
  setFinished: (finished: boolean) => void,
): void {
  revealPage(reveal);
  releaseScroll(unlockRef);
  setFinished(true);
}

function useIntroFlight(
  markRef: RefObject<HTMLDivElement | null>,
  veilRef: RefObject<HTMLDivElement | null>,
  revealRef: RefObject<HTMLDivElement | null>,
  unlockRef: RefObject<(() => void) | null>,
): boolean {
  const [isFinished, setFinished] = useState(false);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const mark = markRef.current;
    const veil = veilRef.current;
    const reveal = revealRef.current;
    if (!mark || !veil || !reveal) return;

    unlockRef.current = lockPageScroll();
    let cancelled = false;
    void runFlight(mark, veil, reveal).then(
      () => {
        if (cancelled) return;
        void nextFrame().then(() => {
          if (cancelled) return;
          finishIntro(reveal, unlockRef, setFinished);
        });
      },
      (cause: unknown) => {
        if (cancelled) return;
        logger.error("Page intro flight failed", cause);
        finishIntro(reveal, unlockRef, setFinished);
      },
    );

    return () => {
      cancelled = true;
      for (const node of [mark, veil, reveal]) {
        for (const animation of node.getAnimations()) animation.cancel();
      }
      revealPage(reveal);
      releaseScroll(unlockRef);
    };
  }, [markRef, revealRef, unlockRef, veilRef]);

  return isFinished;
}

export function PageIntro({ children }: PageIntroProps): ReactElement {
  const markRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const unlockRef = useRef<(() => void) | null>(null);
  const isFinished = useIntroFlight(markRef, veilRef, revealRef, unlockRef);

  return (
    <>
      {isFinished ? null : (
        <>
          <div ref={veilRef} className="page-intro" aria-hidden="true" />
          <div ref={markRef} className="page-intro-mark" aria-hidden="true">
            <Image
              src={brandAssets.logoGoldNoLabel.src}
              alt=""
              fill
              sizes="384px"
              preload
              className="object-cover object-center"
            />
          </div>
        </>
      )}
      <div ref={revealRef} className="page-intro-reveal">
        {children}
      </div>
    </>
  );
}
