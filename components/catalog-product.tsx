"use client";

import { useState } from "react";
import type { ReactElement } from "react";

import { AddToCart } from "@/components/add-to-cart";
import { ProductPrice } from "@/components/product-price";
import { RemotePhoto } from "@/components/remote-photo";
import { imagesForColor } from "@/lib/catalog-images";
import type { CatalogProduct, CatalogVariant } from "@/lib/catalog-types";
import { stockCopy } from "@/lib/stock-copy";
import { Heading, Text } from "@/components/typography";

const SWATCH_HEX = /^#[0-9A-Fa-f]{6}$/;

function defaultVariant(variants: readonly CatalogVariant[]): CatalogVariant | null {
  if (variants.length === 0) return null;
  return variants.find((variant) => variant.isDefault) ?? variants[0];
}

function ColorPicker({
  variants,
  selectedId,
  onSelect,
}: {
  readonly variants: readonly CatalogVariant[];
  readonly selectedId: string;
  readonly onSelect: (variantId: string) => void;
}): ReactElement | null {
  if (variants.length < 2) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {variants.map((variant) => {
        const selected = variant.id === selectedId;
        const swatch = SWATCH_HEX.test(variant.colorHex) ? variant.colorHex : undefined;
        return (
          <li key={variant.id}>
            <button
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(variant.id)}
              className={[
                "inline-flex min-h-11 items-center gap-2 rounded-md border px-3 text-sm",
                selected ? "border-primary" : "border-border",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
              ].join(" ")}
            >
              <span aria-hidden="true" className="size-4 rounded-full border border-border" style={swatch === undefined ? undefined : { backgroundColor: swatch }} />
              {variant.colorName}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function CatalogProductView({ product }: { readonly product: CatalogProduct }): ReactElement {
  const initial = defaultVariant(product.variants);
  const [selectedId, setSelectedId] = useState(initial?.id ?? "");
  const selected = product.variants.find((variant) => variant.id === selectedId) ?? initial ?? null;
  const price = selected?.price ?? product.price;
  const compareAt = selected?.compareAtPrice ?? product.compareAtPrice;
  const photos = selected === null ? product.images : imagesForColor(product.images, selected.id);
  const photo = photos[0] ?? null;

  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-8">
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-sm bg-background">
        <RemotePhoto
          key={photo?.id ?? "none"}
          url={photo?.url ?? null}
          alt={photo?.altText ?? ""}
          className="h-full w-full object-contain p-4 sm:p-8"
        />
      </div>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">{product.brand}</p>
        <Heading level={1}>{product.name}</Heading>
        <ProductPrice listPrice={compareAt ?? price} price={price} />
        <p className="text-sm">{selected === null ? null : stockCopy(selected.stock)}</p>
        {selected === null ? null : <ColorPicker variants={product.variants} selectedId={selected.id} onSelect={setSelectedId} />}
        {selected === null ? null : <AddToCart key={selected.id} variant={selected} />}
        <Text>{product.shortDescription}</Text>
        <Text>{product.description}</Text>
        <p className="text-sm text-muted">
          {product.weightGrams} g · {product.lengthCm} × {product.widthCm} × {product.heightCm} cm · {product.warrantyMonths} meses de garantía
        </p>
      </div>
    </div>
  );
}
