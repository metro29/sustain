"use client";

import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { HUDText } from "@/components/ui/HUDText";
import {
  fadeSlideUp,
  fadeSlideUpShort,
  hudEase,
  staggerContainer,
  viewportOnce,
} from "@/lib/motion";

const headerVariants = staggerContainer(0.08, 0.02);

const steps = [
  {
    eyebrow: "Phase 01",
    title: "Scan garment",
    description:
      "Optical lane reads barcodes; manual entry captures label truth when tags fade.",
  },
  {
    eyebrow: "Phase 02",
    title: "Analyze impact",
    description:
      "Gemini-class models return water, carbon, labor, durability, and recyclability readings.",
  },
  {
    eyebrow: "Phase 03",
    title: "Build sustainable wardrobe",
    description:
      "Archive verified garments, compare materials, and model outfit-level environmental loadouts.",
  },
] as const;

export function HomeHowItWorks() {
  return (
    <SectionContainer id="how" className="scroll-mt-24 pb-24 sm:pb-32">
      <motion.div
        className="mb-12 max-w-2xl space-y-3 sm:mb-16"
        variants={headerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
      >
        <motion.div variants={fadeSlideUpShort}>
          <HUDText as="p" variant="eyebrow" className="text-mint/80">
            How it works
          </HUDText>
        </motion.div>
        <motion.div variants={fadeSlideUp}>
          <HUDText as="h2" variant="title">
            From barcode to boardroom in three beats
          </HUDText>
        </motion.div>
        <motion.div variants={fadeSlideUp}>
          <HUDText as="p" variant="body">
            Scan garment · Analyze impact · Build sustainable wardrobe — a guided
            pipeline with cinematic telemetry at every step.
          </HUDText>
        </motion.div>
      </motion.div>

      <div className="grid gap-5 md:grid-cols-3 md:gap-6">
        {steps.map((step, index) => (
          <motion.div
            key={step.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.42, ease: hudEase, delay: index * 0.04 }}
          >
            <GlassCard
              eyebrow={step.eyebrow}
              title={step.title}
              description={step.description}
            />
          </motion.div>
        ))}
      </div>
    </SectionContainer>
  );
}
