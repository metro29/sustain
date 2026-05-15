"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { analyzeItem } from "@/lib/analyzeItem";
import type { AnalyzeResult } from "@/lib/analysis-types";
import { ImpactResultsPanel } from "@/components/scan/ImpactResultsPanel";
import type { ScanPersistenceContext } from "@/lib/scan-persistence";
import { hudEase } from "@/lib/motion";

const slides = [
  { key: "intro", title: "EVERY THREAD HAS A STORY." },
  { key: "scan", title: "Optical acquisition lane" },
  { key: "analyze", title: "Neural sustainability decode" },
  { key: "stats", title: "Environmental telemetry" },
  { key: "dashboard", title: "Command overview" },
  { key: "closet", title: "Wardrobe + network rank" },
] as const;

export function PresentationMode() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [analysisCtx, setAnalysisCtx] = useState<ScanPersistenceContext | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const ranAnalysis = useRef(false);

  const next = useCallback(() => {
    setStep((s) => Math.min(slides.length - 1, s + 1));
  }, []);

  const prev = useCallback(() => {
    setStep((s) => Math.max(0, s - 1));
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        next();
      }
      if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        prev();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        router.push("/dashboard");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, router]);

  useEffect(() => {
    if (step !== 2 || ranAnalysis.current) return;
    ranAnalysis.current = true;
    let cancelled = false;
    async function run() {
      setLoading(true);
      setResult(null);
      const ctx: ScanPersistenceContext = {
        barcode: null,
        brand: "Helio Loom Labs",
        productType: "Ocean-recovered shell",
        material: "regenerative nylon, solution-dyed",
        source: "manual",
      };
      setAnalysisCtx(ctx);
      try {
        const data = await analyzeItem({
          brand: ctx.brand,
          productType: ctx.productType,
          material: ctx.material,
        });
        if (!cancelled) setResult(data);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [step]);

  return (
    <div className="fixed inset-0 z-[200] overflow-y-auto bg-background">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(60,240,197,0.12),transparent_55%)]" />
      <div className="relative mx-auto flex min-h-full max-w-6xl flex-col px-4 py-10 sm:px-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.32em] text-mint/80">
            Presentation · Fullscreen
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={prev}
              className="rounded-sm border border-white/[0.14] px-3 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted hover:border-mint/35 hover:text-foreground"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={next}
              className="rounded-sm border border-mint/35 bg-mint/10 px-3 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-foreground hover:border-mint/55 hover:bg-mint/16"
            >
              Next
            </button>
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="rounded-sm border border-red-400/30 px-3 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-red-100/90 hover:border-red-400/55"
            >
              Exit
            </button>
          </div>
        </header>

        <div className="mb-6 flex items-center gap-2">
          {slides.map((s, i) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setStep(i)}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i === step ? "bg-mint" : "bg-white/[0.08]"
              }`}
              aria-label={`Go to ${s.title}`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.section
            key={slides[step].key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.5, ease: hudEase }}
            className="flex-1 space-y-8"
          >
            {step === 0 ? (
              <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                <p className="max-w-3xl text-4xl font-light leading-tight text-glow-mint sm:text-5xl md:text-6xl">
                  {slides[0].title}
                </p>
                <p className="mx-auto mt-6 max-w-2xl text-base text-muted sm:text-lg">
                  S.U.S.T.A.I.N. translates barcode chaos into investor-grade
                  sustainability intelligence — live on this surface.
                </p>
              </div>
            ) : null}

            {step === 1 ? (
              <div className="space-y-6">
                <h2 className="text-center text-2xl font-medium text-foreground sm:text-3xl">
                  {slides[1].title}
                </h2>
                <div className="relative overflow-hidden rounded-xl border border-white/[0.09] bg-white/[0.03] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -inset-px opacity-50"
                    style={{
                      background:
                        "radial-gradient(520px circle at 50% 0%, rgba(60,240,197,0.12), transparent 55%)",
                    }}
                  />
                  <div className="relative z-10 mx-auto flex aspect-video max-w-2xl items-center justify-center rounded-lg border border-mint/35 bg-black/70 shadow-[0_0_0_1px_rgba(60,240,197,0.35),0_0_48px_rgba(60,240,197,0.22)]">
                    <div className="text-center">
                      <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mint/85">
                        Optical array (demo)
                      </p>
                      <p className="mt-3 max-w-md text-sm text-muted">
                        Live camera is disabled in presentation mode to keep projector
                        handoffs frictionless. Use the scan page for real capture.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-6">
                <h2 className="text-center text-2xl font-medium text-foreground sm:text-3xl">
                  {slides[2].title}
                </h2>
                {loading || !result || !analysisCtx ? (
                  <p className="text-center font-mono text-[0.65rem] uppercase tracking-[0.28em] text-mint/85">
                    Running guided analysis…
                  </p>
                ) : (
                  <ImpactResultsPanel
                    result={result}
                    context={analysisCtx}
                    pipelineStep={3}
                  />
                )}
              </div>
            ) : null}

            {step === 3 ? (
              <div className="grid gap-4 sm:grid-cols-3">
                <Stat label="Water tracked" value="18.4k L" hint="Rolling wardrobe window" />
                <Stat label="Carbon decoded" value="612 kg" hint="Cradle-to-gate style" />
                <Stat label="Eco uplift" value="+14 pts" hint="Modeled improvement curve" />
              </div>
            ) : null}

            {step === 4 ? (
              <div className="space-y-4">
                <h2 className="text-2xl font-medium text-foreground sm:text-3xl">
                  {slides[4].title}
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  <Panel title="Acquisition cadence" body="Scans per hour peak during showroom walkthroughs — latency stays sub-second for manual capture." />
                  <Panel title="Wardrobe depth" body="Digital archive grows with authenticated inserts; aggregates sync to profile intelligence." />
                </div>
              </div>
            ) : null}

            {step === 5 ? (
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-xl border border-white/[0.09] bg-white/[0.03] p-6 backdrop-blur-xl">
                  <p className="font-mono text-[0.6rem] uppercase tracking-[0.24em] text-muted">
                    Wardrobe analytics
                  </p>
                  <p className="mt-3 text-sm text-muted">
                    Material breakdown, favorites, archives, and outfit loadouts give
                    operators a tactical view of environmental exposure across
                    garments.
                  </p>
                </div>
                <div className="rounded-xl border border-mint/20 bg-mint/[0.05] p-6 shadow-[0_0_60px_rgba(60,240,197,0.12)] backdrop-blur-xl">
                  <p className="font-mono text-[0.6rem] uppercase tracking-[0.24em] text-muted">
                    Leaderboard
                  </p>
                  <p className="mt-3 text-sm text-muted">
                    City-ranked eco scores blend simulated community nodes with your
                    authenticated rank — tuned for keynote drama, not compliance
                    audits.
                  </p>
                </div>
              </div>
            ) : null}
          </motion.section>
        </AnimatePresence>

        <p className="mt-10 text-center text-xs text-muted">
          Keys: ← → navigate · Esc exits to dashboard
        </p>
      </div>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, ease: hudEase }}
      className="rounded-xl border border-white/[0.1] bg-white/[0.04] p-6 text-center shadow-[0_0_40px_rgba(60,240,197,0.12)]"
    >
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted">{label}</p>
      <p className="mt-3 text-3xl font-light text-glow-mint sm:text-4xl">{value}</p>
      <p className="mt-2 text-xs text-muted">{hint}</p>
    </motion.div>
  );
}

function Panel({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-black/40 p-6 backdrop-blur-xl">
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-mint/80">
        {title}
      </p>
      <p className="mt-3 text-sm text-muted">{body}</p>
    </div>
  );
}
