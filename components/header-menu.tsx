"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ReactElement, RefObject } from "react";

import { CloseIcon, MenuIcon } from "@/components/icons";
import { HeaderLocation } from "@/components/header-location";
import type { CatalogCategory } from "@/lib/catalog-types";
import { categoryNavItems, DEPARTMENT_ITEMS, shouldPrefetch, type NavItem } from "@/lib/navigation";

const MENU_LINK_CLASSES =
  "flex min-h-11 items-center rounded-md px-3 text-base text-chrome-foreground " +
  "transition-colors duration-micro hover:bg-white/10 hover:text-gold-200 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const TABLET_QUERY = "(min-width: 48rem)";

function lockPageScroll(): () => void {
  const html = document.documentElement;
  const body = document.body;
  const previousHtml = html.style.overflow;
  const previousBody = body.style.overflow;
  html.style.overflow = "hidden";
  body.style.overflow = "hidden";
  return () => {
    html.style.overflow = previousHtml;
    body.style.overflow = previousBody;
  };
}

function focusableIn(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")];
}

function trapTab(event: KeyboardEvent, roots: readonly HTMLElement[]): void {
  if (event.key !== "Tab") return;
  const nodes = roots.flatMap((root) => focusableIn(root));
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  if (first === undefined || last === undefined) return;
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
    return;
  }
  if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function useMenuDismiss(
  isOpen: boolean,
  rootRef: RefObject<HTMLDivElement | null>,
  panelRef: RefObject<HTMLDivElement | null>,
  buttonRef: RefObject<HTMLButtonElement | null>,
  setIsOpen: (open: boolean) => void,
): void {
  useEffect(() => {
    if (!isOpen) return;
    const unlock = lockPageScroll();

    function close(): void {
      setIsOpen(false);
      buttonRef.current?.focus();
    }

    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        close();
        return;
      }
      const roots = [rootRef.current, panelRef.current].filter((node): node is HTMLDivElement => node !== null);
      trapTab(event, roots);
    }

    panelRef.current?.querySelector<HTMLElement>("a[href], button")?.focus();
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      unlock();
    };
  }, [buttonRef, isOpen, panelRef, rootRef, setIsOpen]);
}

function useCloseOnTablet(setIsOpen: (open: boolean) => void): void {
  useEffect(() => {
    const media = window.matchMedia(TABLET_QUERY);
    function onChange(): void {
      if (media.matches) setIsOpen(false);
    }
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [setIsOpen]);
}

function MenuLinkList({
  items,
  onNavigate,
}: {
  readonly items: readonly NavItem[];
  readonly onNavigate: () => void;
}): ReactElement {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            prefetch={shouldPrefetch(item.href) ? undefined : false}
            className={MENU_LINK_CLASSES}
            aria-label={item.ariaLabel}
            onClick={onNavigate}
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function MenuPanel({
  menuId,
  panelRef,
  categories,
  onNavigate,
}: {
  readonly menuId: string;
  readonly panelRef: RefObject<HTMLDivElement | null>;
  readonly categories: readonly CatalogCategory[];
  readonly onNavigate: () => void;
}): ReactElement {
  return (
    <div
      ref={panelRef}
      id={menuId}
      role="dialog"
      aria-modal="true"
      aria-label="Menú principal"
      className="fixed inset-x-0 top-[var(--header-offset)] bottom-0 z-40 overflow-y-auto overscroll-y-contain bg-[var(--bar)] px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4"
    >
      <nav aria-label="Menú principal" className="mx-auto flex max-w-lg flex-col gap-6">
        <HeaderLocation />
        <div>
          <p className="px-3 text-xs font-bold tracking-wide text-gold-200">Categorías</p>
          <div className="mt-2">
            <MenuLinkList items={categoryNavItems(categories)} onNavigate={onNavigate} />
          </div>
        </div>
        <MenuLinkList items={DEPARTMENT_ITEMS} onNavigate={onNavigate} />
      </nav>
    </div>
  );
}

export function HeaderMenu({
  isHidden,
  categories,
}: {
  readonly isHidden: boolean;
  readonly categories: readonly CatalogCategory[];
}): ReactElement {
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  if (isHidden && isOpen) setIsOpen(false);
  useMenuDismiss(isOpen, rootRef, panelRef, buttonRef, setIsOpen);
  useCloseOnTablet(setIsOpen);

  return (
    <div ref={rootRef} className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
        onClick={() => setIsOpen((open) => !open)}
        className="header-icon inline-flex size-11 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {isOpen ? <CloseIcon className="size-6" /> : <MenuIcon className="size-6" />}
      </button>
      {isOpen ? createPortal(<MenuPanel menuId={menuId} panelRef={panelRef} categories={categories} onNavigate={() => setIsOpen(false)} />, document.body) : null}
    </div>
  );
}
