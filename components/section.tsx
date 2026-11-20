import type { ComponentPropsWithoutRef, ReactElement } from "react";

import { Container } from "@/components/container";

type SectionProps = ComponentPropsWithoutRef<"section">;

export function Section({ className, children, ...rest }: SectionProps): ReactElement {
  return (
    <section className={["py-12 sm:py-16", className].filter(Boolean).join(" ")} {...rest}>
      <Container>{children}</Container>
    </section>
  );
}
