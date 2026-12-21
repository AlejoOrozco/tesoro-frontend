import Link from "next/link";
import type { ReactElement } from "react";

import { BrandLockup } from "@/components/brand-lockup";
import { Container } from "@/components/container";
import { HeaderAccountIcons } from "@/components/header-account";
import { HeaderDepartments } from "@/components/header-departments";
import { HeaderLocation } from "@/components/header-location";
import { HeaderMenu } from "@/components/header-menu";
import { SiteSearch } from "@/components/site-search";
import type { CatalogCategory } from "@/lib/catalog-types";
import type { SiteOrigins } from "@/lib/origins";

export function HeaderChrome({
  isHidden,
  origins,
  categories,
}: {
  readonly isHidden: boolean;
  readonly origins: SiteOrigins;
  readonly categories: readonly CatalogCategory[];
}): ReactElement {
  return (
    <Container className="relative pt-2 pb-2 md:pb-0">
      <div className="mx-auto flex w-full max-w-[74rem] flex-col gap-2 md:grid md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:gap-x-4 md:gap-y-0 lg:gap-x-8">
        <div className="flex items-center justify-between gap-3 md:contents">
          <Link
            href="/"
            className="inline-flex justify-self-start rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <BrandLockup preload />
          </Link>

          {/* Span both rows on tablet/desktop so the actions sit on the bar’s vertical midpoint. */}
          <div className="flex items-center md:col-start-3 md:row-span-2 md:row-start-1 md:-mt-2 md:h-[calc(100%+0.5rem)] md:justify-self-end">
            <HeaderAccountIcons origins={origins} />
            <HeaderMenu isHidden={isHidden} categories={categories} />
          </div>
        </div>

        <div className="w-full min-w-0 md:col-start-2 md:row-start-1 md:mx-auto md:max-w-2xl">
          <SiteSearch />
        </div>

        <div className="hidden md:contents">
          <HeaderLocation />
          <HeaderDepartments isHidden={isHidden} categories={categories} />
        </div>
      </div>
    </Container>
  );
}
