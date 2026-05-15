"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { WardrobeItemRow } from "@/lib/wardrobe-types";
import { buildDefaultAlternatives } from "@/lib/analysis-types";
import {
  FAST_FASHION_ANTIDOTE,
  LOW_IMPACT_BRANDS,
  TOP_MATERIALS,
} from "@/lib/eco-catalog";
import { HUDText } from "@/components/ui/HUDText";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { hudEase, viewportOnce } from "@/lib/motion";

type Props = {
  wardrobe: WardrobeItemRow[];
};

export function EcoStoreClient({ wardrobe }: Props) {
  const top = wardrobe.filter((w) => !w.archived_at).slice(0, 4);
  return (
    <SectionContainer className="space-y-14 py-12 sm:py-16 lg:py-20">
      <header className="max-w-3xl space-y-3">
        <HUDText as="p" variant="eyebrow" className="text-accent/90">
          Eco store layer
        </HUDText>
        <HUDText as="h1" variant="title" className="text-glow-mint">
          Curated sustainable pathways
        </HUDText>
        <HUDText as="p" variant="body">
          Hybrid intelligence: AI suggestions on scans, plus rule-checked material
          guidance and verified-brand anchors—no checkout, just better decisions.
        </HUDText>
      </header>

      <section className="space-y-5">
        <h2 className="text-lg font-medium text-foreground sm:text-xl">
          Top sustainable materials
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {TOP_MATERIALS.map((m, i) => (
            <motion.article
              key={m.name}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.4, ease: hudEase, delay: i * 0.05 }}
              className="surface-card p-5"
            >
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-accent/90">
                {m.name}
              </p>
              <p className="mt-2 text-sm text-muted">{m.blurb}</p>
              <p className="mt-3 font-mono text-[0.55rem] text-muted">{m.scoreBand}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-lg font-medium text-foreground sm:text-xl">
          Best alternatives to fast fashion
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted">{FAST_FASHION_ANTIDOTE}</p>
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-lg font-medium text-foreground sm:text-xl">
            Recommended for you
          </h2>
          <Link
            href="/scan"
            className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-accent hover:underline"
          >
            Refresh via scan →
          </Link>
        </div>
        {top.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {top.map((row) => {
              const alts = buildDefaultAlternatives({
                brand: row.brand,
                productType: row.product_type,
                material: row.material ?? "",
                score: row.sustainability_score,
              });
              return (
                <div key={row.id} className="surface-card p-5">
                  <p className="text-sm font-medium text-foreground">
                    {row.brand} · {row.product_type}
                  </p>
                  <p className="mt-1 text-xs text-muted">Score {row.sustainability_score}</p>
                  <ul className="mt-3 space-y-2 text-sm text-muted">
                    {alts.slice(0, 2).map((a) => (
                      <li key={a.title}>
                        <span className="text-foreground/95">{a.title}</span> — {a.whyBetter}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-white/[0.1] bg-surface-muted/40 px-5 py-8 text-sm text-muted">
            Save garments to your wardrobe to unlock personalized eco upgrades here.
          </p>
        )}
      </section>

      <section className="space-y-5">
        <h2 className="text-lg font-medium text-foreground sm:text-xl">Low impact brands</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LOW_IMPACT_BRANDS.map((b) => (
            <div key={b.name} className="rounded-xl border border-white/[0.08] bg-surface-muted/60 px-4 py-3">
              <p className="text-sm font-medium text-foreground">{b.name}</p>
              <p className="mt-1 text-xs text-muted">{b.focus}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="surface-card p-6 sm:p-8">
        <h2 className="text-lg font-medium text-foreground">Replace my wardrobe (guided)</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Walk each saved garment, compare alternatives, and estimate uplift before you buy
          anything new. Pair this view with the wardrobe tab for per-item upgrade notes.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/wardrobe"
            className="rounded-lg border border-accent/30 bg-accent/[0.08] px-4 py-2.5 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-foreground hover:border-accent/50"
          >
            Open wardrobe upgrades
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg border border-white/[0.1] px-4 py-2.5 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted hover:text-foreground"
          >
            View impact dashboard
          </Link>
        </div>
      </section>
    </SectionContainer>
  );
}
