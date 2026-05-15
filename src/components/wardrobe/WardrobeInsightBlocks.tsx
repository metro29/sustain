"use client";

import { motion } from "framer-motion";
import type { WardrobeItemRow } from "@/lib/wardrobe-types";
import { getWardrobeInsights } from "@/lib/wardrobe-insights";
import { hudEase } from "@/lib/motion";

export function WardrobeInsightsStrip({
  row,
  onSuggest,
}: {
  row: WardrobeItemRow;
  onSuggest: () => void;
}) {
  const ins = getWardrobeInsights(row);
  return (
    <div className="mt-4 rounded-xl border border-white/[0.06] bg-surface-muted/50 p-4">
      <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-accent/90">
        Smart insights
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        <span className="font-medium text-foreground/95">Why this reads as higher impact: </span>
        {ins.whyImpact}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        <span className="font-medium text-foreground/95">What would make it better: </span>
        {ins.whatBetter}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        <span className="font-medium text-foreground/95">Eco alternative angle: </span>
        {ins.ecoAlternative}
      </p>
      <motion.button
        type="button"
        onClick={onSuggest}
        className="mt-3 w-full rounded-lg border border-accent/25 bg-accent/[0.06] py-2.5 text-center font-mono text-[0.6rem] uppercase tracking-[0.18em] text-foreground transition-colors hover:border-accent/40"
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.99 }}
        transition={{ duration: 0.2, ease: hudEase }}
      >
        Find better alternative
      </motion.button>
    </div>
  );
}

export function WardrobeAlternativesModal({
  row,
  onClose,
}: {
  row: WardrobeItemRow | null;
  onClose: () => void;
}) {
  if (!row) return null;
  const ins = getWardrobeInsights(row);
  return (
    <motion.div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl border border-white/[0.1] bg-background/95 p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.24em] text-accent/90">
              Upgrade paths
            </p>
            <p className="mt-1 text-lg font-medium text-foreground">
              {row.brand} · {row.product_type}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-muted hover:text-foreground"
          >
            Close
          </button>
        </div>
        <ul className="mt-5 space-y-3">
          {ins.alternatives.map((alt) => (
            <li
              key={alt.title}
              className="rounded-lg border border-white/[0.08] bg-surface-muted/60 p-4 text-sm text-muted"
            >
              <p className="font-medium text-foreground">{alt.title}</p>
              <p className="mt-1 text-xs">
                <span className="text-accent/90">{alt.materialFocus}</span> — {alt.whyBetter}
              </p>
              <p className="mt-2 font-mono text-[0.55rem] text-muted">
                Est. +{alt.scoreDelta} pts · water ~{alt.waterDeltaPct}% · carbon ~{alt.carbonDeltaPct}%
              </p>
            </li>
          ))}
        </ul>
      </motion.div>
    </motion.div>
  );
}
