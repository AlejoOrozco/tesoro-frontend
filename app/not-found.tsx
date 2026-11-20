import type { Metadata } from "next";
import type { ReactElement } from "react";

import { ButtonLink } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { NotFoundMark } from "@/components/not-found-mark";
import { NotFoundRays } from "@/components/not-found-rays";
import { Section } from "@/components/section";
import { MAIN_CONTENT_ID } from "@/lib/landmarks";

export const metadata: Metadata = {
  title: "Página no encontrada",
};

export default function NotFound(): ReactElement {
  return (
    <main id={MAIN_CONTENT_ID} tabIndex={-1} className="relative flex min-h-dvh items-center overflow-hidden">
      <NotFoundRays />
      <Section className="relative z-10 w-full">
        <EmptyState
          icon={<NotFoundMark />}
          title="No encontramos esta página"
          description="Puede que el enlace haya cambiado o que la página ya no exista. Te llevamos de vuelta a un lugar seguro."
          action={<ButtonLink href="/">Volver al inicio</ButtonLink>}
        />
      </Section>
    </main>
  );
}
