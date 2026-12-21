import type { ReactElement } from "react";

import type { DescribedImage } from "@/assets/described-image";
import { categoryImages } from "@/assets/categories";
import { CategoryCard } from "@/components/category-card";
import { CATEGORY_ITEMS } from "@/lib/navigation";

const CATEGORY_IMAGE_BY_HREF: Record<(typeof CATEGORY_ITEMS)[number]["href"], DescribedImage> = {
  "/category/phones": categoryImages.phones,
  "/category/audio": categoryImages.audio,
  "/category/power": categoryImages.power,
  "/category/cases": categoryImages.cases,
  "/category/wearables": categoryImages.wearables,
};

export function HeroTrust(): ReactElement {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
      {CATEGORY_ITEMS.map((item) => {
        const image = CATEGORY_IMAGE_BY_HREF[item.href];
        return (
          <li key={item.href}>
            <CategoryCard item={item} image={image} />
          </li>
        );
      })}
    </ul>
  );
}
