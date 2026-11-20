"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactElement } from "react";

import { clamp, ORIGINS, parseColor, type RaysOrigin } from "@/components/light-rays/light-rays-gl";
import { mountLightRays } from "@/components/light-rays/light-rays-runtime";
import type { LightRaysSettings } from "@/components/light-rays/light-rays-settings";

import "./light-rays.css";

export type { RaysOrigin };

export interface LightRaysProps {
  readonly raysOrigin?: RaysOrigin;
  readonly raysColor?: string;
  readonly raysSpeed?: number;
  readonly lightSpread?: number;
  readonly rayLength?: number;
  readonly rayDensity?: number;
  readonly tilt?: number;
  readonly raySharpness?: number;
  readonly glow?: number;
  readonly haze?: number;
  readonly atmosphere?: number;
  readonly intensity?: number;
  readonly pulsating?: boolean;
  readonly fadeDistance?: number;
  readonly saturation?: number;
  readonly followMouse?: boolean;
  readonly mouseInfluence?: number;
  readonly cursorShadow?: boolean;
  readonly clickPulse?: boolean;
  readonly noiseAmount?: number;
  readonly distortion?: number;
  readonly intro?: boolean;
  readonly lightMode?: boolean;
  readonly opacity?: number;
  readonly maxDevicePixelRatio?: number;
  readonly className?: string;
  readonly style?: CSSProperties;
}

function buildSettings(props: LightRaysProps): LightRaysSettings {
  return {
    origin: ORIGINS[props.raysOrigin ?? "top-center"] ?? ORIGINS["top-center"],
    color: parseColor(props.raysColor ?? "#ffffff") ?? [1, 1, 1],
    speed: Math.max(0, props.raysSpeed ?? 1),
    spread: Math.max(0.001, props.lightSpread ?? 0.5),
    length: Math.max(0.01, props.rayLength ?? 3),
    density: clamp(props.rayDensity ?? 1, 0.1, 6),
    tilt: (clamp(props.tilt ?? 0, -90, 90) * Math.PI) / 180,
    sharpness: clamp(props.raySharpness ?? 0.35, 0, 1),
    glow: Math.max(0, props.glow ?? 0.6),
    haze: clamp(props.haze ?? 0.25, 0, 1),
    atmosphere: clamp(props.atmosphere ?? 1, 0, 1),
    intensity: Math.max(0, props.intensity ?? 1),
    pulsating: props.pulsating ?? false,
    fade: Math.max(0.01, props.fadeDistance ?? 1),
    saturation: Math.max(0, props.saturation ?? 1),
    follow: props.followMouse ?? true,
    influence: clamp(props.mouseInfluence ?? 0.1, 0, 1),
    cursorShadow: props.cursorShadow ?? true,
    clickPulse: props.clickPulse ?? true,
    noise: clamp(props.noiseAmount ?? 0, 0, 1),
    distortion: props.distortion ?? 0,
    intro: props.intro ?? true,
    light: props.lightMode ?? false,
    opacity: clamp(props.opacity ?? 1, 0, 1),
    maxRatio: clamp(props.maxDevicePixelRatio ?? 2, 0.5, 3),
  };
}

/** Client-only. Load with next/dynamic so the WebGL chunk stays off the first paint. */
export function LightRays({
  raysOrigin = "top-center",
  raysColor = "#ffffff",
  raysSpeed = 1,
  lightSpread = 0.5,
  rayLength = 3,
  rayDensity = 1,
  tilt = 0,
  raySharpness = 0.35,
  glow = 0.6,
  haze = 0.25,
  atmosphere = 1,
  intensity = 1,
  pulsating = false,
  fadeDistance = 1,
  saturation = 1,
  followMouse = true,
  mouseInfluence = 0.1,
  cursorShadow = true,
  clickPulse = true,
  noiseAmount = 0,
  distortion = 0,
  intro = true,
  lightMode = false,
  opacity = 1,
  maxDevicePixelRatio = 2,
  className = "",
  style,
}: LightRaysProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wakeRef = useRef<(() => void) | null>(null);
  const [generation, setGeneration] = useState(0);

  const settings = buildSettings({
    raysOrigin,
    raysColor,
    raysSpeed,
    lightSpread,
    rayLength,
    rayDensity,
    tilt,
    raySharpness,
    glow,
    haze,
    atmosphere,
    intensity,
    pulsating,
    fadeDistance,
    saturation,
    followMouse,
    mouseInfluence,
    cursorShadow,
    clickPulse,
    noiseAmount,
    distortion,
    intro,
    lightMode,
    opacity,
    maxDevicePixelRatio,
  });
  const settingsRef = useRef(settings);

  useEffect(() => {
    settingsRef.current = settings;
    wakeRef.current?.();
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const dispose = mountLightRays({
      container,
      canvas,
      settingsRef,
      generation,
      onWake: (wake) => {
        wakeRef.current = wake;
      },
      onContextRestored: () => setGeneration((value) => value + 1),
    });

    return () => {
      wakeRef.current = null;
      dispose?.();
    };
  }, [generation]);

  return (
    <div ref={containerRef} className={`light-rays${className ? ` ${className}` : ""}`} style={style}>
      <canvas ref={canvasRef} className="light-rays__canvas" aria-hidden="true" />
    </div>
  );
}
