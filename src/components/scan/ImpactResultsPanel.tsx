"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { AnalyzeResult, LaborRisk } from "@/lib/analysis-types";
import type { ScanPersistenceContext } from "@/lib/scan-persistence";
import { SaveToWardrobeButton } from "@/components/scan/SaveToWardrobeButton";
import { ScoreBreakdownBar } from "@/components/scan/ScoreBreakdownBar";
import { HUDText } from "@/components/ui/HUDText";
import { hudEase } from "@/lib/motion";

const laborLabel: Record<LaborRisk, string> = {
  low: "Low risk",
  medium: "Moderate risk",
  high: "Elevated risk",
};

const laborTone: Record<LaborRisk, string> = {
  low: "border-emerald-500/25 bg-emerald-500/[0.06] text-emerald-100/95",
  medium:
    "border-amber-500/25 bg-amber-500/[0.06] text-amber-100/95",
  high: "border-red-500/30 bg-red-500/[0.06] text-red-100/95",
};

function CountScore({ value }: { value: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const steps = 28;
    let frame = 0;
    const id = setInterval(() => {
      frame += 1;
      const t = frame / steps;
      const eased = 1 - (1 - t) ** 3;
      setN(Math.round(value * eased));
      if (frame >= steps) clearInterval(id);
    }, 18);
    return () => clearInterval(id);
  }, [value]);
  return <span>{n}</span>;
}

function ScoreRing({ score }: { score: number }) {
  const r = 54;
  const stroke = 6;
  const c = 2 * Math.PI * r;
  const progress = Math.min(100, Math.max(0, score)) / 100;
  const dash = c * (1 - progress);

  return (
    <div className="relative mx-auto flex h-44 w-44 items-center justify-center sm:h-52 sm:w-52">
      <svg
        className="h-full w-full -rotate-90"
        viewBox="0 0 120 120"
        aria-hidden
      >
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: dash }}
          transition={{ duration: 1.05, ease: hudEase }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <p className="font-mono text-[0.6rem] uppercase tracking-[0.26em] text-muted">
          Impact index
        </p>
        <p className="mt-1 text-4xl font-light tabular-nums text-foreground sm:text-5xl">
          <CountScore value={score} />
        </p>
        <p className="mt-0.5 text-xs text-muted">/ 100</p>
      </div>
    </div>
  );
}

type Props = {
  result: AnalyzeResult;
  context: ScanPersistenceContext;
};

export function ImpactResultsPanel({ result, context }: Props) {
  const altRef = useRef<HTMLDivElement | null>(null);
  const [showReasoning, setShowReasoning] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.99, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, ease: hudEase }}
      className="surface-card group relative overflow-hidden p-6 md:p-8"
    >
      <div className="relative z-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
        <div className="flex flex-col items-center justify-center gap-4">
          <ScoreRing score={result.sustainabilityScore} />
          <span className="rounded-full border border-white/[0.1] bg-background/85 px-3 py-1.5 font-mono text-[0.65rem] tabular-nums text-accent">
            {Math.round(result.confidencePct)}% model confidence
          </span>
          <HUDText as="p" variant="caption" className="max-w-xs text-center text-muted">
            Composite readout from declared inputs. Not a certification.
          </HUDText>
        </div>

        <div className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <HUDText as="p" variant="eyebrow" className="text-accent/90">
                Score rationale
              </HUDText>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-[0.9375rem]">
                {result.scoreExplanation}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-amber-500/20 bg-amber-500/[0.04] px-4 py-3 text-sm text-amber-100/90">
            <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-amber-200/80">
              Uncertainty
            </p>
            <p className="mt-1.5 leading-relaxed text-amber-50/90">
              {result.uncertaintyNotes}
            </p>
          </div>

          <div>
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted">
              Sustainability mix (weighted)
            </p>
            <div className="mt-3">
              <ScoreBreakdownBar breakdown={result.scoreBreakdown} />
            </div>
          </div>

          <div>
            <HUDText as="p" variant="eyebrow" className="text-accent/90">
              Field summary
            </HUDText>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-[0.9375rem]">
              {result.summary}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <MetricTile
              label="Water signal"
              value={`${formatNumber(result.waterUsageLiters)} L`}
              hint="Lifecycle water indicator"
            />
            <MetricTile
              label="Carbon signal"
              value={`${formatNumber(result.carbonEmissionKg)} kg`}
              hint="CO₂e cradle-to-gate estimate"
            />
            <MetricTile
              label="Durability index"
              value={`${Math.round(result.durabilityScore)} / 100`}
              hint="Construction & fiber resilience"
            />
            <div className="rounded-lg border border-white/[0.08] bg-surface-muted/80 p-4">
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted">
                Recyclability
              </p>
              <p className="mt-2 text-sm leading-snug text-foreground">
                {result.recyclability}
              </p>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-3 rounded-lg border px-4 py-3 font-mono text-[0.65rem] uppercase tracking-[0.16em] ${laborTone[result.laborRisk]}`}
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-current opacity-90" />
            <span>Labor exposure · {laborLabel[result.laborRisk]}</span>
          </div>

          <div className="border-t border-white/[0.06] pt-5">
            <button
              type="button"
              onClick={() => setShowReasoning((v) => !v)}
              className="flex w-full items-center justify-between gap-3 text-left font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted transition-colors hover:text-foreground"
            >
              <span>How the model decided</span>
              <span className="text-accent">{showReasoning ? "−" : "+"}</span>
            </button>
            {showReasoning ? (
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {result.aiReasoning}
              </p>
            ) : null}
          </div>

          <div ref={altRef} id="better-alternatives" className="scroll-mt-28 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <HUDText as="p" variant="eyebrow" className="text-accent/90">
                Better alternatives
              </HUDText>
            </div>
            <ul className="space-y-3">
              {result.alternatives.map((alt) => (
                <li
                  key={alt.title}
                  className="rounded-lg border border-white/[0.08] bg-surface-muted/60 p-4"
                >
                  <p className="text-sm font-medium text-foreground">{alt.title}</p>
                  <p className="mt-1 text-xs text-muted">
                    <span className="text-accent/90">{alt.materialFocus}</span> · why
                    recommended: {alt.whyBetter}
                  </p>
                  <p className="mt-2 font-mono text-[0.6rem] text-muted">
                    Est. score +{alt.scoreDelta} · water signal ~{alt.waterDeltaPct}% ·
                    carbon ~{alt.carbonDeltaPct}%
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <motion.button
            type="button"
            onClick={() =>
              altRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            className="w-full rounded-lg border border-accent/25 bg-accent/[0.06] px-4 py-3 text-center font-mono text-[0.65rem] uppercase tracking-[0.18em] text-foreground transition-colors hover:border-accent/40 hover:bg-accent/[0.1]"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.99 }}
          >
            Find better alternative
          </motion.button>
        </div>
      </div>

      <SaveToWardrobeButton
        key={`${context.barcode ?? "nb"}-${context.brand}-${context.productType}-${result.sustainabilityScore}-${result.carbonEmissionKg}`}
        context={context}
        result={result}
      />
    </motion.div>
  );
}

function MetricTile({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: hudEase, delay: 0.06 }}
      className="rounded-lg border border-white/[0.08] bg-surface-muted/80 p-4"
    >
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted">
        {label}
      </p>
      <p className="mt-2 text-lg font-medium tracking-tight text-foreground sm:text-xl">
        {value}
      </p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </motion.div>
  );
}

function formatNumber(n: number) {
  if (!Number.isFinite(n)) return "—";
  return n >= 100 ? Math.round(n).toLocaleString() : n.toFixed(1);
}
