import type { HTMLAttributes } from "react";

type Props = HTMLAttributes<HTMLDivElement> & {
  /** Tighter vertical rhythm */
  dense?: boolean;
};

/** Single-line cyber separator — use between major home sections. */
export function SectionRule({ className = "", dense, ...rest }: Props) {
  return (
    <div
      role="separator"
      {...rest}
      className={`relative mx-auto w-full max-w-5xl px-4 sm:px-8 lg:px-10 ${dense ? "py-2" : "py-4"} ${className}`}
    >
      <div className="relative h-px w-full overflow-visible">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-accent/50 to-transparent [html.light_&]:via-cyan-600/45" />
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-accent/50 bg-background shadow-[0_0_14px_var(--accent-glow)] [html.light_&]:border-cyan-600/50"
        />
      </div>
    </div>
  );
}
