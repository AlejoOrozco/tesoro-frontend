"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { ReactElement } from "react";

import { Button } from "@/components/button";
import { useCart } from "@/components/cart-provider";
import type { CatalogVariant } from "@/lib/catalog-types";

function addedLabel(quantity: number): string {
  if (quantity === 1) return "Hay 1 en el carrito.";
  return `Hay ${quantity} en el carrito.`;
}

const LINK_CLASSES =
  "underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export function AddToCart({ variant }: { readonly variant: CatalogVariant }): ReactElement {
  const cart = useCart();
  const lock = useRef(false);
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const soldOut = variant.stock <= 0;

  async function handleAdd(): Promise<void> {
    if (lock.current || soldOut) return;
    lock.current = true;
    setIsAdding(true);
    setMessage(null);
    try {
      const result = await cart.addItem(variant.id, 1);
      if (!result.ok) {
        if (result.failure === "aborted") return;
        setIsError(true);
        setMessage(result.message);
        return;
      }
      const line = result.cart.items.find((item) => item.variantId === variant.id);
      setIsError(false);
      setMessage(line === undefined ? "Listo, lo agregamos al carrito." : addedLabel(line.quantity));
    } finally {
      lock.current = false;
      setIsAdding(false);
    }
  }

  return (
    <div className="flex flex-col items-stretch gap-2 sm:items-start">
      <Button type="button" className="w-full sm:w-auto" disabled={soldOut || isAdding} aria-busy={isAdding} onClick={() => void handleAdd()}>
        {soldOut ? "Agotado" : isAdding ? "Agregando…" : "Agregar al carrito"}
      </Button>
      {message === null ? null : (
        <p className="text-sm" role={isError ? "alert" : "status"}>
          {message}
          {isError ? null : (
            <>
              {" "}
              <Link href="/cart" className={LINK_CLASSES}>
                Ver carrito
              </Link>
            </>
          )}
        </p>
      )}
    </div>
  );
}
