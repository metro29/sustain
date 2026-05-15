"use client";

import { motion } from "framer-motion";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { HUDText } from "@/components/ui/HUDText";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { hudEase, viewportOnce } from "@/lib/motion";

export type ScanRow = {
  id: string;
  created_at: string;
  brand: string;
  product_type: string;
  material: string | null;
  sustainability_score: number | null;
};

type Props = { scans: ScanRow[] };

export function ScanTimelineClient({ scans }: Props) {
  const chartData = [...scans]
    .reverse()
    .filter((s) => s.sustainability_score != null)
    .map((s) => ({
      t: new Date(s.created_at).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      score: s.sustainability_score ?? 0,
    }));

  return (
    <SectionContainer className="space-y-10 py-12 sm:py-16 lg:py-20">
      <header className="max-w-3xl space-y-3">
        <HUDText as="p" variant="eyebrow" className="text-accent/90">
          Signal · History
        </HUDText>
        <HUDText as="h1" variant="title" className="text-glow-mint">
          Scan timeline
        </HUDText>
        <HUDText as="p" variant="body">
          Every analyzed capture with timestamps. Scores appear once analysis completes
          and the log is written to your account.
        </HUDText>
      </header>

      {chartData.length > 1 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.45, ease: hudEase }}
          className="surface-card p-4 sm:p-5"
        >
          <p className="mb-3 font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted">
            Impact trend (post-analysis scans)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                <XAxis dataKey="t" tick={{ fill: "#8b939e", fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: "#8b939e", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: "#12161f",
                    border: "1px solid rgba(77,176,168,0.2)",
                    color: "#e8eaed",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#4db0a8"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#4db0a8" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      ) : null}

      <div className="space-y-3">
        {scans.length ? (
          scans.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.35, ease: hudEase, delay: i * 0.02 }}
              className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/[0.06] py-4"
            >
              <div>
                <p className="text-sm font-medium text-foreground">
                  {s.brand} · {s.product_type}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {new Date(s.created_at).toLocaleString()} ·{" "}
                  {s.material ?? "Material unspecified"}
                </p>
              </div>
              <span className="font-mono text-[0.7rem] text-accent tabular-nums">
                {s.sustainability_score != null ? `${s.sustainability_score} idx` : "—"}
              </span>
            </motion.div>
          ))
        ) : (
          <p className="rounded-xl border border-dashed border-white/[0.12] bg-surface-muted/40 px-5 py-10 text-center text-sm text-muted">
            No scans logged yet. Complete an analysis from the scan lane to populate this
            fitness-style timeline.
          </p>
        )}
      </div>
    </SectionContainer>
  );
}
