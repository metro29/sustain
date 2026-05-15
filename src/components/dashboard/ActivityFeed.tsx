"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import type { WardrobeItemRow } from "@/lib/wardrobe-types";
import { hudEase } from "@/lib/motion";

export type FeedEvent = {
  id: string;
  label: string;
  time: string;
};

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}

export function ActivityFeed({ items }: { items: WardrobeItemRow[] }) {
  const events = useMemo<FeedEvent[]>(() => {
    const fromItems = items.slice(0, 12).map((row) => {
      const mat = (row.material ?? "").toLowerCase();
      let label = `${row.brand} garment analyzed`;
      if (mat.includes("poly")) {
        label = `Polyester signal · ${row.brand}`;
      } else if (row.sustainability_score >= 75) {
        label = `Eco-forward item logged · ${row.product_type}`;
      } else if (row.water_usage > 2000) {
        label = `High water usage detected · ${row.brand}`;
      }
      return {
        id: `w-${row.id}`,
        label,
        time: formatTime(row.created_at),
      };
    });

    const synthetic: FeedEvent[] = [
      {
        id: "s1",
        label: "Wardrobe telemetry synchronized",
        time: "Live",
      },
      {
        id: "s2",
        label: "Carbon trend channel armed",
        time: "Live",
      },
      {
        id: "s3",
        label: "Community leaderboard refreshed",
        time: "Live",
      },
    ];

    return [...fromItems, ...synthetic];
  }, [items]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/[0.09] bg-white/[0.03] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl md:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.26em] text-muted">
            Activity uplink
          </p>
          <p className="mt-1 text-sm text-foreground">Live garment intelligence feed</p>
        </div>
        <span className="h-2 w-2 animate-pulse rounded-full bg-mint shadow-[0_0_16px_rgba(60,240,197,0.9)]" />
      </div>
      <div className="max-h-[320px] space-y-3 overflow-y-auto pr-1">
        {events.map((ev, i) => (
          <motion.div
            key={ev.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: hudEase, delay: i * 0.03 }}
            className="flex items-start justify-between gap-3 rounded-lg border border-white/[0.06] bg-black/35 px-3 py-2.5"
          >
            <p className="text-sm text-foreground">{ev.label}</p>
            <p className="shrink-0 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-mint/80">
              {ev.time}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
