export interface CartPhoto {
  readonly url: string;
  readonly altText: string;
}

export interface CartLine {
  readonly id: string;
  readonly variantId: string;
  readonly productSlug: string;
  readonly productName: string;
  readonly colorName: string;
  readonly colorHex: string;
  readonly price: number;
  readonly compareAtPrice: number | null;
  readonly quantity: number;
  readonly stock: number;
  readonly available: boolean;
  readonly image: CartPhoto | null;
}

export interface CartView {
  readonly items: readonly CartLine[];
}

/** Visitor-facing failures. `aborted` is a cancelled request, not an error to show. */
export type CartFailure =
  | "not-enough-stock"
  | "unavailable"
  | "color-not-found"
  | "cart-not-found"
  | "item-not-found"
  | "unreachable";

export type CartResult =
  | { readonly ok: true; readonly cart: CartView }
  | { readonly ok: false; readonly failure: "aborted" }
  | { readonly ok: false; readonly failure: CartFailure; readonly message: string };
