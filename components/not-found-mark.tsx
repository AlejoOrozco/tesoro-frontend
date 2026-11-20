import Image from "next/image";
import type { ReactElement } from "react";

import { brandAssets } from "@/assets/brand";

/** Diamond-only Tesoro mark for the 404 empty state (decorative; the title names the brand). */
export function NotFoundMark(): ReactElement {
  return (
    <Image
      src={brandAssets.diamondGold.src}
      alt=""
      width={120}
      height={68}
      className="h-16 w-auto object-contain"
      preload
    />
  );
}
