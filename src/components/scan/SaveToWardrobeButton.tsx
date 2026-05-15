"use client";

import { useCallback, useState } from "react";
import type { AnalyzeResult } from "@/lib/analysis-types";
import {
  insertWardrobeItemRow,
  type ScanPersistenceContext,
} from "@/lib/scan-persistence";

type SavePhase = "idle" | "saving" | "success" | "error";

type Props = {
  context: ScanPersistenceContext;
  result: AnalyzeResult;
  onSaved?: () => void;
};

export function SaveToWardrobeButton({ context, result, onSaved }: Props) {
  const [phase, setPhase] = useState<SavePhase>("idle");
  const [errorText, setErrorText] = useState<string | null>(null);

  const onSave = useCallback(async () => {
    setErrorText(null);
    setPhase("saving");
    const outcome = await insertWardrobeItemRow({ ...context, result });
    if (outcome.ok) {
      setPhase("success");
      onSaved?.();
    } else {
      setPhase("error");
      setErrorText(outcome.message);
    }
  }, [context, result, onSaved]);

  const label =
    phase === "saving"
      ? "Saving…"
      : phase === "success"
        ? "Saved"
        : "Save to closet";

  return (
    <div className="mt-5 border-t border-white/[0.08] pt-5">
      <button
        type="button"
        onClick={onSave}
        disabled={phase === "saving" || phase === "success"}
        className="w-full rounded-md border border-white/[0.12] bg-white/[0.06] py-2.5 text-sm font-medium text-foreground disabled:opacity-50"
      >
        {label}
      </button>
      {phase === "error" && errorText ? (
        <p className="mt-2 text-xs text-amber-200/90">{errorText}</p>
      ) : null}
    </div>
  );
}
