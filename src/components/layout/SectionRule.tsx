import type { HTMLAttributes } from "react";

type Props = HTMLAttributes<HTMLDivElement> & {
  /** Tighter vertical rhythm */
  dense?: boolean;
};

/** Single-line separator — no ornaments (avoids overlap with nearby UI). */
export function SectionRule({ className = "", dense, ...rest }: Props) {
  return (
    <div
      role="separator"
      {...rest}
      className={`mx-auto w-full max-w-6xl overflow-hidden px-4 sm:px-6 lg:px-10 ${dense ? "py-2" : "py-3 sm:py-4"} ${className}`}
    >
      <div className="h-px w-full bg-gradient-to-r from-transparent via-accent/45 to-transparent [html.light_&]:via-cyan-600/40" />
    </div>
  );
}
