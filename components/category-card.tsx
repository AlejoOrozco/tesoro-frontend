import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";

import type { DescribedImage } from "@/assets/described-image";
import { shouldPrefetch, type NavItem } from "@/lib/navigation";

/** Full-bleed photo. The category name is painted in the picture. */
export function CategoryCard({
  item,
  image,
}: {
  readonly item: NavItem;
  readonly image: DescribedImage;
}): ReactElement {
  return (
    <Link
      href={item.href}
      prefetch={shouldPrefetch(item.href) ? undefined : false}
      className="category-photo card-lift gold-rim block aspect-[7/4] w-full overflow-hidden rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes="(min-width: 1024px) 15rem, (min-width: 640px) 42vw, 90vw"
        className="object-contain object-center"
      />
      <span className="sr-only">{item.label}</span>
    </Link>
  );
}
