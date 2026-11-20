"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Dispatch, ReactElement, ReactNode, SetStateAction } from "react";

import { addCartItem, getCart, removeCartItem, setCartQuantity } from "@/lib/cart-api";
import type { CartLine, CartResult } from "@/lib/cart-types";
import { subscribeDocumentReturn } from "@/lib/document-return";

interface CartContextValue {
  readonly status: "loading" | "ready" | "error";
  readonly items: readonly CartLine[];
  readonly reload: () => void;
  readonly addItem: (variantId: string, quantity: number) => Promise<CartResult>;
  readonly setQuantity: (itemId: string, quantity: number) => Promise<CartResult>;
  readonly removeItem: (itemId: string) => Promise<CartResult>;
}

const CartContext = createContext<CartContextValue | null>(null);

type Enqueue = <T>(task: () => Promise<T>) => Promise<T>;
type SetItems = Dispatch<SetStateAction<readonly CartLine[]>>;
type SetStatus = Dispatch<SetStateAction<"loading" | "ready" | "error">>;

function createQueue(): Enqueue {
  let previous = Promise.resolve();
  return (task) => {
    const run = previous.then(task, task);
    previous = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  };
}

function isAborted(result: CartResult): boolean {
  return !result.ok && result.failure === "aborted";
}

function showEmptyCart(setItems: SetItems, setStatus: SetStatus): void {
  setItems([]);
  setStatus("ready");
}

function applyLoaded(result: CartResult, setItems: SetItems, setStatus: SetStatus): void {
  if (isAborted(result)) return;
  if (!result.ok) {
    if (result.failure === "cart-not-found") {
      showEmptyCart(setItems, setStatus);
      return;
    }
    setStatus("error");
    return;
  }
  setItems(result.cart.items);
  setStatus("ready");
}

/** A later read replaces the lines. A failed read leaves the cart the visitor already has. */
function applyQuietCart(result: CartResult, setItems: SetItems, setStatus: SetStatus): void {
  if (isAborted(result) || !result.ok) return;
  setItems(result.cart.items);
  setStatus("ready");
}

/**
 * Login on the app attaches this browser's cart and sets `tesoro_cart` to the account cart.
 * Logout clears that cookie. An open page reads the cart again when the visitor comes back.
 */
function subscribeCartReturn(enqueue: Enqueue, apiOrigin: string | null, setItems: SetItems, setStatus: SetStatus): () => void {
  const controller = new AbortController();
  const stopWatching = subscribeDocumentReturn(() => {
    void enqueue(async () => {
      if (controller.signal.aborted) return;
      const result = await getCart(apiOrigin, controller.signal);
      if (controller.signal.aborted) return;
      applyQuietCart(result, setItems, setStatus);
    });
  });
  return () => {
    controller.abort();
    stopWatching();
  };
}

function applyMutation(result: CartResult, setItems: SetItems, setStatus: SetStatus, onMissingItem: () => void): void {
  if (isAborted(result)) return;
  if (!result.ok) {
    if (result.failure === "cart-not-found") showEmptyCart(setItems, setStatus);
    if (result.failure === "item-not-found") onMissingItem();
    return;
  }
  setItems(result.cart.items);
  setStatus("ready");
}

function subscribeCartLoad(enqueue: Enqueue, apiOrigin: string | null, setItems: SetItems, setStatus: SetStatus): () => void {
  const controller = new AbortController();
  void enqueue(async () => {
    if (controller.signal.aborted) return;
    const result = await getCart(apiOrigin, controller.signal);
    if (controller.signal.aborted) return;
    applyLoaded(result, setItems, setStatus);
  });
  return () => controller.abort();
}

function useCartCommands(
  apiOrigin: string | null,
  enqueue: Enqueue,
  setItems: SetItems,
  setStatus: SetStatus,
  refresh: () => void,
): Pick<CartContextValue, "reload" | "addItem" | "setQuantity" | "removeItem"> {
  const mutate = useCallback(
    (run: () => Promise<CartResult>): Promise<CartResult> =>
      enqueue(async () => {
        const result = await run();
        applyMutation(result, setItems, setStatus, refresh);
        return result;
      }),
    [enqueue, refresh, setItems, setStatus],
  );
  const addItem = useCallback(
    (variantId: string, quantity: number) => mutate(() => addCartItem(apiOrigin, variantId, quantity)),
    [apiOrigin, mutate],
  );
  const setQuantity = useCallback(
    (itemId: string, quantity: number) => mutate(() => setCartQuantity(apiOrigin, itemId, quantity)),
    [apiOrigin, mutate],
  );
  const removeItem = useCallback(
    (itemId: string) => mutate(() => removeCartItem(apiOrigin, itemId)),
    [apiOrigin, mutate],
  );
  const reload = useCallback(() => {
    setStatus("loading");
    refresh();
  }, [refresh, setStatus]);
  return { reload, addItem, setQuantity, removeItem };
}

function useCartState(apiOrigin: string | null): CartContextValue {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [items, setItems] = useState<readonly CartLine[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [enqueue] = useState<Enqueue>(() => createQueue());

  useEffect(() => subscribeCartLoad(enqueue, apiOrigin, setItems, setStatus), [apiOrigin, enqueue, reloadKey]);
  useEffect(() => subscribeCartReturn(enqueue, apiOrigin, setItems, setStatus), [apiOrigin, enqueue]);

  const refresh = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);
  const commands = useCartCommands(apiOrigin, enqueue, setItems, setStatus, refresh);

  return { status, items, ...commands };
}

export function CartProvider({
  apiOrigin,
  children,
}: {
  readonly apiOrigin: string | null;
  readonly children: ReactNode;
}): ReactElement {
  const value = useCartState(apiOrigin);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (value === null) throw new Error("useCart must be used inside CartProvider");
  return value;
}
