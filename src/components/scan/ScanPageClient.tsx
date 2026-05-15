"use client";

import { motion } from "framer-motion";
import { FormEvent, useCallback, useMemo, useState } from "react";
import { analyzeItem } from "@/lib/analyzeItem";
import type { AnalyzeResult } from "@/lib/analysis-types";
import type { LabelOcrResult } from "@/lib/label-ocr-types";
import {
  recordAnalyzedScan,
  type ScanPersistenceContext,
} from "@/lib/scan-persistence";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { ImpactResultsPanel } from "@/components/scan/ImpactResultsPanel";
import { BarcodeScannerHud } from "@/components/scan/BarcodeScannerHud";
import { ClothingLabelCapture } from "@/components/scan/ClothingLabelCapture";
import { hudEase } from "@/lib/motion";

const inputClass =
  "mt-1.5 w-full rounded-sm border border-white/[0.12] bg-black/45 px-3 py-2.5 text-sm text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-muted/55 focus:border-mint/45 focus:ring-1 focus:ring-mint/25";

type Phase = "idle" | "loading" | "result" | "error";

type CaptureMode = "barcode" | "label";

type ScanSource = "manual" | "barcode" | "label_ocr";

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
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[200px] flex-col items-center justify-center rounded-xl border border-white/[0.08] bg-surface-muted/40 px-6 py-12 text-center"
    >
      <p className="text-sm text-foreground">Scoring…</p>
      <p className="mt-2 max-w-xs text-xs text-muted">Sustainability model running.</p>
    </div>
  );
}

function attachCapture(
  data: AnalyzeResult,
  source: ScanSource,
  ocr: LabelOcrResult | null,
  country: string,
): AnalyzeResult {
  if (source === "label_ocr" && ocr) {
    return {
      ...data,
      capture: {
        source: "label_ocr",
        labelOcrRaw: ocr.rawText,
        countryOfOrigin: country.trim() || ocr.countryOfOrigin || null,
        otherLabels: ocr.otherLabels,
      },
    };
  }
  if (source === "barcode") {
    return { ...data, capture: { source: "barcode" } };
  }
  return { ...data, capture: { source: "manual" } };
}

export function ScanPageClient() {
  const [brand, setBrand] = useState("");
  const [productType, setProductType] = useState("");
  const [material, setMaterial] = useState("");
  const [countryOrigin, setCountryOrigin] = useState("");
  const [captureMode, setCaptureMode] = useState<CaptureMode>("barcode");
  const [scanSource, setScanSource] = useState<ScanSource>("manual");
  const [lastOcr, setLastOcr] = useState<LabelOcrResult | null>(null);
  const [labelOcrBusy, setLabelOcrBusy] = useState(false);

  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResult | null>(null);

  const [scannerSession, setScannerSession] = useState(false);
  const [analysisContext, setAnalysisContext] =
    useState<ScanPersistenceContext | null>(null);
  const [closetSaved, setClosetSaved] = useState(false);
  const [identityRescoreBusy, setIdentityRescoreBusy] = useState(false);

  const canSubmit = brand.trim().length > 0 && productType.trim().length > 0;
  const inputLocked =
    phase === "loading" ||
    scannerSession ||
    labelOcrBusy ||
    identityRescoreBusy;

  const handleBarcodeDecoded = useCallback(async (barcode: string) => {
    setScanSource("barcode");
    setLastOcr(null);
    setCountryOrigin("");
    setBrand("Unknown");
    setProductType("Unknown");
    setMaterial("Unknown");
    setClosetSaved(false);
    const ctx: ScanPersistenceContext = {
      barcode,
      brand: "Unknown",
      productType: "Unknown",
      material: "Unknown",
      source: "barcode",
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
      const enriched = attachCapture(data, "barcode", null, "");
      setResult(enriched);
      setPhase("result");
      void recordAnalyzedScan(ctx, enriched);
    } catch (e) {
      setPhase("error");
      setError(
        e instanceof Error
          ? e.message
          : "Something went wrong while analyzing this item.",
      );
    }
  }, []);

  const handleIdentityRescore = useCallback(
    async (fields: { brand: string; productType: string; material: string }) => {
      const bc = analysisContext?.barcode;
      if (!bc) return;
      setIdentityRescoreBusy(true);
      setClosetSaved(false);
      setError(null);
      setResult(null);
      setPhase("loading");
      try {
        const data = await analyzeItem({
          brand: fields.brand,
          productType: fields.productType,
          material: fields.material.trim() || undefined,
          barcode: bc,
        });
        const enriched = attachCapture(data, "barcode", null, "");
        const nextCtx: ScanPersistenceContext = {
          barcode: bc,
          brand: fields.brand.trim(),
          productType: fields.productType.trim(),
          material: fields.material.trim() || "Unknown",
          source: "barcode",
        };
        setAnalysisContext(nextCtx);
        setResult(enriched);
        setPhase("result");
        setBrand(fields.brand.trim());
        setProductType(fields.productType.trim());
        setMaterial(fields.material.trim());
        void recordAnalyzedScan(nextCtx, enriched);
      } catch (e) {
        setPhase("error");
        setError(
          e instanceof Error
            ? e.message
            : "Something went wrong while analyzing this item.",
        );
      } finally {
        setIdentityRescoreBusy(false);
      }
    },
    [analysisContext],
  );

  const pipelineStep = useMemo<1 | 2 | 3 | 4>(() => {
    if (closetSaved && phase === "result") return 4;
    if (phase === "loading") return 2;
    if (phase !== "result" || !result || !analysisContext) return 1;
    const b = analysisContext.brand.trim().toLowerCase();
    const t = analysisContext.productType.trim().toLowerCase();
    if (b === "unknown" && t === "unknown") return 2;
    return 3;
  }, [phase, result, analysisContext, closetSaved]);

  const onLabelExtracted = useCallback((r: LabelOcrResult) => {
    setScanSource("label_ocr");
    setLastOcr(r);
    setBrand((r.brand ?? "").trim());
    setProductType((r.productType ?? "").trim() || "Apparel");
    setMaterial((r.material ?? "").trim());
    setCountryOrigin((r.countryOfOrigin ?? "").trim());
  }, []);

  function simulateScan() {
    setScanSource("manual");
    setClosetSaved(false);
    setLastOcr(null);
    setBrand("Arcadia Outerwear Co.");
    setProductType("Insulated shell parka");
    setMaterial("post-consumer recycled polyester, PFC-free DWR");
    setCountryOrigin("Vietnam");
    setError(null);
    setResult(null);
    setAnalysisContext(null);
    setPhase("idle");
  }

  async function runAnalysis() {
    setClosetSaved(false);
    const ctx: ScanPersistenceContext = {
      barcode: null,
      brand: brand.trim(),
      productType: productType.trim(),
      material: material.trim(),
      countryOfOrigin: countryOrigin.trim() || null,
      labelOcrText: lastOcr?.rawText?.trim() ? lastOcr.rawText : null,
      source: scanSource,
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
        countryOfOrigin: countryOrigin.trim() || undefined,
        labelOcrRaw: lastOcr?.rawText?.trim() || undefined,
      });
      const enriched = attachCapture(data, scanSource, lastOcr, countryOrigin);
      setResult(enriched);
      setPhase("result");
      void recordAnalyzedScan(ctx, enriched);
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
    if (!canSubmit || phase === "loading" || scannerSession || labelOcrBusy)
      return;
    void runAnalysis();
  }

  return (
    <SectionContainer className="py-12 sm:py-16 lg:py-20">
      <div className="mb-10 max-w-2xl space-y-2">
        <p className="text-xs uppercase tracking-wider text-muted">Scan</p>
        <h1 className="text-2xl font-medium text-foreground sm:text-3xl">
          Garment capture
        </h1>
        <p className="text-sm text-muted">
          Barcode, label OCR, or manual fields — then sustainability score and closet save.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] p-1.5">
        {(
          [
            ["barcode", "Barcode"],
            ["label", "Clothing tag (OCR)"],
          ] as const
        ).map(([mode, label]) => (
          <button
            key={mode}
            type="button"
            disabled={inputLocked}
            onClick={() => {
              if (mode === "barcode") setLastOcr(null);
              setCaptureMode(mode);
            }}
            className={`rounded-lg px-4 py-2.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] transition-colors ${
              captureMode === mode
                ? "bg-white/[0.08] text-foreground ring-1 ring-inset ring-accent/25"
                : "text-muted hover:bg-white/[0.04] hover:text-foreground"
            } disabled:opacity-40`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mb-8">
        {captureMode === "barcode" ? (
          <BarcodeScannerHud
            locked={phase === "loading" || scannerSession}
            onSessionChange={setScannerSession}
            onDecoded={handleBarcodeDecoded}
          />
        ) : (
          <div className="relative overflow-hidden rounded-xl border border-white/[0.09] bg-white/[0.03] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl md:p-7">
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.26em] text-muted">
              Label OCR lane
            </p>
            <p className="mt-1 text-sm text-foreground">
              Upload or capture the tag — we extract text, then you can edit fields
              before running impact analysis.
            </p>
            <div className="mt-5">
              <ClothingLabelCapture
                key="label-capture"
                disabled={inputLocked}
                onBusyChange={setLabelOcrBusy}
                onExtracted={onLabelExtracted}
              />
            </div>
          </div>
        )}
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
                  Garment fields
                </p>
                <p className="mt-1 text-sm text-foreground">
                  Edit after OCR or enter manually · then analyze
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
                  Demo barcode
                </motion.button>
                <motion.button
                  type="button"
                  disabled={inputLocked}
                  onClick={simulateScan}
                  className="rounded-sm border border-white/[0.14] bg-white/[0.04] px-3 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted transition-colors hover:border-mint/35 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Simulate label
                </motion.button>
              </div>
            </div>

            {lastOcr ? (
              <div className="rounded-lg border border-accent/20 bg-accent/[0.06] p-4">
                <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-accent/90">
                  Last OCR extraction
                </p>
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-[0.65rem] uppercase tracking-wider text-muted">
                      Brand
                    </dt>
                    <dd className="text-foreground">{lastOcr.brand ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.65rem] uppercase tracking-wider text-muted">
                      Type
                    </dt>
                    <dd className="text-foreground">{lastOcr.productType ?? "—"}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[0.65rem] uppercase tracking-wider text-muted">
                      Material
                    </dt>
                    <dd className="text-foreground">{lastOcr.material ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.65rem] uppercase tracking-wider text-muted">
                      Origin
                    </dt>
                    <dd className="text-foreground">{lastOcr.countryOfOrigin ?? "—"}</dd>
                  </div>
                </dl>
                {lastOcr.otherLabels.length ? (
                  <ul className="mt-2 list-inside list-disc text-xs text-muted">
                    {lastOcr.otherLabels.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                ) : null}
                <details className="mt-3 text-xs">
                  <summary className="cursor-pointer font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted">
                    Raw label text
                  </summary>
                  <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-md bg-black/50 p-3 text-[0.7rem] leading-relaxed text-muted">
                    {lastOcr.rawText || "—"}
                  </pre>
                </details>
              </div>
            ) : null}

            <form className="space-y-5" onSubmit={onSubmit}>
              <div>
                <label
                  htmlFor="brand"
                  className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted"
                >
                  Brand
                </label>
                <input
                  id="brand"
                  name="brand"
                  value={brand}
                  onChange={(e) => {
                    setBrand(e.target.value);
                    if (scanSource === "label_ocr") setScanSource("manual");
                  }}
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
                  onChange={(e) => {
                    setProductType(e.target.value);
                    if (scanSource === "label_ocr") setScanSource("manual");
                  }}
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
                  onChange={(e) => {
                    setMaterial(e.target.value);
                    if (scanSource === "label_ocr") setScanSource("manual");
                  }}
                  className={inputClass}
                  disabled={inputLocked}
                  placeholder="e.g. organic cotton / elastane blend"
                  autoComplete="off"
                />
              </div>
              <div>
                <label
                  htmlFor="countryOrigin"
                  className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted"
                >
                  Country / region of origin{" "}
                  <span className="normal-case tracking-normal text-muted/70">
                    (optional)
                  </span>
                </label>
                <input
                  id="countryOrigin"
                  name="countryOrigin"
                  value={countryOrigin}
                  onChange={(e) => {
                    setCountryOrigin(e.target.value);
                    if (scanSource === "label_ocr") setScanSource("manual");
                  }}
                  className={inputClass}
                  disabled={inputLocked}
                  placeholder="e.g. Portugal, CN, Bangladesh"
                  autoComplete="off"
                />
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                <PrimaryButton
                  type="submit"
                  disabled={
                    !canSubmit ||
                    phase === "loading" ||
                    scannerSession ||
                    labelOcrBusy
                  }
                  className="disabled:pointer-events-none disabled:opacity-40"
                >
                  Analyze impact
                </PrimaryButton>
                <p className="text-xs text-muted">
                  Requires brand and product type. Label OCR text is sent to the model
                  when available for a tighter eco score.
                </p>
              </div>
            </form>
          </div>
        </motion.div>

        <div className="space-y-4">
          {phase === "error" && error ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/[0.06] p-5 text-sm text-red-100">
              <p className="text-xs font-medium uppercase tracking-wider text-red-200/90">
                Error
              </p>
              <p className="mt-2 leading-relaxed">{error}</p>
            </div>
          ) : null}

          {phase === "loading" ? (
            <ScanLoadingHud />
          ) : phase === "result" && result && analysisContext ? (
            <ImpactResultsPanel
              result={result}
              context={analysisContext}
              pipelineStep={pipelineStep}
              onIdentityRescore={
                analysisContext.barcode ? handleIdentityRescore : undefined
              }
              identityRescoreBusy={identityRescoreBusy}
              onClosetSaved={() => setClosetSaved(true)}
            />
          ) : (
            <div className="flex min-h-[200px] flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-surface-muted/30 px-6 py-10 text-center text-sm text-muted">
              <p className="text-xs uppercase tracking-wider text-muted/80">Results</p>
              <p className="mt-2 max-w-xs">
                Run an analysis to see score, resale estimate, and save to closet.
              </p>
            </div>
          )}
        </div>
      </div>
    </SectionContainer>
  );
}
