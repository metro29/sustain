import type { Transition, Variants } from "framer-motion";

export const hudEase = [0.22, 1, 0.36, 1] as const;

export const hudTransition: Transition = {
  duration: 0.5,
  ease: hudEase,
};

export const hudTransitionSlow: Transition = {
  duration: 0.52,
  ease: hudEase,
};

export function staggerContainer(
  stagger = 0.06,
  delayChildren = 0.02,
): Variants {
  return {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: stagger, delayChildren },
    },
  };
}

export const fadeSlideUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: hudEase },
  },
};

export const fadeSlideUpShort: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.36, ease: hudEase },
  },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: hudTransition,
  },
};

export const navItem: Variants = {
  hidden: { opacity: 0, y: -10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: hudEase },
  },
};

export const navContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.04, delayChildren: 0.06 },
  },
};

/** Triggers earlier while fast-scrolling (expanded root + low visible threshold). */
export const viewportOnce = {
  once: true,
  amount: 0.08 as const,
  margin: "100px 0px 100px 0px" as const,
};
