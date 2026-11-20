import { isAddQuantity, isSetQuantity } from "@/lib/cart-quantity";
import { CART_FAILED_MESSAGE, CART_UNREACHABLE_MESSAGE, describeCartFailure } from "@/lib/cart-messages";
import { parseCart } from "@/lib/cart-parse";
import type { CartResult } from "@/lib/cart-types";
import { logger } from "@/lib/logger";
import { isRecord } from "@/lib/unknown-record";

type CartRequestBody = { readonly variantId: string; readonly quantity: number } | { readonly quantity: number };

function isAbortError(cause: unknown): boolean {
  return cause instanceof Error && cause.name === "AbortError";
}

function readApiMessage(value: unknown): string | null {
  if (!isRecord(value)) return null;
  const message = value.message;
  if (typeof message !== "string" || message.length === 0) return null;
  return message;
}

async function readBody(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch (cause) {
    logger.error("Cart response was not JSON", cause);
    return null;
  }
}

function aborted(): CartResult {
  return { ok: false, failure: "aborted" };
}

function unreachable(message: string): CartResult {
  return { ok: false, failure: "unreachable", message };
}

/** Cookie session only. Do not send `x-csrf-token` or `recaptchaToken`. */
async function cartRequest(
  apiOrigin: string,
  path: string,
  method: "GET" | "POST" | "PATCH" | "DELETE",
  body?: CartRequestBody,
  signal?: AbortSignal,
): Promise<CartResult> {
  try {
    const headers: Record<string, string> = {};
    const init: RequestInit = { method, credentials: "include", cache: "no-store", headers, signal };
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(body);
    }
    const response = await fetch(`${apiOrigin}${path}`, init);
    const payload = await readBody(response);
    if (!response.ok) {
      const described = describeCartFailure(readApiMessage(payload));
      if (described.failure === "unreachable") logger.error(`${method} ${path} failed with status ${response.status}`);
      return { ok: false, failure: described.failure, message: described.message };
    }
    const cart = parseCart(payload);
    if (cart === null) {
      logger.error(`${method} ${path} returned an unexpected body`);
      return unreachable(CART_FAILED_MESSAGE);
    }
    return { ok: true, cart };
  } catch (cause) {
    if (isAbortError(cause)) return aborted();
    logger.error(`${method} ${path} failed`, cause);
    return unreachable(CART_UNREACHABLE_MESSAGE);
  }
}

function itemPath(itemId: string): string {
  return `/cart/items/${encodeURIComponent(itemId)}`;
}

export function getCart(apiOrigin: string | null, signal?: AbortSignal): Promise<CartResult> {
  if (apiOrigin === null) return Promise.resolve(unreachable(CART_UNREACHABLE_MESSAGE));
  return cartRequest(apiOrigin, "/cart", "GET", undefined, signal);
}

export function addCartItem(apiOrigin: string | null, variantId: string, quantity: number): Promise<CartResult> {
  if (apiOrigin === null || variantId.length === 0 || !isAddQuantity(quantity)) {
    logger.error("POST /cart/items was called with an invalid body");
    return Promise.resolve(unreachable(CART_FAILED_MESSAGE));
  }
  return cartRequest(apiOrigin, "/cart/items", "POST", { variantId, quantity });
}

export function setCartQuantity(apiOrigin: string | null, itemId: string, quantity: number): Promise<CartResult> {
  if (apiOrigin === null || itemId.length === 0 || !isSetQuantity(quantity)) {
    logger.error("PATCH /cart/items was called with an invalid body");
    return Promise.resolve(unreachable(CART_FAILED_MESSAGE));
  }
  return cartRequest(apiOrigin, itemPath(itemId), "PATCH", { quantity });
}

export function removeCartItem(apiOrigin: string | null, itemId: string): Promise<CartResult> {
  if (apiOrigin === null || itemId.length === 0) {
    logger.error("DELETE /cart/items was called without a line id");
    return Promise.resolve(unreachable(CART_FAILED_MESSAGE));
  }
  return cartRequest(apiOrigin, itemPath(itemId), "DELETE");
}
