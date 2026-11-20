import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactElement } from "react";

export type ButtonVariant = "primary" | "secondary";

/** sm = compact tiles; md = 44px minimum (docs/design/forms.md). */
export type ButtonSize = "sm" | "md";

interface ButtonStyleProps {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
}

const BASE_CLASSES =
  "btn-lit inline-flex items-center justify-center gap-2 rounded-md border border-transparent font-medium " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary " +
  "disabled:pointer-events-none disabled:text-neutral-500";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "btn-lit-primary text-primary-foreground",
  secondary: "btn-lit-secondary text-foreground",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-xs",
  md: "h-11 px-4 text-sm",
};

/** Exported for plain `<a>` CTAs (tel/mailto/WhatsApp) that can't use next/link. */
export function buttonClasses(variant: ButtonVariant, size: ButtonSize, className?: string): string {
  return [BASE_CLASSES, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className].filter(Boolean).join(" ");
}

type ButtonProps = ButtonStyleProps & ComponentPropsWithoutRef<"button">;

export function Button({ variant = "primary", size = "md", className, type = "button", ...rest }: ButtonProps): ReactElement {
  return <button type={type} className={buttonClasses(variant, size, className)} {...rest} />;
}

type ButtonLinkProps = ButtonStyleProps & ComponentPropsWithoutRef<typeof Link>;

export function ButtonLink({ variant = "primary", size = "md", className, ...rest }: ButtonLinkProps): ReactElement {
  return <Link className={buttonClasses(variant, size, className)} {...rest} />;
}
