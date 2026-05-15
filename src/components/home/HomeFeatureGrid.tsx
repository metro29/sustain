"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { SectionRule } from "@/components/layout/SectionRule";
import { HUDText } from "@/components/ui/HUDText";
import { hudEase, viewportOnce } from "@/lib/motion";

const tiles = [
  {
    eyebrow: "Acquisition",
    title: "Scanner",
    description: "Optical lane with tactical framing, demo fallback, and manual capture.",
    href: "/scan",
  },
  {
    eyebrow: "Inference",
    title: "AI analysis",
    description: "Structured impact JSON with water, carbon, labor, durability, recyclability.",
    href: "/scan",
  },
  {
    eyebrow: "Command",
    title: "Dashboard",
    description: "Operator-grade analytics, counters, and wardrobe-derived intelligence.",
    href: "/dashboard",
  },
  {
    eyebrow: "Community",
    title: "Leaderboard",
    description: "City-ranked eco scores with cinematic row treatments.",
    href: "/leaderboard",
  },
  {
    eyebrow: "Archive",
    title: "Wardrobe system",
    description: "Premium cards, filters, favorites, archives, and outfit loadouts.",
    href: "/wardrobe",
  },
  {
    eyebrow: "Telemetry",
    title: "Impact charts",
    description: "Recharts visualizations for materials, distributions, and trends.",
    href: "/impact",
  },
] as const;

export function HomeFeatureGrid() {
  return (
    <SectionContainer id="showcase" className="scroll-mt-24 pb-24 sm:pb-32">
      <SectionRule dense className="mb-10 sm:mb-12" />
      <motion.div
        className="mb-12 max-w-2xl space-y-3 sm:mb-16"
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportOnce}
        transition={{ duration: 0.42, ease: hudEase }}
      >
        <HUDText as="p" variant="eyebrow" className="text-mint/80">
          Feature showcase
        </HUDText>
        <HUDText as="h2" variant="title">
          Full-stack sustainability intelligence
        </HUDText>
        <HUDText as="p" variant="body">
          Scanner, wardrobe, analytics, and presentation mode — each module tuned
          for obsidian HUD clarity.
        </HUDText>
      </motion.div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((tile, index) => (
          <motion.div
            key={tile.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.4, ease: hudEase, delay: index * 0.03 }}
          >
            <Link href={tile.href} className="group block h-full">
              <GlassCard
                eyebrow={tile.eyebrow}
                title={tile.title}
                description={tile.description}
                footer={
                  <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-mint/70 transition-colors group-hover:text-mint">
                    Open module →
                  </p>
                }
              />
            </Link>
          </motion.div>
        ))}
      </div>
    </SectionContainer>
  );
}
