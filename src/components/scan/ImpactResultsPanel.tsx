"use client";

import { useEffect, useRef, useState } from "react";
import type { AnalyzeResult, LaborRisk } from "@/lib/analysis-types";
import type { ScanPersistenceContext } from "@/lib/scan-persistence";
import { SaveToWardrobeButton } from "@/components/scan/SaveToWardrobeButton";
import { ScoreBreakdownBar } from "@/components/scan/ScoreBreakdownBar";

const laborLabel: Record<LaborRisk, string> = {
  low: "Low risk",
  medium: "Moderate risk",
  high: "Elevated risk",
};

function isUnknownIdentity(ctx: ScanPersistenceContext): boolean {
  return (
    ctx.brand.trim().toLowerCase() === "unknown" &&
    ctx.productType.trim().toLowerCase() === "unknown"
  );
}

function PipelineStrip({ step }: { step: 1 | 2 | 3 | 4 }) {
  const steps = [
    { n: 1 as const, label: "Scan" },
    { n: 2 as const, label: "Identity" },
    { n: 3 as const, label: "Score" },
    { n: 4 as const, label: "Closet" },
  ];
  return (
    <nav aria-label="Pipeline" className="flex flex-wrap gap-2 border-b border-white/[0.08] pb-4">
      {steps.map((s) => (
        <div
          key={s.n}
          className={`flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs ${
            step === s.n
              ? "bg-white/[0.08] text-foreground ring-1 ring-inset ring-accent/20"
              : step > s.n
                ? "text-muted"
                : "text-muted/60"
          }`}
        >
          <span className="tabular-nums text-muted">{s.n}</span>
          <span className="font-medium">{s.label}</span>
        </div>
      ))}
    </nav>
  );
}

function ScoreRing({ score }: { score: number }) {
  const r = 54;
  const stroke = 6;
  const c = 2 * Math.PI * r;
  const progress = Math.min(100, Math.max(0, score)) / 100;
  const dash = c * (1 - progress);

  return (
    <div className="relative mx-auto flex h-40 w-40 items-center justify-center sm:h-44 sm:w-44">
      <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120" aria-hidden>
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={stroke}
        />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={dash}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <p className="text-[0.65rem] uppercase tracking-wider text-muted">Score</p>
        <p className="text-3xl font-light tabular-nums text-foreground sm:text-4xl">
          {Math.round(score)}
        </p>
        <p className="text-xs text-muted">/ 100</p>
      </div>
    </div>
  );
}

type Props = {
  result: AnalyzeResult;
  context: ScanPersistenceContext;
  pipelineStep: 1 | 2 | 3 | 4;
  onIdentityRescore?: (fields: {
    brand: string;
    productType: string;
    material: string;
  }) => Promise<void>;
  identityRescoreBusy?: boolean;
  onClosetSaved?: () => void;
};

export function ImpactResultsPanel({
  result,
  context,
  pipelineStep,
  onIdentityRescore,
  identityRescoreBusy,
  onClosetSaved,
}: Props) {
  const altRef = useRef<HTMLDivElement | null>(null);
  const [showReasoning, setShowReasoning] = useState(false);
  const unknown = isUnknownIdentity(context);
  const [rb, setRb] = useState(context.brand);
  const [rp, setRp] = useState(context.productType);
  const [rm, setRm] = useState(context.material || "");

  useEffect(() => {
    setRb(context.brand);
    setRp(context.productType);
    setRm(context.material || "");
  }, [context.brand, context.productType, context.material]);

  return (
    <div className="rounded-xl border border-white/[0.08] bg-surface-muted/40 p-5 md:p-6">
      <PipelineStrip step={pipelineStep} />

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
        <div className="flex flex-col items-center justify-center gap-3">
          <ScoreRing score={result.sustainabilityScore} />
          <p className="text-center text-xs text-muted">
            Confidence {Math.round(result.confidencePct)}%
          </p>
        </div>

        <div className="space-y-5 text-sm">
          {unknown && onIdentityRescore ? (
            <div className="rounded-lg border border-amber-500/25 bg-amber-500/[0.06] p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-amber-100/90">
                Resolve identity
              </p>
              <p className="mt-1 text-xs text-amber-50/85">
                Barcode had no catalog match. Set brand and garment type, then rescore.
              </p>
              <div className="mt-3 space-y-2">
                <input
                  value={rb}
                  onChange={(e) => setRb(e.target.value)}
                  className="w-full rounded-md border border-white/[0.1] bg-black/40 px-3 py-2 text-sm"
                  placeholder="Brand"
                />
                <input
                  value={rp}
                  onChange={(e) => setRp(e.target.value)}
                  className="w-full rounded-md border border-white/[0.1] bg-black/40 px-3 py-2 text-sm"
                  placeholder="Product type"
                />
                <input
                  value={rm}
                  onChange={(e) => setRm(e.target.value)}
                  className="w-full rounded-md border border-white/[0.1] bg-black/40 px-3 py-2 text-sm"
                  placeholder="Material (optional)"
                />
                <button
                  type="button"
                  disabled={
                    identityRescoreBusy ||
                    !rb.trim() ||
                    !rp.trim() ||
                    rb.trim().toLowerCase() === "unknown" ||
                    rp.trim().toLowerCase() === "unknown"
                  }
                  onClick={() =>
                    void onIdentityRescore({
                      brand: rb.trim(),
                      productType: rp.trim(),
                      material: rm.trim(),
                    })
                  }
                  className="w-full rounded-md border border-accent/30 bg-accent/[0.1] py-2 text-xs font-medium text-foreground disabled:opacity-40"
                >
                  {identityRescoreBusy ? "Rescoring…" : "Apply & rescore"}
                </button>
              </div>
            </div>
          ) : null}

          <div>
            <p className="text-[0.65rem] font-medium uppercase tracking-wider text-muted">
              Rationale
            </p>
            <p className="mt-1.5 leading-relaxed text-muted">{result.scoreExplanation}</p>
          </div>

          <div className="rounded-lg border border-white/[0.08] bg-black/25 px-3 py-2.5 text-xs text-muted">
            {result.uncertaintyNotes}
          </div>

          <div>
            <p className="text-[0.65rem] font-medium uppercase tracking-wider text-muted">
              Resale (est.)
            </p>
            <p className="mt-1 text-foreground">
              ${result.resaleEstimate.lowUsd}–${result.resaleEstimate.highUsd}{" "}
              <span className="text-muted">· {result.resaleEstimate.note}</span>
            </p>
          </div>

          <div>
            <p className="text-[0.65rem] font-medium uppercase tracking-wider text-muted">
              Breakdown
            </p>
            <div className="mt-2">
              <ScoreBreakdownBar breakdown={result.scoreBreakdown} />
            </div>
          </div>

          <div>
            <p className="text-[0.65rem] font-medium uppercase tracking-wider text-muted">
              Summary
            </p>
            <p className="mt-1.5 leading-relaxed text-muted">{result.summary}</p>
          </div>

          {(result.capture?.labelOcrRaw ||
            context.labelOcrText ||
            context.countryOfOrigin) ? (
            <div className="rounded-lg border border-white/[0.08] bg-black/20 p-3">
              <p className="text-[0.65rem] font-medium uppercase tracking-wider text-muted">
                Label
              </p>
              {context.countryOfOrigin ? (
                <p className="mt-2 text-xs text-foreground">
                  Origin: {context.countryOfOrigin}
                </p>
              ) : null}
              {(result.capture?.labelOcrRaw || context.labelOcrText) ? (
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs text-muted">Raw OCR</summary>
                  <pre className="mt-2 max-h-36 overflow-auto whitespace-pre-wrap rounded bg-black/40 p-2 text-[0.7rem] text-muted">
                    {result.capture?.labelOcrRaw ?? context.labelOcrText ?? ""}
                  </pre>
                </details>
              ) : null}
            </div>
          ) : null}

          <div className="grid gap-2 sm:grid-cols-2">
            <MetricTile
              label="Water (L)"
              value={`${formatNumber(result.waterUsageLiters)}`}
            />
            <MetricTile
              label="Carbon (kg CO₂e)"
              value={`${formatNumber(result.carbonEmissionKg)}`}
            />
            <MetricTile label="Durability" value={`${Math.round(result.durabilityScore)} / 100`} />
            <div className="rounded-lg border border-white/[0.08] bg-black/20 p-3">
              <p className="text-[0.65rem] uppercase tracking-wider text-muted">Recycle</p>
              <p className="mt-1 text-xs leading-snug text-foreground">{result.recyclability}</p>
            </div>
          </div>

          <div className="rounded-md border border-white/[0.1] px-3 py-2 text-xs text-foreground">
            Labor · {laborLabel[result.laborRisk]}
          </div>

          <div className="border-t border-white/[0.06] pt-3">
            <button
              type="button"
              onClick={() => setShowReasoning((v) => !v)}
              className="flex w-full items-center justify-between text-left text-xs text-muted"
            >
              Model notes
              <span>{showReasoning ? "−" : "+"}</span>
            </button>
            {showReasoning ? (
              <p className="mt-2 text-xs leading-relaxed text-muted">{result.aiReasoning}</p>
            ) : null}
          </div>

          <div ref={altRef} id="better-alternatives" className="scroll-mt-24 space-y-2">
            <p className="text-[0.65rem] font-medium uppercase tracking-wider text-muted">
              Alternatives
            </p>
            <ul className="space-y-2">
              {result.alternatives.map((alt) => (
                <li
                  key={alt.title}
                  className="rounded-lg border border-white/[0.08] bg-black/20 p-3 text-xs"
                >
                  <p className="font-medium text-foreground">{alt.title}</p>
                  <p className="mt-1 text-muted">{alt.whyBetter}</p>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() =>
              altRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            className="w-full rounded-md border border-white/[0.1] py-2 text-xs text-muted hover:text-foreground"
          >
            Alternatives
          </button>
        </div>
      </div>

      <SaveToWardrobeButton
        key={`${context.barcode ?? "nb"}-${context.brand}-${context.productType}-${result.sustainabilityScore}`}
        context={context}
        result={result}
        onSaved={onClosetSaved}
      />
    </div>
  );
}

function MetricTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/[0.08] bg-black/20 p-3">
      <p className="text-[0.65rem] uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-1 text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}

function formatNumber(n: number) {
  if (!Number.isFinite(n)) return "—";
  return n >= 100 ? Math.round(n).toLocaleString() : n.toFixed(1);
}
