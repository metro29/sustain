"use client";

import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { SectionRule } from "@/components/layout/SectionRule";
import { HUDText } from "@/components/ui/HUDText";
import {
  fadeSlideUp,
  fadeSlideUpShort,
  hudEase,
  staggerContainer,
  viewportOnce,
} from "@/lib/motion";

const headerVariants = staggerContainer(0.08, 0.02);

const features = [
  {
    eyebrow: "Module 01",
    title: "Scan Clothing",
    description:
      "Capture labels, trims, and care codes in seconds. Structured capture keeps evidence with the garment—ready for audit trails and supplier follow-up.",
    meta: "Capture · QC · Chain of custody",
  },
  {
    eyebrow: "Module 02",
    title: "AI Sustainability Analysis",
    description:
      "Impact readouts across materials, chemistry, logistics, and end-of-life pathways—ranked so your team can act, not argue with spreadsheets.",
    meta: "Scoring · Benchmarks · What-if",
  },
  {
    eyebrow: "Module 03",
    title: "Digital Wardrobe",
    description:
      "A living catalog with lineage, wear cycles, and replacement triggers. Built for operators who need clarity at showroom speed.",
    meta: "Catalog · Lineage · Operations",
  },
] as const;

export function FeaturePreviews() {
  return (
    <SectionContainer id="capabilities" className="scroll-mt-24 pb-24 sm:pb-32">
      <SectionRule dense className="mb-10 sm:mb-12" />
      <div className="mb-12 flex flex-col gap-4 sm:mb-16 sm:flex-row sm:items-end sm:justify-between">
        <motion.div
          className="max-w-xl space-y-3"
          variants={headerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          <motion.div variants={fadeSlideUpShort}>
            <HUDText as="p" variant="eyebrow" className="text-mint/80">
              Capabilities
            </HUDText>
          </motion.div>
          <motion.div variants={fadeSlideUp}>
            <HUDText as="h2" variant="title">
              Precision layers for apparel impact
            </HUDText>
          </motion.div>
          <motion.div variants={fadeSlideUp}>
            <HUDText as="p" variant="body">
              Three entry points. One operating picture—designed for teams that
              ship collections under scrutiny.
            </HUDText>
          </motion.div>
        </motion.div>
        <motion.p
          className="font-mono text-[0.65rem] uppercase tracking-[0.24em] text-muted"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.4, ease: hudEase, delay: 0.06 }}
        >
          Build: Obsidian HUD · mint chrome
        </motion.p>
      </div>

      <div className="grid gap-5 md:grid-cols-3 md:gap-6">
        {features.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.42, ease: hudEase, delay: index * 0.04 }}
          >
            <GlassCard
              eyebrow={feature.eyebrow}
              title={feature.title}
              description={feature.description}
              footer={
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-mint/70">
                  {feature.meta}
                </p>
              }
            />
          </motion.div>
        ))}
      </div>
    </SectionContainer>
  );
}
