"use client";

import { motion } from "framer-motion";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { HUDText } from "@/components/ui/HUDText";
import {
  fadeSlideUp,
  fadeSlideUpShort,
  hudEase,
  staggerContainer,
  viewportOnce,
} from "@/lib/motion";

const copyVariants = staggerContainer(0.07, 0.02);
const statGridVariants = staggerContainer(0.06, 0.05);

const statItem = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: hudEase },
  },
};

const stats = [
  { label: "Latency target", value: "< 120ms UI" },
  { label: "Contrast", value: "AAA-first" },
  { label: "Motion", value: "Reduced OK" },
  { label: "Density", value: "Ops mode" },
] as const;

export function SignalStrip() {
  return (
    <SectionContainer
      id="signal"
      className="scroll-mt-24 border-y border-white/[0.06] bg-white/[0.02] py-12 backdrop-blur-sm sm:py-14 [html.light_&]:border-cyan-900/10 [html.light_&]:bg-cyan-50/30"
    >
      <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <motion.div
          className="max-w-2xl space-y-3"
          variants={copyVariants}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          <motion.div variants={fadeSlideUpShort}>
            <HUDText as="p" variant="eyebrow" className="text-mint/80">
              Signal
            </HUDText>
          </motion.div>
          <motion.h2
            variants={fadeSlideUp}
            className="text-xl font-medium tracking-tight text-foreground sm:text-2xl"
          >
            One surface. Zero noise.
          </motion.h2>
          <motion.div variants={fadeSlideUp}>
            <HUDText as="p" variant="body">
              The interface is tuned for board-ready clarity: high-contrast
              typography, restrained motion, and glass panels that stay readable
              under studio lights or factory floor glare.
            </HUDText>
          </motion.div>
        </motion.div>

        <motion.div
          className="grid w-full max-w-md grid-cols-2 gap-4 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted sm:gap-6"
          variants={statGridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          role="list"
        >
          {stats.map((stat) => (
            <motion.article
              key={stat.label}
              variants={statItem}
              className="rounded-sm border border-white/[0.08] bg-black/30 px-4 py-3"
              whileHover={{
                borderColor: "rgba(60, 240, 197, 0.22)",
                transition: { duration: 0.2 },
              }}
              role="listitem"
            >
              <p className="text-[0.55rem] text-mint/80">{stat.label}</p>
              <p className="mt-2 text-foreground">{stat.value}</p>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </SectionContainer>
  );
}
