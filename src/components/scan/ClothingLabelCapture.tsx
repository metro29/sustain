"use client";

import { useCallback, useId, useState } from "react";
import { motion } from "framer-motion";
import type { LabelOcrResult } from "@/lib/label-ocr-types";
import { fileToResizedJpegBase64 } from "@/lib/client-image";
import { hudEase } from "@/lib/motion";

type Props = {
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
  onExtracted: (result: LabelOcrResult) => void;
};

export function ClothingLabelCapture({
  disabled = false,
  onBusyChange,
  onExtracted,
}: Props) {
  const id = useId();
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const setBusyWrapped = useCallback(
    (v: boolean) => {
      setBusy(v);
      onBusyChange?.(v);
    },
    [onBusyChange],
  );

  const runOcr = useCallback(
    async (file: File) => {
      setError(null);
      setBusyWrapped(true);
      try {
        const { base64, mimeType } = await fileToResizedJpegBase64(file);
        const res = await fetch("/api/ocr-label", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64, mimeType }),
        });
        const payload = (await res.json()) as LabelOcrResult & { error?: string };
        if (!res.ok) {
          throw new Error(payload.error ?? "OCR request failed.");
        }
        onExtracted({
          rawText: payload.rawText ?? "",
          brand: payload.brand ?? null,
          productType: payload.productType ?? null,
          material: payload.material ?? null,
          countryOfOrigin: payload.countryOfOrigin ?? null,
          otherLabels: Array.isArray(payload.otherLabels) ? payload.otherLabels : [],
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not read this label.");
      } finally {
        setBusyWrapped(false);
      }
    },
    [onExtracted, setBusyWrapped],
  );

  const onFile = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file || !file.type.startsWith("image/")) {
        setError("Choose an image file (JPEG, PNG, or WebP).");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") setPreview(reader.result);
      };
      reader.readAsDataURL(file);
      await runOcr(file);
    },
    [runOcr],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <label
          htmlFor={`${id}-file`}
          className={`inline-flex cursor-pointer items-center justify-center rounded-lg border border-accent/30 bg-accent/[0.08] px-4 py-2.5 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-foreground transition-colors hover:border-accent/45 hover:bg-accent/[0.12] ${
            disabled || busy ? "pointer-events-none opacity-40" : ""
          }`}
        >
          Upload label photo
        </label>
        <input
          id={`${id}-file`}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/*"
          className="sr-only"
          disabled={disabled || busy}
          onChange={(e) => void onFile(e)}
        />
        <label
          htmlFor={`${id}-cam`}
          className={`inline-flex cursor-pointer items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted transition-colors hover:border-accent/30 hover:text-foreground ${
            disabled || busy ? "pointer-events-none opacity-40" : ""
          }`}
        >
          Use camera
        </label>
        <input
          id={`${id}-cam`}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          disabled={disabled || busy}
          onChange={(e) => void onFile(e)}
        />
        {busy ? (
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-accent">
            Reading label…
          </span>
        ) : null}
      </div>

      {preview ? (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: hudEase }}
          className="overflow-hidden rounded-lg border border-white/[0.08] bg-black/40"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt="Label preview"
            className="max-h-56 w-full object-contain object-center"
          />
        </motion.div>
      ) : null}

      {error ? (
        <p className="rounded-md border border-red-500/35 bg-red-500/[0.08] px-3 py-2 text-sm text-red-100">
          {error}
        </p>
      ) : null}

      <p className="text-xs text-muted">
        Photograph the fabric composition, RN/CA block, and “Made in” line. Flatten the
        tag and fill the frame for best OCR.
      </p>
    </div>
  );
}
