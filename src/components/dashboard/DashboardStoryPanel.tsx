"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { WardrobeAnalytics } from "@/lib/wardrobe-analytics";
import { hudEase } from "@/lib/motion";

type Props = {
  analytics: WardrobeAnalytics;
  hasItems: boolean;
};

export function DashboardStoryPanel({ analytics, hasItems }: Props) {
  const [mode, setMode] = useState<"wardrobe" | "fast">("wardrobe");

  const story = useMemo(() => {
    if (!hasItems) {
      return {
        lead: "Your impact story starts with the first scan.",
        sub: "Once garments land in your archive, we translate liters and CO₂e into plain-language wins.",
        tubs: 0,
        rank: "—",
      };
    }
    const tubs = Math.max(1, Math.round(analytics.totalWater / 150));
    const betterThanAvg = analytics.avgSustainability >= 58;
    const rank = betterThanAvg ? "Top 25% of modeled operators" : "Building toward the top quartile";
    return {
      lead: `You’ve tracked enough water to fill about ${tubs} bathtubs (${Math.round(analytics.totalWater).toLocaleString()} L in modeled signals).`,
      sub: `Your wardrobe averages ${analytics.avgSustainability.toFixed(1)} on the sustainability index — ${betterThanAvg ? "ahead of" : "near"} the global casual-wear benchmark in this demo dataset.`,
      tubs,
      rank,
    };
  }, [analytics, hasItems]);

  const global = useMemo(() => {
    const globalAvg = 52;
    const sustainUser = 74;
    return {
      you: analytics.avgSustainability,
      globalAvg,
      sustainUser,
      deltaGlobal: analytics.avgSustainability - globalAvg,
      deltaSustain: sustainUser - analytics.avgSustainability,
    };
  }, [analytics.avgSustainability]);

  const sim = useMemo(() => {
    const multW = mode === "fast" ? 1.38 : 1;
    const multC = mode === "fast" ? 1.42 : 1;
    return {
      water: Math.round(analytics.totalWater * multW),
      carbon: Math.round(analytics.totalCarbon * multC * 10) / 10,
    };
  }, [analytics.totalCarbon, analytics.totalWater, mode]);

  return (
    <div className="mb-10 grid gap-5 lg:grid-cols-3">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: hudEase }}
        className="surface-card p-6 lg:col-span-2"
      >
        <p className="font-mono text-[0.6rem] uppercase tracking-[0.24em] text-accent/90">
          Personal impact story
        </p>
        <p className="mt-3 text-lg font-medium leading-snug text-foreground sm:text-xl">
          {story.lead}
        </p>
        <p className="mt-2 text-sm text-muted">{story.sub}</p>
        <p className="mt-4 font-mono text-[0.65rem] text-muted">{story.rank}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: hudEase, delay: 0.05 }}
        className="surface-card flex flex-col justify-between p-6"
      >
        <div>
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.24em] text-accent/90">
            Global context
          </p>
          <p className="mt-3 text-sm text-muted">
            You vs global average ({global.globalAvg}):{" "}
            <span className="font-medium text-foreground">
              {global.deltaGlobal >= 0 ? "+" : ""}
              {global.deltaGlobal.toFixed(1)} pts
            </span>
          </p>
          <p className="mt-2 text-sm text-muted">
            Gap to “sustainable user” band ({global.sustainUser}):{" "}
            <span className="font-medium text-foreground">
              {global.deltaSustain.toFixed(1)} pts to close
            </span>
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: hudEase, delay: 0.08 }}
        className="surface-card p-6 lg:col-span-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.24em] text-accent/90">
              Before / after simulation
            </p>
            <p className="mt-2 text-sm text-muted">
              Toggle a fast-fashion intensity proxy on your modeled totals — illustrative,
              not predictive accounting.
            </p>
          </div>
          <div className="flex rounded-full border border-white/[0.1] p-1">
            <button
              type="button"
              onClick={() => setMode("wardrobe")}
              className={`rounded-full px-4 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] ${
                mode === "wardrobe"
                  ? "bg-accent/15 text-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              My wardrobe
            </button>
            <button
              type="button"
              onClick={() => setMode("fast")}
              className={`rounded-full px-4 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] ${
                mode === "fast"
                  ? "bg-accent/15 text-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              Fast-fashion proxy
            </button>
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.08] bg-surface-muted/60 p-4">
            <p className="text-xs text-muted">Modeled water</p>
            <p className="mt-2 text-2xl font-light tabular-nums text-foreground">
              {hasItems ? sim.water.toLocaleString() : "—"}{" "}
              <span className="text-base text-muted">L</span>
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-surface-muted/60 p-4">
            <p className="text-xs text-muted">Modeled carbon</p>
            <p className="mt-2 text-2xl font-light tabular-nums text-foreground">
              {hasItems ? sim.carbon.toFixed(1) : "—"}{" "}
              <span className="text-base text-muted">kg</span>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
