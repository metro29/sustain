import type { ElementType, HTMLAttributes, ReactNode } from "react";

const variants = {
  eyebrow:
    "text-[0.65rem] font-semibold uppercase tracking-[0.42em] text-mint/90",
  display:
    "text-4xl font-light tracking-[-0.02em] text-foreground sm:text-5xl md:text-6xl lg:text-7xl",
  title: "text-2xl font-medium tracking-tight text-foreground sm:text-3xl",
  body: "text-base leading-relaxed text-muted sm:text-lg",
  mono: "font-mono text-xs uppercase tracking-[0.2em] text-muted",
  caption: "text-xs font-medium uppercase tracking-[0.28em] text-muted",
} as const;

export type HUDTextVariant = keyof typeof variants;

export type HUDTextProps = {
  as?: ElementType;
  variant: HUDTextVariant;
  children: ReactNode;
  className?: string;
} & HTMLAttributes<HTMLElement>;

export function HUDText({
  as: Component = "p",
  variant,
  children,
  className = "",
  ...rest
}: HUDTextProps) {
  return (
    <Component className={`${variants[variant]} ${className}`} {...rest}>
      {children}
    </Component>
  );
}
