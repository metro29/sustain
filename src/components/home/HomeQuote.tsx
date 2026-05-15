"use client";

import { motion } from "framer-motion";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { HUDText } from "@/components/ui/HUDText";
import { hudEase, viewportOnce } from "@/lib/motion";

export function HomeQuote() {
  return (
    <SectionContainer className="pb-24 sm:pb-32">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportOnce}
        transition={{ duration: 0.65, ease: hudEase }}
        className="relative overflow-hidden rounded-2xl border border-mint/20 bg-gradient-to-br from-white/[0.05] via-black/40 to-black/70 p-10 text-center shadow-[0_0_80px_rgba(60,240,197,0.12)] backdrop-blur-2xl sm:p-14"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(60,240,197,0.15),transparent_55%)]"
        />
        <HUDText
          as="p"
          variant="title"
          className="relative text-balance text-2xl text-foreground sm:text-3xl lg:text-4xl"
        >
          “Fashion leaves footprints long before it reaches your closet.”
        </HUDText>
        <p className="relative mt-6 font-mono text-[0.65rem] uppercase tracking-[0.28em] text-mint/75">
          Field note · S.U.S.T.A.I.N.
        </p>
      </motion.div>
    </SectionContainer>
  );
}
