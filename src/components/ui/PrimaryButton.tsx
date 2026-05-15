"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { hudEase } from "@/lib/motion";

type Common = {
  children: ReactNode;
  className?: string;
};

type ButtonAsButton = Common &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = Common &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
    href: string;
  };

export type PrimaryButtonProps = ButtonAsButton | ButtonAsLink;

const baseClass =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-accent/25 bg-accent/[0.08] px-7 py-3 text-sm font-medium tracking-wide text-foreground transition-[background-color,border-color,transform] duration-200 ease-out hover:border-accent/40 hover:bg-accent/[0.12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent/50";

const tapHover = {
  whileHover: { y: -2 },
  whileTap: { scale: 0.985 },
  transition: { duration: 0.2, ease: hudEase },
};

export function PrimaryButton(props: PrimaryButtonProps) {
  const { children, className = "", ...rest } = props;

  if ("href" in props && props.href) {
    const { href, ...linkRest } = rest as ButtonAsLink;
    return (
      <motion.span className="inline-flex" {...tapHover}>
        <Link
          href={href}
          className={`${baseClass} ${className}`}
          {...linkRest}
        >
          {children}
        </Link>
      </motion.span>
    );
  }

  const buttonRest = rest as ButtonAsButton;
  const { type: buttonType, disabled, ...buttonProps } = buttonRest;
  const tap = disabled ? {} : tapHover;
  return (
    <motion.span
      className={`inline-flex${disabled ? " pointer-events-none" : ""}`}
      {...tap}
    >
      <button
        type={buttonType ?? "button"}
        disabled={disabled}
        className={`${baseClass} ${className}`}
        {...buttonProps}
      >
        {children}
      </button>
    </motion.span>
  );
}
