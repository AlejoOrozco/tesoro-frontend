import type { ComponentPropsWithoutRef, ReactElement } from "react";

type HeadingLevel = 1 | 2;

const HEADING_CLASSES: Record<HeadingLevel, string> = {
  1: "text-[clamp(1.75rem,1.15rem+2.4vw,3rem)] font-bold tracking-tight text-balance",
  2: "text-[clamp(1.35rem,1.1rem+1.2vw,1.875rem)] font-bold tracking-tight",
};

type HeadingProps = { readonly level: HeadingLevel } & ComponentPropsWithoutRef<"h1">;

export function Heading({ level, className, ...rest }: HeadingProps): ReactElement {
  const classes = [HEADING_CLASSES[level], className].filter(Boolean).join(" ");
  if (level === 1) return <h1 className={classes} {...rest} />;
  return <h2 className={classes} {...rest} />;
}

type TextProps = ComponentPropsWithoutRef<"p">;

export function Text({ className, ...rest }: TextProps): ReactElement {
  return <p className={["text-base leading-relaxed text-muted", className].filter(Boolean).join(" ")} {...rest} />;
}
