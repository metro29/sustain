"use client";

import { AnimatePresence, motion } from "framer-motion";
import { FormEvent, useCallback, useState } from "react";
import { analyzeItem } from "@/lib/analyzeItem";
import type { AnalyzeResult } from "@/lib/analysis-types";
import {
  recordAnalyzedScan,
  type ScanPersistenceContext,
} from "@/lib/scan-persistence";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { HUDText } from "@/components/ui/HUDText";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { ImpactResultsPanel } from "@/components/scan/ImpactResultsPanel";
import { BarcodeScannerHud } from "@/components/scan/BarcodeScannerHud";
import { hudEase } from "@/lib/motion";

const inputClass =
  "mt-1.5 w-full rounded-sm border border-white/[0.12] bg-black/45 px-3 py-2.5 text-sm text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-muted/55 focus:border-mint/45 focus:ring-1 focus:ring-mint/25";

type Phase = "idle" | "loading" | "result" | "error";

function generateDemoEan13(): string {
  const body = String(Math.floor(Math.random() * 1e9)).padStart(9, "0");
  const digits = (`590${body}`).split("").map((d) => Number(d));
  let sum = 0;
  for (let i = 0; i < 12; i += 1) {
    sum += digits[i] * (i % 2 === 0 ? 1 : 3);
  }
  const check = (10 - (sum % 10)) % 10;
  return `590${body}${check}`;
}

function ScanLoadingHud() {
  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.98 }}
      transition={{ duration: 0.45, ease: hudEase }}
      className="relative flex min-h-[320px] flex-col items-center justify-center overflow-hidden rounded-xl border border-mint/20 bg-black/50 px-6 py-12 text-center shadow-[inset_0_0_0_1px_rgba(60,240,197,0.08),0_0_48px_rgba(60,240,197,0.08)] backdrop-blur-2xl"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(60,240,197,0.12),transparent_55%)]" />
      <motion.div
        className="relative mb-8 h-24 w-24 rounded-full border border-mint/25"
        animate={{ rotate: 360 }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
      >
        <motion.div
          className="absolute inset-1 rounded-full border-t border-mint/80"
          animate={{ rotate: -360 }}
          transition={{ duration: 2.1, repeat: Infinity, ease: "linear" }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            className="h-2 w-2 rounded-full bg-mint shadow-[0_0_18px_rgba(60,240,197,0.9)]"
            animate={{ scale: [1, 1.35, 1], opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      </motion.div>

      <p className="relative font-mono text-[0.7rem] uppercase tracking-[0.32em] text-mint/90">
        Analyzing environmental impact...
      </p>
      <p className="relative mt-3 max-w-sm text-sm text-muted">
        Routing your garment profile through the S.U.S.T.A.I.N. analysis stack.
      </p>

      <div className="relative mt-10 flex w-full max-w-xs flex-col gap-2">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]"
            initial={{ opacity: 0.4 }}
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.18,
            }}
          >
            <motion.div
              className="h-full w-1/3 rounded-full bg-gradient-to-r from-mint/10 via-mint to-mint/10"
              animate={{ x: ["-30%", "220%"] }}
              transition={{
                duration: 1.6,
                repeat: Infinity,
                ease: "linear",
                delay: i * 0.12,
              }}
            />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

export function ScanPageClient() {
  const [brand, setBrand] = useState("");
  const [productType, setProductType] = useState("");
  const [material, setMaterial] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResult | null>(null);

  const [scannerSession, setScannerSession] = useState(false);
  const [analysisContext, setAnalysisContext] =
    useState<ScanPersistenceContext | null>(null);

  const canSubmit = brand.trim().length > 0 && productType.trim().length > 0;
  const inputLocked = phase === "loading" || scannerSession;

  const handleBarcodeDecoded = useCallback(async (barcode: string) => {
    const ctx: ScanPersistenceContext = {
      barcode,
      brand: "Unknown",
      productType: "Unknown",
      material: "Unknown",
    };
    setAnalysisContext(ctx);
    setError(null);
    setResult(null);
    setPhase("loading");
    try {
      const data = await analyzeItem({
        brand: "Unknown",
        productType: "Unknown",
        material: "Unknown",
        barcode,
      });
      setResult(data);
      setPhase("result");
      void recordAnalyzedScan(ctx, data);
    } catch (e) {
      setPhase("error");
      setError(
        e instanceof Error
          ? e.message
          : "Something went wrong while analyzing this item.",
      );
    }
  }, []);

  function simulateScan() {
    setBrand("Arcadia Outerwear Co.");
    setProductType("Insulated shell parka");
    setMaterial("post-consumer recycled polyester, PFC-free DWR");
    setError(null);
    setResult(null);
    setAnalysisContext(null);
    setPhase("idle");
  }

  async function runAnalysis() {
    const ctx: ScanPersistenceContext = {
      barcode: null,
      brand: brand.trim(),
      productType: productType.trim(),
      material: material.trim(),
    };
    setAnalysisContext(ctx);
    setError(null);
    setResult(null);
    setPhase("loading");
    try {
      const data = await analyzeItem({
        brand,
        productType,
        material: material.trim() || undefined,
      });
      setResult(data);
      setPhase("result");
      void recordAnalyzedScan(ctx, data);
    } catch (e) {
      setPhase("error");
      setError(
        e instanceof Error
          ? e.message
          : "Something went wrong while analyzing this item.",
      );
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSubmit || phase === "loading" || scannerSession) return;
    void runAnalysis();
  }

  return (
    <SectionContainer className="py-12 sm:py-16 lg:py-20">
      <div className="mb-10 max-w-2xl space-y-3">
        <HUDText as="p" variant="eyebrow" className="text-mint/85">
          Acquisition · Scan lane
        </HUDText>
        <HUDText as="h1" variant="title" className="text-glow-mint">
          Capture garment context
        </HUDText>
        <HUDText as="p" variant="body">
          Scan a barcode with the optical lane, or enter label data manually. No
          page reloads—results stream into the HUD panel.
        </HUDText>
      </div>

      <div className="mb-8">
        <BarcodeScannerHud
          locked={phase === "loading" || scannerSession}
          onSessionChange={setScannerSession}
          onDecoded={handleBarcodeDecoded}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: hudEase }}
          className="relative overflow-hidden rounded-xl border border-white/[0.09] bg-white/[0.03] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl md:p-7"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-px opacity-60"
            style={{
              background:
                "radial-gradient(520px circle at 0% 0%, rgba(60,240,197,0.1), transparent 55%)",
            }}
          />
          <div className="relative z-10 space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.26em] text-muted">
                  Input mode
                </p>
                <p className="mt-1 text-sm text-foreground">
                  Manual entry · demo barcode · simulated label
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
                <motion.button
                  type="button"
                  disabled={inputLocked}
                  onClick={() => void handleBarcodeDecoded(generateDemoEan13())}
                  className="rounded-sm border border-mint/40 bg-mint/12 px-3 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-foreground transition-colors hover:border-mint/60 hover:bg-mint/18 disabled:cursor-not-allowed disabled:opacity-40"
                  whileHover={inputLocked ? undefined : { y: -1 }}
                  whileTap={inputLocked ? undefined : { scale: 0.98 }}
                >
                  Demo scan
                </motion.button>
                <motion.button
                  type="button"
                  disabled={inputLocked}
                  onClick={simulateScan}
                  className="rounded-sm border border-white/[0.14] bg-white/[0.04] px-3 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted transition-colors hover:border-mint/35 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Simulate label capture
                </motion.button>
              </div>
            </div>

            <form className="space-y-5" onSubmit={onSubmit}>
              <div>
                <label htmlFor="brand" className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted">
                  Brand
                </label>
                <input
                  id="brand"
                  name="brand"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className={inputClass}
                  disabled={inputLocked}
                  placeholder="e.g. Northwind Atelier"
                  autoComplete="organization"
                />
              </div>
              <div>
                <label
                  htmlFor="productType"
                  className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted"
                >
                  Product type
                </label>
                <input
                  id="productType"
                  name="productType"
                  value={productType}
                  onChange={(e) => setProductType(e.target.value)}
                  className={inputClass}
                  disabled={inputLocked}
                  placeholder="e.g. Merino base layer"
                  autoComplete="off"
                />
              </div>
              <div>
                <label
                  htmlFor="material"
                  className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted"
                >
                  Material{" "}
                  <span className="normal-case tracking-normal text-muted/70">
                    (optional)
                  </span>
                </label>
                <input
                  id="material"
                  name="material"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className={inputClass}
                  disabled={inputLocked}
                  placeholder="e.g. organic cotton / elastane blend"
                  autoComplete="off"
                />
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                <PrimaryButton
                  type="submit"
                  disabled={!canSubmit || phase === "loading" || scannerSession}
                  className="disabled:pointer-events-none disabled:opacity-40"
                >
                  Analyze impact
                </PrimaryButton>
                <p className="text-xs text-muted">
                  Requires brand and product type. Material sharpens chemistry and
                  recyclability signals.
                </p>
              </div>
            </form>
          </div>
        </motion.div>

        <div className="space-y-4">
          {phase === "error" && error ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-red-500/35 bg-red-500/[0.07] p-5 text-sm text-red-100 shadow-[0_0_32px_rgba(248,113,113,0.12)] backdrop-blur-xl"
            >
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.24em] text-red-200/90">
                Signal fault
              </p>
              <p className="mt-2 leading-relaxed">{error}</p>
            </motion.div>
          ) : null}

          <AnimatePresence mode="wait">
            {phase === "loading" ? (
              <ScanLoadingHud key="loading" />
            ) : phase === "result" && result && analysisContext ? (
              <ImpactResultsPanel
                key="result"
                result={result}
                context={analysisContext}
              />
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.45, ease: hudEase }}
                className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.12] bg-black/25 px-6 py-10 text-center text-sm text-muted backdrop-blur-md"
              >
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.28em] text-mint/70">
                  Awaiting uplink
                </p>
                <p className="mt-3 max-w-xs">
                  Run an analysis to populate the impact board. Results animate in
                  once the stack returns a payload.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </SectionContainer>
  );
}
