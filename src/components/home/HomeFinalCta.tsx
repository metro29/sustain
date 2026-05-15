"use client";

import { motion } from "framer-motion";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { HUDText } from "@/components/ui/HUDText";
import { hudEase, viewportOnce } from "@/lib/motion";

export function HomeFinalCta() {
  return (
    <SectionContainer className="pt-6 pb-16 sm:pt-8 sm:pb-24">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportOnce}
        transition={{ duration: 0.4, ease: hudEase }}
        className="mx-auto max-w-3xl text-center"
      >
        <HUDText as="p" variant="eyebrow" className="text-mint/80">
          Final uplink
        </HUDText>
        <HUDText as="h2" variant="title" className="mt-3 text-glow-mint sm:mt-4">
          Read the story behind what you wear
        </HUDText>
        <HUDText as="p" variant="body" className="mx-auto mt-3 max-w-xl text-muted sm:mt-4">
          Enter the scan lane, authenticate your operator profile, and let the
          network translate threads into defensible impact telemetry.
        </HUDText>

        <div
          className="mx-auto mt-8 flex max-w-lg flex-col items-stretch gap-0 sm:mt-9 sm:flex-row sm:items-stretch sm:justify-center sm:gap-0"
          role="group"
          aria-label="Account actions"
        >
          <PrimaryButton href="/signup" className="w-full sm:w-auto sm:min-w-[11rem]">
            Initialize account
          </PrimaryButton>

          <div
            className="my-4 h-px w-full shrink-0 bg-gradient-to-r from-transparent via-accent/35 to-transparent sm:my-0 sm:mx-3 sm:h-auto sm:w-px sm:bg-gradient-to-b sm:from-transparent sm:via-accent/40 sm:to-transparent"
            role="separator"
            aria-orientation="horizontal"
          />

          <PrimaryButton
            href="/presentation"
            className="w-full border-white/[0.14] bg-white/[0.04] hover:border-mint/40 sm:w-auto sm:min-w-[11rem]"
          >
            Presentation mode
          </PrimaryButton>
        </div>
      </motion.div>
    </SectionContainer>
  );
}
