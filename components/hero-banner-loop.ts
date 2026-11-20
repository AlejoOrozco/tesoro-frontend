import { HERO_SLIDES, type HeroSlide } from "@/assets/hero";

export const ROTATE_MS = 5000;
export const SLIDE_COUNT = HERO_SLIDES.length;
export const SLIDE_LABELS = HERO_SLIDES.map((slide) => slide.alt);
export const FIRST_VISUAL = 1;
export const LAST_VISUAL = SLIDE_COUNT;
export const FIRST_CLONE = SLIDE_COUNT + 1;
export const LAST_CLONE = 0;

function loopSlides(slides: readonly HeroSlide[]): readonly HeroSlide[] {
  const first = slides[0];
  const last = slides[slides.length - 1];
  if (!first || !last) return slides;
  return [{ ...last, id: `${last.id}-loop-start` }, ...slides, { ...first, id: `${first.id}-loop-end` }];
}

export const HERO_TRACK = loopSlides(HERO_SLIDES);

export function slideIndexFromVisual(visual: number): number {
  if (visual === LAST_CLONE) return SLIDE_COUNT - 1;
  if (visual === FIRST_CLONE) return 0;
  return visual - FIRST_VISUAL;
}

export function restingVisual(visual: number): number {
  if (visual === FIRST_CLONE) return FIRST_VISUAL;
  if (visual === LAST_CLONE) return LAST_VISUAL;
  return visual;
}
