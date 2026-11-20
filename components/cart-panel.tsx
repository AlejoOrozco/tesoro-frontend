"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { ReactElement, RefObject } from "react";

import { Button, ButtonLink } from "@/components/button";
import { useCart } from "@/components/cart-provider";
import { CartLineRow } from "@/components/cart-line";
import { EmptyState } from "@/components/empty-state";
import { AlertTriangleIcon, CartIcon } from "@/components/icons";
import { Heading, Text } from "@/components/typography";
import { isPayable } from "@/lib/cart-quantity";
import { cartPayableTotal, cartUnitCount } from "@/lib/cart-parse";
import type { CartLine } from "@/lib/cart-types";
import { formatCop } from "@/lib/money";

const TEXT_LINK_CLASSES =
  "inline-flex min-h-11 items-center text-sm underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

function CartSkeleton(): ReactElement {
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-4" aria-busy="true" aria-label="Cargando el carrito">
      <div className="h-8 w-40 rounded-sm bg-surface motion-safe:animate-pulse" />
      <div className="h-28 rounded-lg bg-surface motion-safe:animate-pulse" />
      <div className="h-28 rounded-lg bg-surface motion-safe:animate-pulse" />
    </div>
  );
}

function EmptyCart({ regionRef }: { readonly regionRef: RefObject<HTMLDivElement | null> }): ReactElement {
  return (
    <div ref={regionRef} tabIndex={-1} className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
      <EmptyState
        icon={<CartIcon />}
        title="Tu carrito está vacío"
        description="Cuando agregues un producto, lo verás aquí."
        action={<ButtonLink href="/products">Ver el catálogo</ButtonLink>}
      />
    </div>
  );
}

function CartSummary({ items }: { readonly items: readonly CartLine[] }): ReactElement {
  const units = cartUnitCount(items);
  const excluded = items.some((item) => !isPayable(item));
  return (
    <div className="grid gap-2 border-t border-border pt-4">
      <Text>
        {units} {units === 1 ? "unidad" : "unidades"}
      </Text>
      <p className="text-lg font-medium tabular-nums">Total {formatCop(cartPayableTotal(items))}</p>
      {excluded ? <p className="text-sm">Algunos productos no entran en el total. Baja la cantidad o quítalos.</p> : null}
      <p className="text-sm text-muted">El pago llega después. Por ahora puedes dejar los productos aquí.</p>
      <Link href="/products" className={TEXT_LINK_CLASSES}>
        Seguir mirando
      </Link>
    </div>
  );
}

function useEmptyCartFocus(itemCount: number, status: "loading" | "ready" | "error"): RefObject<HTMLDivElement | null> {
  const regionRef = useRef<HTMLDivElement>(null);
  const hadItems = useRef(false);

  useEffect(() => {
    if (itemCount > 0) {
      hadItems.current = true;
      return;
    }
    if (status !== "ready" || !hadItems.current) return;
    hadItems.current = false;
    regionRef.current?.focus();
  }, [itemCount, status]);

  return regionRef;
}

export function CartPanel(): ReactElement {
  const cart = useCart();
  const emptyRef = useEmptyCartFocus(cart.items.length, cart.status);

  if (cart.status === "loading") return <CartSkeleton />;
  if (cart.status === "error") {
    return (
      <EmptyState
        icon={<AlertTriangleIcon />}
        title="No pudimos abrir el carrito"
        description="La tienda no respondió. Inténtalo de nuevo en un momento."
        action={
          <Button type="button" onClick={cart.reload}>
            Reintentar
          </Button>
        }
      />
    );
  }
  if (cart.items.length === 0) return <EmptyCart regionRef={emptyRef} />;

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-8">
      <Heading level={1}>Carrito</Heading>
      <ul className="grid gap-4">
        {cart.items.map((item) => (
          <CartLineRow key={item.id} item={item} />
        ))}
      </ul>
      <CartSummary items={cart.items} />
    </div>
  );
}
