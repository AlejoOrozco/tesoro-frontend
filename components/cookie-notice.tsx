"use client";

import { useState, type ReactElement, type TransitionEvent } from "react";

import { Button } from "@/components/button";
import { Container } from "@/components/container";
import { prefersReducedMotion } from "@/lib/motion";

const STORAGE_KEY = "tesoro.cookies.ack";

type Phase = "visible" | "exiting" | "dismissed";

function readInitialPhase(): Phase {
  try {
    if (localStorage.getItem(STORAGE_KEY) === "1") return "dismissed";
  } catch {
    // Storage blocked — still show so the visitor can dismiss for this session.
  }
  return "visible";
}

export function CookieNotice(): ReactElement | null {
  const [phase, setPhase] = useState<Phase>(readInitialPhase);

  function acknowledge(): void {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore; dismiss still applies for this session.
    }
    if (prefersReducedMotion()) {
      setPhase("dismissed");
      return;
    }
    setPhase("exiting");
  }

  function onExitDone(event: TransitionEvent<HTMLDivElement>): void {
    if (event.target !== event.currentTarget) return;
    if (phase !== "exiting") return;
    setPhase("dismissed");
  }

  if (phase === "dismissed") return null;

  const isExiting = phase === "exiting";

  return (
    <div
      role="status"
      aria-live="polite"
      onTransitionEnd={onExitDone}
      className={[
        // Above the page-intro veil (z-80).
        "fixed inset-x-0 bottom-0 z-[90] border-t border-border bg-surface pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3",
        "motion-safe:transition-[opacity,transform] motion-safe:duration-200 motion-safe:ease-out",
        isExiting ? "pointer-events-none translate-y-2 opacity-0" : "translate-y-0 opacity-100",
      ].join(" ")}
    >
      <Container className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <p className="text-sm text-foreground">Usamos cookies para el funcionamiento del sitio y mejorar tu experiencia.</p>
        <Button type="button" size="md" className="w-full shrink-0 sm:w-auto" onClick={acknowledge}>
          Entiendo
        </Button>
      </Container>
    </div>
  );
}
