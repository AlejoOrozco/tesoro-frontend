"use client";

import Link from "next/link";
import type { ReactElement } from "react";

import { useCart } from "@/components/cart-provider";
import { HEADER_ICON_BUTTON_CLASSES, HEADER_ICON_GLYPH_CLASSES } from "@/components/header-icon-styles";
import { CartIcon, UserIcon } from "@/components/icons";
import { cartUnitCount } from "@/lib/cart-parse";
import { ThemeToggle } from "@/components/theme-toggle";
import { useVisitorSession } from "@/components/use-visitor-session";
import { ACCOUNT_ICON_BY_ID, shouldPrefetch } from "@/lib/navigation";
import type { SiteOrigins } from "@/lib/origins";
import type { VisitorSession } from "@/lib/visitor-session";

function cartLinkLabel(count: number): string | undefined {
  if (count < 1) return undefined;
  if (count === 1) return "Carrito, 1 producto";
  return `Carrito, ${count} productos`;
}

function CartLink(): ReactElement {
  const item = ACCOUNT_ICON_BY_ID.cart;
  const cart = useCart();
  const count = cart.status === "ready" ? cartUnitCount(cart.items) : 0;
  return (
    <Link
      href={item.href}
      prefetch={shouldPrefetch(item.href) ? undefined : false}
      aria-label={cartLinkLabel(count) ?? item.label}
      className={HEADER_ICON_BUTTON_CLASSES}
    >
      <span className="relative">
        <CartIcon className={HEADER_ICON_GLYPH_CLASSES} />
        {count > 0 ? (
          <span
            aria-hidden="true"
            className="absolute -top-2 -right-2 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-4 text-primary-foreground"
          >
            {count > 99 ? "99+" : count}
          </span>
        ) : null}
      </span>
      <span className="hidden lg:inline">{item.label}</span>
    </Link>
  );
}

function SessionLink({ href, label }: { readonly href: string | null; readonly label: string }): ReactElement {
  const content = (
    <>
      <UserIcon className={HEADER_ICON_GLYPH_CLASSES} />
      <span className="hidden lg:inline">{label}</span>
    </>
  );
  if (href === null) {
    return (
      <span className={HEADER_ICON_BUTTON_CLASSES} aria-label={label}>
        {content}
      </span>
    );
  }
  return (
    <a href={href} className={HEADER_ICON_BUTTON_CLASSES} aria-label={label}>
      {content}
    </a>
  );
}

function accountHref(appOrigin: string | null, session: VisitorSession): string | null {
  if (appOrigin === null || session.status === "loading") return null;
  if (session.status === "signed-in") return `${appOrigin}/account`;
  return `${appOrigin}/login`;
}

function AccountItem({
  appOrigin,
  session,
}: {
  readonly appOrigin: string | null;
  readonly session: VisitorSession;
}): ReactElement {
  if (session.status === "loading") {
    return (
      <li>
        <span className={HEADER_ICON_BUTTON_CLASSES} aria-busy="true" aria-label="Cargando sesión">
          <UserIcon className={HEADER_ICON_GLYPH_CLASSES} />
        </span>
      </li>
    );
  }

  const signedIn = session.status === "signed-in";
  return (
    <li>
      <SessionLink href={accountHref(appOrigin, session)} label={signedIn ? "Cuenta" : "Iniciar sesión"} />
    </li>
  );
}

/** Theme, then the app session link, then cart. Account pages live on the app host. */
export function HeaderAccountIcons({ origins }: { readonly origins: SiteOrigins }): ReactElement {
  const session = useVisitorSession(origins.apiOrigin);

  return (
    <ul className="flex items-center gap-1 lg:gap-4">
      <li>
        <ThemeToggle />
      </li>
      <AccountItem appOrigin={origins.appOrigin} session={session} />
      <li>
        <CartLink />
      </li>
    </ul>
  );
}
