"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { HUDText } from "@/components/ui/HUDText";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { hudEase, viewportOnce } from "@/lib/motion";

export type LeaderboardRow = {
  rank: number;
  city: string;
  handle: string;
  ecoScore: number;
  carbonSaved: number;
  isYou: boolean;
};

type Props = {
  rows: LeaderboardRow[];
};

export function LeaderboardClient({ rows }: Props) {
  const maxScore = useMemo(
    () => Math.max(1, ...rows.map((r) => r.ecoScore)),
    [rows],
  );

  return (
    <SectionContainer className="py-12 sm:py-16 lg:py-20">
      <div className="mb-10 max-w-3xl space-y-3">
        <HUDText as="p" variant="eyebrow" className="text-mint/85">
          Network · Leaderboard
        </HUDText>
        <HUDText as="h1" variant="title" className="text-glow-mint">
          Global eco operators
        </HUDText>
        <HUDText as="p" variant="body">
          Mixed community telemetry with your authenticated rank highlighted.
          Carbon saved is a stylized score derived from wardrobe carbon totals.
        </HUDText>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/[0.09] bg-white/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl">
        <div className="grid grid-cols-[0.6fr_1.1fr_0.9fr_0.9fr_1fr] gap-3 border-b border-white/[0.08] px-4 py-3 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-muted sm:px-6">
          <span>Rank</span>
          <span>City</span>
          <span>Eco</span>
          <span>Carbon</span>
          <span className="hidden sm:block">Handle</span>
        </div>
        <div className="divide-y divide-white/[0.06]">
          {rows.map((row, idx) => {
            const glow = row.isYou
              ? "bg-mint/[0.07] shadow-[inset_0_0_0_1px_rgba(60,240,197,0.25)]"
              : "hover:bg-white/[0.03]";
            const width = `${Math.min(100, Math.round((row.ecoScore / maxScore) * 100))}%`;
            return (
              <motion.div
                key={`${row.rank}-${row.handle}`}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={viewportOnce}
                transition={{ duration: 0.4, ease: hudEase, delay: idx * 0.03 }}
                className={`relative grid grid-cols-[0.6fr_1.1fr_0.9fr_0.9fr_1fr] items-center gap-3 px-4 py-3 sm:px-6 ${glow}`}
              >
                <span className="font-mono text-sm text-mint/90">{row.rank}</span>
                <span className="text-sm text-foreground">{row.city}</span>
                <div className="space-y-1">
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-mint/20 via-mint to-mint/40"
                      initial={{ width: 0 }}
                      whileInView={{ width }}
                      viewport={viewportOnce}
                      transition={{ duration: 0.9, ease: hudEase, delay: 0.05 * idx }}
                    />
                  </div>
                  <p className="font-mono text-[0.6rem] text-muted">{row.ecoScore}</p>
                </div>
                <span className="font-mono text-[0.65rem] text-foreground">
                  {row.carbonSaved.toLocaleString()} kg*
                </span>
                <span className="hidden truncate text-sm text-muted sm:block">
                  {row.handle}
                  {row.isYou ? (
                    <span className="ml-2 rounded-full border border-mint/35 px-2 py-0.5 text-[0.55rem] uppercase tracking-[0.16em] text-mint">
                      You
                    </span>
                  ) : null}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
      <p className="mt-4 text-xs text-muted">
        *Carbon saved is a presentation metric blending wardrobe carbon totals with
        community uplift — not an audited offset claim.
      </p>
    </SectionContainer>
  );
}
