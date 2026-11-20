import { clamp } from "@/components/light-rays/light-rays-gl";
import type { RayHost } from "@/components/light-rays/light-rays-host";
import { MAX_PULSES } from "@/components/light-rays/light-rays-shader";

const PIXEL_BUDGET = 2.4e6;

export function resizeRays(host: RayHost): void {
  const s = host.settingsRef.current;
  const rect = host.container.getBoundingClientRect();
  const cssWidth = Math.max(1, rect.width);
  const cssHeight = Math.max(1, rect.height);
  const detail = s.density * (0.35 + 0.65 * s.sharpness);
  const sampling = Math.max(clamp(0.35 + 0.3 * detail, 0.5, 2), s.noise > 0 ? 1 : 0);
  const ratio = Math.min(window.devicePixelRatio || 1, s.maxRatio, sampling, Math.sqrt(PIXEL_BUDGET / (cssWidth * cssHeight)));
  const width = Math.max(1, Math.round(cssWidth * ratio));
  const height = Math.max(1, Math.round(cssHeight * ratio));
  if (host.canvas.width !== width || host.canvas.height !== height) {
    host.canvas.width = width;
    host.canvas.height = height;
  }
  host.size.width = cssWidth;
  host.size.height = cssHeight;
  host.size.ratio = width / cssWidth;
}

function locate(host: RayHost, event: PointerEvent): { x: number; y: number; inside: boolean } {
  const rect = host.container.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / Math.max(1, rect.width),
    y: (event.clientY - rect.top) / Math.max(1, rect.height),
    inside: event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom,
  };
}

export function bindRayInput(host: RayHost): () => void {
  const onPointerMove = (event: PointerEvent): void => {
    const spot = locate(host, event);
    if (!host.pointer.inside && spot.inside) {
      host.shade.x = spot.x;
      host.shade.y = spot.y;
    }
    host.pointer.x = spot.x;
    host.pointer.y = spot.y;
    host.pointer.inside = spot.inside;
    host.pointer.seen = true;
    host.wake();
  };
  const onPointerDown = (event: PointerEvent): void => {
    const spot = locate(host, event);
    if (!spot.inside || !host.settingsRef.current.clickPulse || host.reduced) return;
    host.pulses.push({ age: 0 });
    if (host.pulses.length > MAX_PULSES) host.pulses.shift();
    host.wake();
  };
  const onLeave = (): void => {
    host.pointer.inside = false;
    host.wake();
  };
  const onPointerUp = (event: PointerEvent): void => {
    if (event.pointerType !== "mouse") onLeave();
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  window.addEventListener("pointercancel", onPointerUp, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  return () => {
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerUp);
    document.documentElement.removeEventListener("pointerleave", onLeave);
  };
}

export function bindRayWatch(host: RayHost): () => void {
  const resizeObserver = new ResizeObserver(() => {
    resizeRays(host);
    host.wake();
  });
  resizeObserver.observe(host.container);
  const intersection = new IntersectionObserver((entries) => {
    host.visible = entries.some((entry) => entry.isIntersecting);
    host.wake();
  });
  intersection.observe(host.container);
  const onVisibility = (): void => {
    host.pageVisible = document.visibilityState !== "hidden";
    host.wake();
  };
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    resizeObserver.disconnect();
    intersection.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
