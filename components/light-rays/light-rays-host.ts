import type { LightRaysSettings } from "@/components/light-rays/light-rays-settings";

export interface RayHost {
  readonly gl: WebGL2RenderingContext;
  readonly canvas: HTMLCanvasElement;
  readonly container: HTMLElement;
  readonly settingsRef: { readonly current: LightRaysSettings };
  readonly size: { width: number; height: number; ratio: number };
  readonly pointer: { x: number; y: number; inside: boolean; seen: boolean };
  readonly shade: { x: number; y: number; presence: number };
  readonly pulses: { age: number }[];
  readonly reduced: boolean;
  lost: boolean;
  visible: boolean;
  pageVisible: boolean;
  wake: () => void;
}

export interface RayClock {
  time: number;
  opening: number;
  last: number;
  aim: { x: number; y: number };
  pulseData: Float32Array;
}
