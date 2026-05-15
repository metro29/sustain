import type { Transition, Variants } from "framer-motion";

export const hudEase = [0.22, 1, 0.36, 1] as const;

export const hudTransition: Transition = {
  duration: 0.5,
  ease: hudEase,
};

export const hudTransitionSlow: Transition = {
  duration: 0.65,
  ease: hudEase,
};

export function staggerContainer(
  stagger = 0.09,
  delayChildren = 0.04,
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
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: hudTransitionSlow,
  },
};

export const fadeSlideUpShort: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: hudTransition,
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
    transition: { staggerChildren: 0.055, delayChildren: 0.12 },
  },
};

export const viewportOnce = { once: true, margin: "-60px" as const };
