"use client";

import Link from "next/link";
import type { ReactElement } from "react";

import { RemotePhoto } from "@/components/remote-photo";
import type { CartPhoto as CartPhotoModel } from "@/lib/cart-types";

const FRAME = "size-20 rounded-sm bg-background object-contain";

export function CartLinePhoto({ image }: { readonly image: CartPhotoModel | null }): ReactElement {
  return (
    <RemotePhoto
      key={image?.url ?? "none"}
      url={image?.url ?? null}
      alt={image?.altText ?? ""}
      className={FRAME}
      emptyClassName="size-20 rounded-sm bg-background"
    />
  );
}

const PRODUCT_LINK_CLASSES =
  "font-medium underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export function CartProductLink({ slug, name }: { readonly slug: string; readonly name: string }): ReactElement {
  return (
    <Link href={`/products/${encodeURIComponent(slug)}`} className={PRODUCT_LINK_CLASSES}>
      {name}
    </Link>
  );
}
