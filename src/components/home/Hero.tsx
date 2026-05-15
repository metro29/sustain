"use client";

import { motion } from "framer-motion";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { HUDText } from "@/components/ui/HUDText";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { SectionRule } from "@/components/layout/SectionRule";
import { hudEase, staggerContainer } from "@/lib/motion";

const container = staggerContainer(0.11, 0.06);

const item = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: hudEase },
  },
};

export function Hero() {
  return (
    <SectionContainer
      as="div"
      className="relative flex min-h-[calc(100vh-7rem)] flex-col justify-center pb-20 pt-16 sm:min-h-[calc(100vh-8rem)] sm:pb-28 sm:pt-20"
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-0 top-24 h-px w-24 origin-left bg-gradient-to-r from-mint/60 to-transparent sm:top-32"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 0.85, ease: hudEase, delay: 0.35 }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute right-0 top-40 h-px w-16 origin-right bg-gradient-to-l from-mint/40 to-transparent"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 0.75, ease: hudEase, delay: 0.5 }}
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="mx-auto max-w-4xl text-center"
      >
        <motion.div variants={item}>
          <HUDText as="p" variant="mono" className="mb-6 text-mint/75">
            Sustainable Utility System · Tracking Apparel Impact Network
          </HUDText>
        </motion.div>

        <motion.div variants={item}>
          <HUDText as="h1" variant="display" className="text-glow-mint">
            EVERY THREAD HAS A STORY.
          </HUDText>
        </motion.div>

        <motion.div variants={item}>
          <HUDText
            as="p"
            variant="body"
            className="mx-auto mt-6 max-w-2xl text-balance text-muted"
          >
            AI-powered sustainability intelligence for the modern wardrobe.
          </HUDText>
        </motion.div>

        <motion.div
          variants={item}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:mt-12 sm:flex-row sm:gap-5"
        >
          <PrimaryButton href="/scan">Begin scan</PrimaryButton>
          <PrimaryButton href="/dashboard" className="border-white/[0.14] bg-white/[0.04] hover:border-mint/40">
            View dashboard
          </PrimaryButton>
        </motion.div>
      </motion.div>

      <SectionRule className="mt-16 sm:mt-20" />
    </SectionContainer>
  );
}
