"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { WardrobeItemRow } from "@/lib/wardrobe-types";
import { hudEase } from "@/lib/motion";

function aggregate(selected: WardrobeItemRow[]) {
  if (!selected.length) {
    return {
      score: 0,
      water: 0,
      carbon: 0,
      rating: "—",
    };
  }
  const score =
    Math.round(
      selected.reduce((a, i) => a + i.sustainability_score, 0) /
        selected.length,
    );
  const water = selected.reduce((a, i) => a + i.water_usage, 0);
  const carbon = selected.reduce((a, i) => a + i.carbon_emission, 0);
  let rating = "Constrained";
  if (score >= 72) rating = "Regenerative lean";
  else if (score >= 52) rating = "Balanced loadout";
  else if (score >= 36) rating = "High impact mix";
  return { score, water, carbon, rating };
}

export function OutfitLoadout({ items }: { items: WardrobeItemRow[] }) {
  const active = useMemo(
    () => items.filter((i) => !i.archived_at),
    [items],
  );
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  const selectedRows = active.filter((i) => selected[i.id]);
  const stats = aggregate(selectedRows);

  function toggle(id: string) {
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-mint/20 bg-gradient-to-br from-white/[0.04] via-black/45 to-black/70 p-6 shadow-[0_0_60px_rgba(60,240,197,0.12)] backdrop-blur-2xl md:p-7">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.28em] text-mint/80">
            Outfit composer
          </p>
          <h3 className="mt-1 text-lg font-medium text-foreground sm:text-xl">
            Today&apos;s environmental loadout
          </h3>
          <p className="mt-1 text-sm text-muted">
            Select garments to model combined sustainability, water, and carbon.
          </p>
        </div>
        <motion.button
          type="button"
          className="self-start rounded-sm border border-white/[0.14] bg-white/[0.04] px-3 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted hover:border-mint/35 hover:text-foreground"
          onClick={() => setSelected({})}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
        >
          Clear selection
        </motion.button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="max-h-[280px] space-y-2 overflow-y-auto pr-1">
          {active.length ? (
            active.map((row) => {
              const on = Boolean(selected[row.id]);
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => toggle(row.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    on
                      ? "border-mint/45 bg-mint/[0.08] text-foreground"
                      : "border-white/[0.08] bg-black/35 text-muted hover:border-mint/25"
                  }`}
                >
                  <div>
                    <p className="text-sm text-foreground">{row.brand}</p>
                    <p className="text-xs text-muted">{row.product_type}</p>
                  </div>
                  <span className="font-mono text-[0.6rem] text-mint/90">
                    {row.sustainability_score}
                  </span>
                </button>
              );
            })
          ) : (
            <p className="text-sm text-muted">No active garments for outfit modeling.</p>
          )}
        </div>

        <div className="relative overflow-hidden rounded-xl border border-white/[0.1] bg-black/45 p-5">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(60,240,197,0.12),transparent_55%)]"
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={`${stats.score}-${stats.water}-${stats.carbon}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.4, ease: hudEase }}
              className="relative z-10 space-y-4"
            >
              <div>
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.24em] text-muted">
                  Combined sustainability
                </p>
                <p className="mt-2 text-4xl font-light tabular-nums text-glow-mint">
                  {selectedRows.length ? stats.score : "—"}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-3">
                  <p className="font-mono text-[0.55rem] uppercase tracking-[0.18em] text-muted">
                    Water
                  </p>
                  <p className="mt-1 text-lg text-foreground">
                    {selectedRows.length ? `${Math.round(stats.water).toLocaleString()} L` : "—"}
                  </p>
                </div>
                <div className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-3">
                  <p className="font-mono text-[0.55rem] uppercase tracking-[0.18em] text-muted">
                    Carbon
                  </p>
                  <p className="mt-1 text-lg text-foreground">
                    {selectedRows.length ? `${stats.carbon.toFixed(1)} kg` : "—"}
                  </p>
                </div>
              </div>
              <div className="rounded-lg border border-mint/25 bg-mint/[0.06] px-3 py-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-mint/95">
                Eco rating · {stats.rating}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
