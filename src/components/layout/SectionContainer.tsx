import type { HTMLAttributes, ReactNode } from "react";

type SectionContainerProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode;
  as?: "section" | "div";
};

export function SectionContainer({
  children,
  as: Tag = "section",
  className = "",
  ...rest
}: SectionContainerProps) {
  return (
    <Tag
      {...rest}
      className={`mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-12 ${className}`}
    >
      {children}
    </Tag>
  );
}
