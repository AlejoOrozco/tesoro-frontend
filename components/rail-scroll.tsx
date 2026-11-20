"use client";

import { useEffect, useState, type ReactElement } from "react";
import { LineChevron } from "@/components/icons";

const RAIL_ITEM_CLASS = "w-[var(--rail-card)] shrink-0 snap-start";

interface ScrollEnds {
  readonly canPrev: boolean;
  readonly canNext: boolean;
}

const EDGE_PX = 1;
const FADE_PX = 64;

function readScrollEnds(list: HTMLElement): ScrollEnds {
  const max = list.scrollWidth - list.clientWidth;
  return { canPrev: list.scrollLeft > 1, canNext: max - list.scrollLeft > 1 };
}

/** The card's own pixels dissolve across the last 64px that cross the row edge. */
function cardMask(box: DOMRect, rail: DOMRect, ends: ScrollEnds): string {
  const crossesRight = ends.canNext && box.left < rail.right - EDGE_PX && box.right > rail.right + EDGE_PX;
  const crossesLeft = ends.canPrev && box.left < rail.left - EDGE_PX && box.right > rail.left + EDGE_PX;
  if (!crossesLeft && !crossesRight) return "";
  const left = Math.max(0, rail.left - box.left);
  const right = Math.min(box.width, rail.right - box.left);
  const fadeIn = Math.min(right, left + FADE_PX);
  const fadeOut = Math.max(left, right - FADE_PX);
  if (crossesLeft && crossesRight && fadeIn < fadeOut) {
    return `linear-gradient(to right, transparent ${left}px, #000 ${fadeIn}px, #000 ${fadeOut}px, transparent ${right}px)`;
  }
  if (crossesLeft && !crossesRight) return `linear-gradient(to right, transparent ${left}px, #000 ${fadeIn}px)`;
  if (!crossesLeft) return `linear-gradient(to right, #000 ${fadeOut}px, transparent ${right}px)`;
  const mid = (left + right) / 2;
  return `linear-gradient(to right, transparent ${left}px, #000 ${mid}px, transparent ${right}px)`;
}

function setCardMask(card: HTMLElement, mask: string): void {
  if (card.style.getPropertyValue("mask-image") === mask) return;
  if (mask === "") {
    card.style.removeProperty("mask-image");
    card.style.removeProperty("-webkit-mask-image");
    return;
  }
  card.style.setProperty("mask-image", mask);
  card.style.setProperty("-webkit-mask-image", mask);
}

function paintRailFades(list: HTMLElement, ends: ScrollEnds): void {
  const rail = list.getBoundingClientRect();
  for (const item of list.children) {
    if (!(item instanceof HTMLElement)) continue;
    const card = item.firstElementChild;
    if (!(card instanceof HTMLElement)) continue;
    setCardMask(card, cardMask(item.getBoundingClientRect(), rail, ends));
  }
}

function pageDistance(list: HTMLElement): number {
  const item = list.firstElementChild;
  if (!(item instanceof HTMLElement)) return list.clientWidth;
  const gap = Number.parseFloat(getComputedStyle(list).columnGap) || 0;
  const step = item.offsetWidth + gap;
  const visible = Math.max(1, Math.round((list.clientWidth + gap) / step));
  return visible * step;
}

function useRailScroll(): {
  readonly ends: ScrollEnds;
  readonly listRef: (node: HTMLUListElement | null) => void;
  readonly scrollByPage: (direction: -1 | 1) => void;
} {
  const [list, setList] = useState<HTMLUListElement | null>(null);
  const [ends, setEnds] = useState<ScrollEnds>({ canPrev: false, canNext: false });

  useEffect(() => {
    if (list === null) return;
    const update = (): void => {
      const next = readScrollEnds(list);
      paintRailFades(list, next);
      setEnds((current) =>
        current.canPrev === next.canPrev && current.canNext === next.canNext ? current : next,
      );
    };
    update();
    list.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(list);
    return () => {
      list.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [list]);

  const scrollByPage = (direction: -1 | 1): void => {
    if (list === null) return;
    list.scrollBy({ left: direction * pageDistance(list), behavior: "smooth" });
  };

  return { ends, listRef: setList, scrollByPage };
}

function RailArrow({
  direction,
  disabled,
  onClick,
  className,
}: {
  readonly direction: "prev" | "next";
  readonly disabled: boolean;
  readonly onClick: () => void;
  readonly className?: string;
}): ReactElement | null {
  if (disabled) return null;
  const isPrev = direction === "prev";
  return (
    <button
      type="button"
      aria-label={isPrev ? "Ver productos anteriores" : "Ver más productos"}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={[
        "line-arrow pointer-events-auto absolute top-1/2 z-10 inline-flex size-11 -translate-y-1/2 items-center justify-center text-foreground",
        "active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        className ?? (isPrev ? "left-0" : "right-0"),
      ].join(" ")}
    >
      <LineChevron direction={direction} />
    </button>
  );
}

export { RAIL_ITEM_CLASS, RailArrow, useRailScroll };
