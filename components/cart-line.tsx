"use client";

import { useRef, useState } from "react";
import type { ReactElement } from "react";

import { Button } from "@/components/button";
import { useCart } from "@/components/cart-provider";
import { CartLinePhoto, CartProductLink } from "@/components/cart-photo";
import { ProductPrice } from "@/components/product-price";
import { canIncreaseQuantity, decreaseQuantityLabel, lineAttention, nextLowerQuantity } from "@/lib/cart-quantity";
import type { CartLine } from "@/lib/cart-types";
import { formatCop } from "@/lib/money";
import { stockCopy } from "@/lib/stock-copy";

const SWATCH_HEX = /^#[0-9A-Fa-f]{6}$/;

function ColorSwatch({ colorHex }: { readonly colorHex: string }): ReactElement | null {
  if (!SWATCH_HEX.test(colorHex)) return null;
  return <span aria-hidden="true" className="size-4 shrink-0 rounded-full border border-border" style={{ backgroundColor: colorHex }} />;
}

function LineCopy({ item, message }: { readonly item: CartLine; readonly message: string | null }): ReactElement {
  const attention = lineAttention(item);
  return (
    <div className="grid gap-2">
      <CartProductLink slug={item.productSlug} name={item.productName} />
      <p className="flex items-center gap-2 text-sm text-muted">
        <ColorSwatch colorHex={item.colorHex} />
        {item.colorName}
      </p>
      <ProductPrice listPrice={item.compareAtPrice ?? item.price} price={item.price} />
      <p className="text-sm tabular-nums">Total de la línea {formatCop(item.price * item.quantity)}</p>
      <p className="text-sm">{attention ?? stockCopy(item.stock)}</p>
      {message === null ? null : (
        <p className="text-sm" role="alert">
          {message}
        </p>
      )}
    </div>
  );
}

function QuantityControls({
  item,
  pending,
  onCommit,
}: {
  readonly item: CartLine;
  readonly pending: boolean;
  readonly onCommit: (next: number) => void;
}): ReactElement | null {
  if (!item.available) return null;
  const next = nextLowerQuantity(item);
  return (
    <div className="flex items-center gap-2">
      <Button type="button" variant="secondary" disabled={item.quantity <= 1 || pending} aria-label={decreaseQuantityLabel(item)} onClick={() => onCommit(next)}>
        −
      </Button>
      <span className="min-w-8 text-center tabular-nums">{item.quantity}</span>
      <Button
        type="button"
        variant="secondary"
        disabled={!canIncreaseQuantity(item) || pending}
        aria-label="Subir cantidad"
        onClick={() => onCommit(item.quantity + 1)}
      >
        +
      </Button>
    </div>
  );
}

export function CartLineRow({ item }: { readonly item: CartLine }): ReactElement {
  const cart = useCart();
  const lock = useRef(false);
  const [pending, setPending] = useState<"change" | "remove" | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function commit(next: number): Promise<void> {
    if (lock.current) return;
    lock.current = true;
    setPending(next === 0 ? "remove" : "change");
    setMessage(null);
    try {
      const result = next === 0 ? await cart.removeItem(item.id) : await cart.setQuantity(item.id, next);
      if (!result.ok && result.failure !== "aborted" && result.failure !== "item-not-found" && result.failure !== "cart-not-found") {
        setMessage(result.message);
      }
    } finally {
      lock.current = false;
      setPending(null);
    }
  }

  return (
    <li className="grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-[5rem_minmax(0,1fr)_auto]" aria-busy={pending !== null}>
      <CartLinePhoto image={item.image} />
      <LineCopy item={item} message={message} />
      <div className="flex flex-wrap items-center gap-2">
        <QuantityControls item={item} pending={pending !== null} onCommit={(next) => void commit(next)} />
        <Button type="button" variant="secondary" disabled={pending !== null} aria-busy={pending === "remove"} onClick={() => void commit(0)}>
          {pending === "remove" ? "Quitando…" : "Quitar"}
        </Button>
      </div>
    </li>
  );
}
