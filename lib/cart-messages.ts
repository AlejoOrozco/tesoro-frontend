import type { CartFailure } from "@/lib/cart-types";

const KNOWN_MESSAGES: Record<string, { readonly failure: CartFailure; readonly message: string }> = {
  "Not enough stock": { failure: "not-enough-stock", message: "No hay suficiente inventario." },
  "This product is not available": { failure: "unavailable", message: "Este producto no está disponible." },
  "Color not found": { failure: "color-not-found", message: "No encontramos ese color." },
  "Cart not found": { failure: "cart-not-found", message: "No encontramos el carrito." },
  "Item not found": { failure: "item-not-found", message: "Ese producto ya no está en el carrito." },
};

export const CART_FAILED_MESSAGE = "No pudimos actualizar el carrito. Inténtalo de nuevo.";
export const CART_UNREACHABLE_MESSAGE = "No pudimos conectar con la tienda. Inténtalo de nuevo.";

const KNOWN_ENTRIES = Object.entries(KNOWN_MESSAGES);

/** Known API messages become Spanish. Anything else stays off the screen. */
export function describeCartFailure(apiMessage: string | null): { readonly failure: CartFailure; readonly message: string } {
  const match = KNOWN_ENTRIES.find(([message]) => message === apiMessage);
  if (match === undefined) return { failure: "unreachable", message: CART_FAILED_MESSAGE };
  return match[1];
}
