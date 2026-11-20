import type { ReactElement } from "react";

import { formatCop } from "@/lib/money";

export function ProductPrice({
  listPrice,
  price,
}: {
  readonly listPrice: number;
  readonly price: number;
}): ReactElement {
  return (
    <div className="flex flex-col gap-2">
      {listPrice > price ? <p className="card-meta text-xs line-through">{formatCop(listPrice)}</p> : null}
      <p className="product-sale text-sm font-bold leading-tight">{formatCop(price)}</p>
    </div>
  );
}
