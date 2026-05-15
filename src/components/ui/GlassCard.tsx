import type { HTMLAttributes, ReactNode } from "react";

type GlassCardProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode;
  eyebrow?: string;
  title: string;
  description: string;
  footer?: ReactNode;
};

export function GlassCard({
  children,
  className = "",
  eyebrow,
  title,
  description,
  footer,
  ...rest
}: GlassCardProps) {
  return (
    <div
      {...rest}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-surface-elevated/90 p-6 shadow-sm backdrop-blur-xl transition-[transform,box-shadow,border-color] duration-200 ease-out will-change-transform hover:-translate-y-1 hover:border-accent/25 hover:shadow-[0_14px_44px_rgba(0,0,0,0.38),0_0_22px_var(--accent-glow)] md:p-7 [html.light_&]:border-slate-300/60 [html.light_&]:shadow-[0_8px_28px_rgba(6,80,100,0.08)] [html.light_&]:hover:border-cyan-600/35 [html.light_&]:hover:shadow-[0_16px_40px_rgba(6,80,100,0.12)] ${className}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(520px circle at 50% 0%, rgba(60,240,197,0.12), transparent 55%)",
        }}
      />
      <div className="relative z-10 flex flex-1 flex-col gap-4">
        {eyebrow ? (
          <p className="text-[0.65rem] font-medium uppercase tracking-[0.35em] text-mint/80">
            {eyebrow}
          </p>
        ) : null}
        <div className="space-y-2">
          <h3 className="text-lg font-medium tracking-tight text-foreground md:text-xl">
            {title}
          </h3>
          <p className="text-sm leading-relaxed text-muted md:text-[0.9375rem]">
            {description}
          </p>
        </div>
        {children ? <div className="mt-1 flex-1">{children}</div> : null}
        {footer ? <div className="mt-4 border-t border-white/[0.06] pt-4">{footer}</div> : null}
      </div>
    </div>
  );
}
