import type { Metadata } from "next";
import type { ReactElement } from "react";

import { CartPanel } from "@/components/cart-panel";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Carrito",
};

export default function CartPage(): ReactElement {
  return (
    <Section>
      <CartPanel />
    </Section>
  );
}
