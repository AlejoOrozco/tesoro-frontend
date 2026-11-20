import { isPayable } from "@/lib/cart-quantity";
import type { CartLine, CartPhoto, CartView } from "@/lib/cart-types";
import { isRecord, readBoolean, readString } from "@/lib/unknown-record";

function readWhole(record: Record<string, unknown>, key: string, minimum: number): number | null {
  const value = record[key];
  if (typeof value !== "number" || !Number.isInteger(value) || value < minimum) return null;
  return value;
}

function readCompareAt(record: Record<string, unknown>): number | null | undefined {
  const value = record.compareAtPrice;
  if (value === null) return null;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) return undefined;
  return value;
}

function readPhoto(value: unknown): CartPhoto | null | undefined {
  if (value === null) return null;
  if (!isRecord(value)) return undefined;
  const url = readString(value, "url");
  const altText = readString(value, "altText");
  if (url === null || altText === null) return undefined;
  return { url, altText };
}

function readLine(value: unknown): CartLine | null {
  if (!isRecord(value)) return null;
  const id = readString(value, "id");
  const variantId = readString(value, "variantId");
  const productSlug = readString(value, "productSlug");
  const productName = readString(value, "productName");
  const colorName = readString(value, "colorName");
  const colorHex = readString(value, "colorHex");
  const price = readWhole(value, "price", 0);
  const quantity = readWhole(value, "quantity", 1);
  const stock = readWhole(value, "stock", 0);
  const available = readBoolean(value, "available");
  const compareAtPrice = readCompareAt(value);
  const image = readPhoto(value.image);
  if (!id || !variantId || !productSlug || !productName || !colorName || !colorHex) return null;
  if (price === null || quantity === null || stock === null || available === null) return null;
  if (compareAtPrice === undefined || image === undefined) return null;
  return { id, variantId, productSlug, productName, colorName, colorHex, price, compareAtPrice, quantity, stock, available, image };
}

export function parseCart(value: unknown): CartView | null {
  if (!isRecord(value) || !Array.isArray(value.items)) return null;
  const items: CartLine[] = [];
  for (const item of value.items) {
    const line = readLine(item);
    if (line === null) return null;
    items.push(line);
  }
  return { items };
}

export function cartUnitCount(items: readonly CartLine[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/** Sum of lines the visitor could buy as they are. Over-stock and hidden lines stay out. */
export function cartPayableTotal(items: readonly CartLine[]): number {
  return items.reduce((sum, item) => (isPayable(item) ? sum + item.price * item.quantity : sum), 0);
}
