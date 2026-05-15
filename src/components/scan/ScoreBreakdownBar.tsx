"use client";

import type { ScoreBreakdown } from "@/lib/analysis-types";

const WEIGHTS = [
  { key: "water", label: "Water", w: 0.4, color: "bg-teal-500/80" },
  { key: "carbon", label: "Carbon", w: 0.3, color: "bg-sky-500/75" },
  { key: "labor", label: "Labor", w: 0.2, color: "bg-violet-500/75" },
  { key: "recycl", label: "Recycle", w: 0.1, color: "bg-emerald-500/75" },
] as const;

type Props = { breakdown: ScoreBreakdown };

export function ScoreBreakdownBar({ breakdown }: Props) {
  const values = [
    breakdown.waterIndex,
    breakdown.carbonIndex,
    breakdown.laborIndex,
    breakdown.recyclIndex,
  ];
  const weighted = WEIGHTS.map((seg, i) => seg.w * (values[i] / 100));
  const total = weighted.reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="space-y-2">
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/[0.06]">
        {WEIGHTS.map((seg, i) => {
          const pct = (weighted[i] / total) * 100;
          return (
            <div
              key={seg.key}
              className={`${seg.color} h-full transition-all duration-500`}
              style={{ width: `${pct}%` }}
              title={`${seg.label}: ${values[i]}`}
            />
          );
        })}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[0.65rem] text-muted">
        {WEIGHTS.map((seg, i) => (
          <span key={seg.key}>
            <span className="text-foreground/90">{seg.label}</span>{" "}
            <span className="tabular-nums text-muted">({Math.round(values[i])})</span>
            <span className="text-muted/70"> · {Math.round(seg.w * 100)}%</span>
          </span>
        ))}
      </div>
    </div>
  );
}
