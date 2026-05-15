"use client";

import { motion } from "framer-motion";
import { useCallback, useState } from "react";
import type { AnalyzeResult } from "@/lib/analysis-types";
import {
  insertWardrobeItemRow,
  type ScanPersistenceContext,
} from "@/lib/scan-persistence";
import { hudEase } from "@/lib/motion";

type SavePhase = "idle" | "saving" | "success" | "error";

type Props = {
  context: ScanPersistenceContext;
  result: AnalyzeResult;
};

export function SaveToWardrobeButton({ context, result }: Props) {
  const [phase, setPhase] = useState<SavePhase>("idle");
  const [errorText, setErrorText] = useState<string | null>(null);

  const onSave = useCallback(async () => {
    setErrorText(null);
    setPhase("saving");
    const outcome = await insertWardrobeItemRow({ ...context, result });
    if (outcome.ok) {
      setPhase("success");
    } else {
      setPhase("error");
      setErrorText(outcome.message);
    }
  }, [context, result]);

  const label =
    phase === "saving"
      ? "Saving..."
      : phase === "success"
        ? "Saved to Wardrobe ✓"
        : "Save to Wardrobe";

  return (
    <div className="mt-6 border-t border-white/[0.08] pt-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <motion.button
          type="button"
          onClick={onSave}
          disabled={phase === "saving" || phase === "success"}
          className="inline-flex min-w-[12rem] items-center justify-center rounded-sm border border-mint/35 bg-mint/10 px-5 py-2.5 font-mono text-[0.65rem] uppercase tracking-[0.22em] text-foreground transition-[border-color,background-color,opacity] hover:border-mint/55 hover:bg-mint/16 disabled:cursor-not-allowed disabled:opacity-50"
          whileHover={
            phase === "saving" || phase === "success" ? undefined : { y: -1 }
          }
          whileTap={
            phase === "saving" || phase === "success" ? undefined : { scale: 0.98 }
          }
          transition={{ duration: 0.2, ease: hudEase }}
        >
          {label}
        </motion.button>
      </div>
      {phase === "error" && errorText ? (
        <p className="mt-3 text-sm text-amber-200/95">{errorText}</p>
      ) : null}
    </div>
  );
}
