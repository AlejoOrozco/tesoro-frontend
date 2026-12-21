export interface NavItem {
  readonly href: string;
  readonly label: string;
  readonly ariaLabel?: string;
}

/** Labels are user-visible (Spanish); routes are English. /about and /contact land in Stage 5. */
export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Inicio" },
  { href: "/about", label: "Nosotros" },
  { href: "/contact", label: "Contacto" },
];

export type AccountIconId = "cart";

export interface AccountIconItem extends NavItem {
  readonly id: AccountIconId;
}

/** Cart stays on this site. Sign-in and the account page live on the app host. */
export const ACCOUNT_ICON_BY_ID: Record<AccountIconId, AccountIconItem> = {
  cart: { id: "cart", href: "/cart", label: "Carrito" },
};

export function categoryNavItems(
  categories: readonly { readonly slug: string; readonly name: string }[],
): readonly NavItem[] {
  if (categories.length === 0) return CATEGORY_ITEMS;
  return [
    { href: "/products", label: "Todos" },
    ...categories.map((category) => ({
      href: `/products?category=${encodeURIComponent(category.slug)}`,
      label: category.name,
    })),
  ];
}

/** Placeholder catalog groups until category pages land. */
export const CATEGORY_ITEMS: readonly NavItem[] = [
  { href: "/category/phones", label: "Celulares y accesorios" },
  { href: "/category/audio", label: "Audio" },
  { href: "/category/power", label: "Carga y energía" },
  { href: "/category/cases", label: "Cables de conexión" },
  { href: "/category/wearables", label: "Relojes inteligentes" },
];

/** Secondary header links. Ofertas jumps to the live rail; the rest 404 until Stage 5. */
export const DEPARTMENT_ITEMS: readonly NavItem[] = [
  { href: "/#productos", label: "Ofertas" },
  { href: "/services", label: "Servicios" },
  { href: "/pqr", label: "PQR", ariaLabel: "Peticiones, quejas y reclamos" },
];

/** Legal pages land in Stage 5.3; until then these resolve to the branded 404. */
export const LEGAL_ITEMS: readonly NavItem[] = [
  { href: "/terms", label: "Términos y condiciones" },
  { href: "/privacy", label: "Privacidad y habeas data" },
];

const LIVE_EXACT_PATHS = new Set(["/", "/products", "/search", "/cart"]);

/** Viewport prefetch only for routes that exist. Missing pages would download a 404. */
export function shouldPrefetch(href: string): boolean {
  const path = href.split(/[?#]/)[0] ?? "";
  if (LIVE_EXACT_PATHS.has(path)) return true;
  return path.startsWith("/products/");
}
