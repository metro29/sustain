"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { DashboardStoryPanel } from "@/components/dashboard/DashboardStoryPanel";
import { OutfitLoadout } from "@/components/dashboard/OutfitLoadout";
import { HUDText } from "@/components/ui/HUDText";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { computeWardrobeAnalytics } from "@/lib/wardrobe-analytics";
import type { ProfileRow, WardrobeItemRow } from "@/lib/wardrobe-types";
import { hudEase } from "@/lib/motion";

function AnimatedNumber({ value }: { value: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const steps = 26;
    let frame = 0;
    const id = setInterval(() => {
      frame += 1;
      const t = frame / steps;
      const eased = 1 - (1 - t) ** 3;
      setN(Math.round(value * eased));
      if (frame >= steps) clearInterval(id);
    }, 16);
    return () => clearInterval(id);
  }, [value]);
  return <span>{n.toLocaleString()}</span>;
}

function StatHud({
  label,
  value,
  hint,
  suffix,
}: {
  label: string;
  value: number;
  hint: string;
  suffix?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: hudEase }}
      className="surface-card relative overflow-hidden p-5"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-px opacity-60"
        style={{
          background:
            "radial-gradient(420px circle at 0% 0%, rgba(77,176,168,0.07), transparent 55%)",
        }}
      />
      <p className="relative font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted">
        {label}
      </p>
      <p className="relative mt-2 text-2xl font-light tabular-nums text-foreground sm:text-3xl">
        <AnimatedNumber value={value} />
        {suffix ? (
          <span className="text-base text-muted sm:text-lg">{suffix}</span>
        ) : null}
      </p>
      <p className="relative mt-1 text-xs text-muted">{hint}</p>
    </motion.div>
  );
}

type Props = {
  initialItems: WardrobeItemRow[];
  profile: ProfileRow | null;
  email: string;
};

export function DashboardClient({ initialItems, profile, email }: Props) {
  const [items] = useState(initialItems);

  const analytics = computeWardrobeAnalytics(items);

  return (
    <SectionContainer className="py-12 sm:py-16 lg:py-20">
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-3">
          <HUDText as="p" variant="eyebrow" className="text-accent/85">
            Command · Overview
          </HUDText>
          <HUDText as="h1" variant="title" className="text-glow-mint">
            Operator command center
          </HUDText>
          <HUDText as="p" variant="body">
            Authenticated uplink for{" "}
            <span className="text-foreground/90">{email}</span>
            {profile?.username ? (
              <>
                {" "}
                · callsign{" "}
                <span className="text-accent/90">{profile.username}</span>
              </>
            ) : null}
          </HUDText>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/scan"
            className="rounded-lg border border-accent/30 bg-accent/[0.08] px-4 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-foreground transition-colors hover:border-accent/45 hover:bg-accent/[0.12]"
          >
            New scan
          </Link>
          <Link
            href="/wardrobe"
            className="rounded-lg border border-white/[0.14] bg-white/[0.04] px-4 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted transition-colors hover:border-accent/30 hover:text-foreground"
          >
            Wardrobe
          </Link>
        </div>
      </div>

      <DashboardStoryPanel
        analytics={analytics}
        hasItems={analytics.totalGarments > 0}
      />

      {analytics.totalGarments === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: hudEase }}
          className="mb-12 rounded-2xl border border-dashed border-accent/25 bg-black/40 px-8 py-16 text-center shadow-[0_0_40px_rgba(77,176,168,0.05)] backdrop-blur-xl"
        >
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.34em] text-accent/85">
            No garments archived
          </p>
          <p className="mx-auto mt-4 max-w-md text-sm text-muted">
            Begin scanning to build your sustainability profile. Saved analyses
            populate this board automatically.
          </p>
          <Link
            href="/scan"
            className="mt-8 inline-flex rounded-lg border border-accent/35 bg-accent/[0.1] px-6 py-3 font-mono text-[0.65rem] uppercase tracking-[0.24em] text-foreground transition-colors hover:border-accent/50 hover:bg-accent/[0.14]"
          >
            Open scan lane
          </Link>
        </motion.div>
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatHud
              label="Garments analyzed"
              value={analytics.totalGarments}
              hint="Active wardrobe rows"
            />
            <StatHud
              label="Avg sustainability"
              value={Math.round(analytics.avgSustainability)}
              hint="Composite score / 100"
              suffix=" /100"
            />
            <StatHud
              label="Water tracked"
              value={Math.round(analytics.totalWater)}
              hint="Sum of lifecycle indicators (L)"
            />
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: hudEase }}
              className="surface-card relative overflow-hidden p-5"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-px opacity-60"
                style={{
                  background:
                    "radial-gradient(420px circle at 0% 0%, rgba(77,176,168,0.07), transparent 55%)",
                }}
              />
              <p className="relative font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted">
                Carbon tracked
              </p>
              <p className="relative mt-2 text-2xl font-light tabular-nums text-foreground sm:text-3xl">
                {analytics.totalCarbon.toFixed(1)}
                <span className="text-base text-muted sm:text-lg"> kg CO₂e</span>
              </p>
              <p className="relative mt-1 text-xs text-muted">
                Sum of cradle-to-gate style estimates
              </p>
            </motion.div>
          </div>

          <div className="mb-6 grid gap-4 lg:grid-cols-3">
            <StatHud
              label="Eco-friendly share"
              value={Math.round(analytics.ecoPct)}
              hint="Garments scoring ≥ 70"
              suffix="%"
            />
            <div className="rounded-xl border border-white/[0.09] bg-white/[0.03] p-5 backdrop-blur-xl lg:col-span-2">
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted">
                Range highlights
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-emerald-400/25 bg-emerald-500/[0.06] p-4">
                  <p className="text-xs text-emerald-100/90">Most sustainable</p>
                  <p className="mt-2 text-sm font-medium text-foreground">
                    {analytics.best?.brand} — {analytics.best?.product_type}
                  </p>
                  <p className="mt-1 font-mono text-[0.65rem] text-accent/90">
                    Score {analytics.best?.sustainability_score ?? "—"}
                  </p>
                </div>
                <div className="rounded-lg border border-red-400/25 bg-red-500/[0.06] p-4">
                  <p className="text-xs text-red-100/90">Highest exposure</p>
                  <p className="mt-2 text-sm font-medium text-foreground">
                    {analytics.worst?.brand} — {analytics.worst?.product_type}
                  </p>
                  <p className="mt-1 font-mono text-[0.65rem] text-red-200/90">
                    Score {analytics.worst?.sustainability_score ?? "—"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <OutfitLoadout items={items} />
        <ActivityFeed items={items} />
      </div>
    </SectionContainer>
  );
}
