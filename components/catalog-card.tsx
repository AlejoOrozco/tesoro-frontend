import Link from "next/link";
import type { ReactElement } from "react";

import { DiscountDiamond } from "@/components/discount-diamond";
import { ProductPrice } from "@/components/product-price";
import { RemotePhoto } from "@/components/remote-photo";
import { discountPercent } from "@/lib/money";
import type { CatalogCard } from "@/lib/catalog-types";

export function CatalogCardView({ product }: { readonly product: CatalogCard }): ReactElement {
  const listPrice = product.compareAtPrice ?? product.price;
  const percent = discountPercent(listPrice, product.price);
  return (
    <Link
      href={`/products/${product.slug}`}
      className="card-shell card-lit card-lift card-enter gold-rim flex h-full flex-col gap-4 overflow-hidden p-2 backdrop-blur-[14px] [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg">
        <RemotePhoto url={product.image?.url ?? null} alt={product.image?.altText ?? ""} className="h-[75%] w-[75%] object-contain" />
        <DiscountDiamond percent={percent} />
      </div>
      <h2 className="card-title line-clamp-2 px-2 text-sm font-bold leading-5 sm:px-4 sm:text-base">{product.name}</h2>
      <div className="flex flex-col gap-2 px-2 pb-3 sm:px-4 sm:pb-4">
        <ProductPrice listPrice={listPrice} price={product.price} />
        {product.inStock ? null : <p className="text-xs text-muted">Agotado</p>}
      </div>
    </Link>
  );
}
