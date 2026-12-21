import Image from "next/image";
import type { ReactElement } from "react";

import { brandAssets } from "@/assets/brand";

interface BrandLockupProps {
  /** Pass-through to next/image — true for above-the-fold usage (header). */
  readonly preload?: boolean;
  readonly className?: string;
}

/**
 * Stacked gold lockup (diamond + Tesoro Global SAS) for navy chrome.
 * The source file is a padded square; the frame crops to the artwork so the
 * mark reads at header height without the typed wordmark beside it.
 */
export function BrandLockup({ preload = false, className }: BrandLockupProps): ReactElement {
  return (
    <span data-brand-lockup="" className={["relative block h-12 w-24 md:h-16 md:w-32", className].filter(Boolean).join(" ")}>
      <Image
        src={brandAssets.logoGoldNoLabel.src}
        alt={brandAssets.logoGoldNoLabel.alt}
        fill
        sizes="(min-width: 768px) 128px, 96px"
        className="object-cover object-center"
        preload={preload}
      />
    </span>
  );
}
