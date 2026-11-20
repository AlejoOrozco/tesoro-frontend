"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useEffect, useState, type ReactElement } from "react";

import { prefersReducedMotion } from "@/lib/motion";

/** Gold close to --gold-200 for dark navy; deeper gold for lightMode ink. */
const RAYS_DARK = "#E8C84A";
const RAYS_LIGHT = "#A67C1A";

const LightRays = dynamic(
  () =>
    import("@/components/light-rays/light-rays").then((module) => ({
      default: module.LightRays,
    })),
  { ssr: false, loading: () => null },
);

function scheduleIdle(callback: () => void): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(callback, { timeout: 1200 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(callback, 200);
  return () => window.clearTimeout(id);
}

/**
 * Defers the WebGL LightRays chunk until the page is idle (or motion is OK).
 * Skips entirely when the user prefers reduced motion.
 */
export function NotFoundRays(): ReactElement | null {
  const { resolvedTheme } = useTheme();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let cancelled = false;
    const cancel = scheduleIdle(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
      cancel();
    };
  }, []);

  if (!ready) return null;

  const isLight = resolvedTheme === "light";
  return (
    <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
      <LightRays
        raysOrigin="top-center"
        raysColor={isLight ? RAYS_LIGHT : RAYS_DARK}
        raysSpeed={0.7}
        lightSpread={0.55}
        rayLength={2.4}
        glow={0.55}
        haze={0.2}
        intensity={isLight ? 0.85 : 1}
        followMouse
        mouseInfluence={0.12}
        cursorShadow
        clickPulse
        lightMode={isLight}
        opacity={isLight ? 0.7 : 0.9}
      />
    </div>
  );
}
