import { smoother, type Program } from "@/components/light-rays/light-rays-gl";
import type { LightRaysSettings } from "@/components/light-rays/light-rays-settings";

interface RaySize {
  width: number;
  height: number;
  ratio: number;
}

export function setRayUniforms(
  gl: WebGL2RenderingContext,
  shader: Program,
  canvas: HTMLCanvasElement,
  size: RaySize,
  s: LightRaysSettings,
  time: number,
  opening: number,
  dir: { x: number; y: number },
  shade: { x: number; y: number; presence: number },
  pulseData: Float32Array,
): void {
  const u = shader.uniforms;
  const eased = 1 - Math.pow(1 - opening, 3);
  gl.uniform2f(u.uResolution, canvas.width, canvas.height);
  gl.uniform1f(u.uScale, size.ratio);
  gl.uniform1f(u.uTime, time);
  gl.uniform2f(u.uSource, s.origin.anchor[0] * size.width, s.origin.anchor[1] * size.height);
  gl.uniform2f(u.uAim, dir.x, dir.y);
  gl.uniform1f(u.uReach, Math.max(size.width, size.height));
  gl.uniform3f(u.uColor, s.color[0], s.color[1], s.color[2]);
  gl.uniform1f(u.uSpread, s.spread);
  gl.uniform1f(u.uLength, s.length);
  gl.uniform1f(u.uFade, s.fade);
  gl.uniform1f(u.uSaturation, s.saturation);
  gl.uniform1f(u.uPulsating, s.pulsating ? 1 : 0);
  gl.uniform1f(u.uNoise, s.noise);
  gl.uniform1f(u.uDistortion, s.distortion);
  gl.uniform1f(u.uDensity, s.density);
  gl.uniform1f(u.uSharpness, s.sharpness);
  gl.uniform1f(u.uGlow, s.glow);
  gl.uniform1f(u.uHaze, s.haze);
  gl.uniform1f(u.uAtmosphere, s.atmosphere);
  gl.uniform1f(u.uIntensity, s.intensity);
  gl.uniform4f(u.uShadow, shade.x * size.width, shade.y * size.height, shade.presence, 16);
  gl.uniform4fv(u.uPulses, pulseData);
  gl.uniform2f(u.uIntro, eased * 2.6, smoother(opening / 0.5));
  gl.uniform1f(u.uLight, s.light ? 1 : 0);
  gl.uniform1f(u.uOpacity, s.opacity);
}

export function aimDirection(
  s: LightRaysSettings,
  size: { width: number; height: number },
  aim: { x: number; y: number },
): { x: number; y: number } {
  const sourceX = s.origin.anchor[0] * size.width;
  const sourceY = s.origin.anchor[1] * size.height;
  const cos = Math.cos(s.tilt);
  const sin = Math.sin(s.tilt);
  let dirX = s.origin.dir[0] * cos - s.origin.dir[1] * sin;
  let dirY = s.origin.dir[0] * sin + s.origin.dir[1] * cos;
  if (s.follow && s.influence > 0) {
    const mx = aim.x * size.width - sourceX;
    const my = aim.y * size.height - sourceY;
    const ml = Math.hypot(mx, my) || 1;
    const bx = dirX + (mx / ml - dirX) * s.influence;
    const by = dirY + (my / ml - dirY) * s.influence;
    const bl = Math.hypot(bx, by) || 1;
    dirX = bx / bl;
    dirY = by / bl;
  }
  return { x: dirX, y: dirY };
}
