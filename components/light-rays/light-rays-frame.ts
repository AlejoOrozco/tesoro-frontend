import { clamp, smoother, type Program } from "@/components/light-rays/light-rays-gl";
import { aimDirection, setRayUniforms } from "@/components/light-rays/light-rays-draw";
import type { RayClock, RayHost } from "@/components/light-rays/light-rays-host";

function writePulses(host: RayHost, pulseData: Float32Array, dt: number): void {
  for (let index = host.pulses.length - 1; index >= 0; index -= 1) {
    const pulse = host.pulses[index];
    if (pulse === undefined) continue;
    pulse.age += dt;
    if (pulse.age >= 2) host.pulses.splice(index, 1);
  }
  pulseData.fill(0);
  host.pulses.forEach((pulse, index) => {
    const age = pulse.age;
    pulseData[index * 4] = 0.05 + age * 1.05;
    pulseData[index * 4 + 1] = 0.14 + age * 0.14;
    pulseData[index * 4 + 2] = 0.9 * smoother(age / 0.15) * (1 - smoother(age / 2));
  });
}

function raysAreSettling(
  host: RayHost,
  aim: { readonly x: number; readonly y: number },
  aimX: number,
  aimY: number,
  shading: boolean,
): boolean {
  const shadeGap = Math.abs(host.shade.x - host.pointer.x) + Math.abs(host.shade.y - host.pointer.y);
  return (
    Math.abs(aim.x - aimX) > 1e-4 ||
    Math.abs(aim.y - aimY) > 1e-4 ||
    (host.shade.presence > 1e-3 && shadeGap > 1e-4) ||
    Math.abs((shading ? 1 : 0) - host.shade.presence) > 1e-3 ||
    host.pulses.length > 0
  );
}

export function advanceRays(
  host: RayHost,
  clock: RayClock,
  shader: Program,
  vao: WebGLVertexArrayObject | null,
  now: number,
): boolean {
  if (host.lost) return false;
  const s = host.settingsRef.current;
  const dt = clamp((now - clock.last) / 1000 || 0, 0, 0.05);
  clock.last = Math.max(clock.last, now);
  clock.time += dt * s.speed * (host.reduced ? 0.35 : 1);
  if (clock.opening < 1) clock.opening = Math.min(1, clock.opening + dt / 1.8);

  const steer = 1 - Math.exp(-dt / 0.2);
  const aimX = s.follow && host.pointer.seen ? host.pointer.x : 0.5;
  const aimY = s.follow && host.pointer.seen ? host.pointer.y : 0.5;
  clock.aim.x += (aimX - clock.aim.x) * steer;
  clock.aim.y += (aimY - clock.aim.y) * steer;
  const glide = 1 - Math.exp(-dt / 0.08);
  host.shade.x += (host.pointer.x - host.shade.x) * glide;
  host.shade.y += (host.pointer.y - host.shade.y) * glide;
  const shading = host.pointer.inside && s.cursorShadow && !host.reduced;
  host.shade.presence += ((shading ? 1 : 0) - host.shade.presence) * (1 - Math.exp(-dt / (shading ? 0.25 : 0.5)));
  writePulses(host, clock.pulseData, dt);

  const dir = aimDirection(s, host.size, clock.aim);
  host.gl.viewport(0, 0, host.canvas.width, host.canvas.height);
  host.gl.clearColor(0, 0, 0, 0);
  host.gl.clear(host.gl.COLOR_BUFFER_BIT);
  host.gl.useProgram(shader.program);
  host.gl.bindVertexArray(vao);
  setRayUniforms(host.gl, shader, host.canvas, host.size, s, clock.time, clock.opening, dir, host.shade, clock.pulseData);
  host.gl.drawArrays(host.gl.TRIANGLES, 0, 3);

  return s.speed > 0 || clock.opening < 1 || raysAreSettling(host, clock.aim, aimX, aimY, shading);
}
