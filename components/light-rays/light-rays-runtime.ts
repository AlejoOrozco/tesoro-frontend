import { linkProgram, type Program } from "@/components/light-rays/light-rays-gl";
import { advanceRays } from "@/components/light-rays/light-rays-frame";
import type { RayClock, RayHost } from "@/components/light-rays/light-rays-host";
import { bindRayInput, bindRayWatch, resizeRays } from "@/components/light-rays/light-rays-input";
import type { LightRaysSettings } from "@/components/light-rays/light-rays-settings";
import { MAX_PULSES } from "@/components/light-rays/light-rays-shader";
import { prefersReducedMotion } from "@/lib/motion";

interface MountOptions {
  readonly container: HTMLElement;
  readonly canvas: HTMLCanvasElement;
  readonly settingsRef: { current: LightRaysSettings };
  readonly generation: number;
  readonly onWake: (wake: (() => void) | null) => void;
  readonly onContextRestored: () => void;
}

function createHost(
  gl: WebGL2RenderingContext,
  canvas: HTMLCanvasElement,
  container: HTMLElement,
  settingsRef: { current: LightRaysSettings },
  reduced: boolean,
): RayHost {
  return {
    gl,
    canvas,
    container,
    settingsRef,
    size: { width: 1, height: 1, ratio: 1 },
    pointer: { x: 0.5, y: 0.5, inside: false, seen: false },
    shade: { x: 0.5, y: 0.5, presence: 0 },
    pulses: [],
    reduced,
    lost: false,
    visible: true,
    pageVisible: document.visibilityState !== "hidden",
    wake: () => undefined,
  };
}

function createClock(settings: LightRaysSettings, reduced: boolean, generation: number): RayClock {
  return {
    time: 0,
    opening: settings.intro && !reduced && generation === 0 ? 0 : 1,
    last: 0,
    aim: { x: 0.5, y: 0.5 },
    pulseData: new Float32Array(MAX_PULSES * 4),
  };
}

function bindContext(canvas: HTMLCanvasElement, host: RayHost, stopFrame: () => void, onContextRestored: () => void): () => void {
  const onLost = (event: Event): void => {
    event.preventDefault();
    host.lost = true;
    stopFrame();
  };
  const onRestored = (): void => onContextRestored();
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  return () => {
    canvas.removeEventListener("webglcontextlost", onLost);
    canvas.removeEventListener("webglcontextrestored", onRestored);
  };
}

function releaseGl(gl: WebGL2RenderingContext, vao: WebGLVertexArrayObject | null, shader: Program): void {
  if (gl.isContextLost()) return;
  gl.deleteVertexArray(vao);
  gl.deleteProgram(shader.program);
}

export function mountLightRays({
  container,
  canvas,
  settingsRef,
  generation,
  onWake,
  onContextRestored,
}: MountOptions): (() => void) | null {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
  });
  const shader = gl ? linkProgram(gl) : null;
  if (!gl || !shader) return null;

  const reduced = prefersReducedMotion();
  const host = createHost(gl, canvas, container, settingsRef, reduced);
  const clock = createClock(settingsRef.current, reduced, generation);
  const vao = gl.createVertexArray();
  let raf = 0;

  const onFrame = (now: number): void => {
    raf = 0;
    const busy = advanceRays(host, clock, shader, vao, now);
    if (busy && host.visible && host.pageVisible) raf = requestAnimationFrame(onFrame);
  };
  host.wake = () => {
    if (raf || host.lost || !host.visible || !host.pageVisible) return;
    clock.last = performance.now();
    raf = requestAnimationFrame(onFrame);
  };
  onWake(() => {
    resizeRays(host);
    host.wake();
  });

  const stopInput = bindRayInput(host);
  const stopContext = bindContext(canvas, host, () => {
    cancelAnimationFrame(raf);
    raf = 0;
  }, onContextRestored);
  const stopWatch = bindRayWatch(host);
  resizeRays(host);
  host.wake();

  return () => {
    cancelAnimationFrame(raf);
    onWake(null);
    stopInput();
    stopContext();
    stopWatch();
    releaseGl(gl, vao, shader);
  };
}
