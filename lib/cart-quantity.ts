import type { CartLine } from "@/lib/cart-types";

/** API rejects quantities outside 1–1000. Stock is the real ceiling. */
export const CART_QUANTITY_MAX = 1000;

type QuantityLine = Pick<CartLine, "available" | "quantity" | "stock">;

export function isAddQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity >= 1 && quantity <= CART_QUANTITY_MAX;
}

export function isSetQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity >= 0 && quantity <= CART_QUANTITY_MAX;
}

export function canIncreaseQuantity(item: QuantityLine): boolean {
  if (!item.available) return false;
  if (item.quantity >= item.stock) return false;
  return item.quantity < CART_QUANTITY_MAX;
}

/**
 * Next quantity to save. `0` removes the line.
 * When stock dropped below the line, jump straight to stock — a one-step
 * decrease can still be over the limit and the API will reject it.
 */
export function nextLowerQuantity(item: Pick<CartLine, "quantity" | "stock">): number {
  if (item.quantity <= 1 || item.stock <= 0) return 0;
  const stepped = item.quantity - 1;
  if (stepped > item.stock) return item.stock;
  return stepped;
}

export function decreaseQuantityLabel(item: Pick<CartLine, "quantity" | "stock">): string {
  const next = nextLowerQuantity(item);
  if (next === 0) return "Quitar del carrito";
  if (item.quantity - next > 1) return `Bajar la cantidad a ${next}`;
  return "Bajar cantidad";
}

export function lineAttention(item: QuantityLine): string | null {
  if (!item.available) return "Este producto ya no está disponible. Quítalo para seguir.";
  if (item.quantity <= item.stock) return null;
  if (item.stock <= 0) return "No hay inventario. Quítalo para seguir.";
  if (item.stock === 1) return "Solo queda 1. Baja la cantidad.";
  return `Solo quedan ${item.stock}. Baja la cantidad.`;
}

/** A line can be counted in the total only when the visitor could check out with it as-is. */
export function isPayable(item: QuantityLine): boolean {
  return item.available && item.quantity >= 1 && item.quantity <= item.stock;
}
