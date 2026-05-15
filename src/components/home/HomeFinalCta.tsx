"use client";

import { motion } from "framer-motion";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { HUDText } from "@/components/ui/HUDText";
import { hudEase, viewportOnce } from "@/lib/motion";

export function HomeFinalCta() {
  return (
    <SectionContainer className="pb-28 sm:pb-36">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportOnce}
        transition={{ duration: 0.55, ease: hudEase }}
        className="mx-auto max-w-3xl text-center"
      >
        <HUDText as="p" variant="eyebrow" className="text-mint/80">
          Final uplink
        </HUDText>
        <HUDText as="h2" variant="title" className="mt-4 text-glow-mint">
          Read the story behind what you wear
        </HUDText>
        <HUDText as="p" variant="body" className="mx-auto mt-4 max-w-xl text-muted">
          Enter the scan lane, authenticate your operator profile, and let the
          network translate threads into defensible impact telemetry.
        </HUDText>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <PrimaryButton href="/signup">Initialize account</PrimaryButton>
          <PrimaryButton href="/presentation" className="border-white/[0.14] bg-white/[0.04] hover:border-mint/40">
            Presentation mode
          </PrimaryButton>
        </div>
      </motion.div>
    </SectionContainer>
  );
}
