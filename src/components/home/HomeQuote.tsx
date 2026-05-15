"use client";

import { motion } from "framer-motion";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { SectionRule } from "@/components/layout/SectionRule";
import { HUDText } from "@/components/ui/HUDText";
import { hudEase, viewportOnce } from "@/lib/motion";

export function HomeQuote() {
  return (
    <SectionContainer className="pb-20 sm:pb-28">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportOnce}
        transition={{ duration: 0.45, ease: hudEase }}
        whileHover={{ scale: 1.005 }}
        className="relative overflow-hidden rounded-2xl border border-mint/20 bg-gradient-to-br from-white/[0.05] via-black/40 to-black/70 p-10 text-center shadow-[0_0_80px_rgba(60,240,197,0.12)] backdrop-blur-2xl transition-[box-shadow] duration-300 hover:shadow-[0_0_96px_rgba(60,240,197,0.16)] sm:p-14 [html.light_&]:border-cyan-600/25 [html.light_&]:from-white [html.light_&]:via-cyan-50/40 [html.light_&]:to-slate-100/90"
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

      <SectionRule dense className="mt-10 sm:mt-12" />
    </SectionContainer>
  );
}
