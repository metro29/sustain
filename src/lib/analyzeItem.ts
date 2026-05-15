import type { AnalyzePayload, AnalyzeResult } from "@/lib/analysis-types";
import { parseAnalyzeResult } from "@/lib/analysis-types";

function readErrorMessage(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const err = (payload as { error?: unknown }).error;
  return typeof err === "string" && err.trim() ? err.trim() : null;
}

/**
 * POSTs garment metadata to `/api/analyze` and returns a typed result.
 * Throws with a user-safe message on failure.
 */
export async function analyzeItem(data: AnalyzePayload): Promise<AnalyzeResult> {
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      brand: data.brand.trim(),
      productType: data.productType.trim(),
      material: (data.material ?? "").trim(),
      ...(data.barcode && data.barcode.trim()
        ? { barcode: data.barcode.trim() }
        : {}),
      ...(data.countryOfOrigin && data.countryOfOrigin.trim()
        ? { countryOfOrigin: data.countryOfOrigin.trim() }
        : {}),
      ...(data.labelOcrRaw && data.labelOcrRaw.trim()
        ? { labelOcrRaw: data.labelOcrRaw.trim() }
        : {}),
    }),
  });

  let payload: unknown;
  try {
    payload = await res.json();
  } catch {
    throw new Error(
      "We could not read the server response. Check your connection and try again.",
    );
  }

  if (!res.ok) {
    throw new Error(
      readErrorMessage(payload) ??
        "Analysis could not be completed. Please try again in a moment.",
    );
  }

  return parseAnalyzeResult(payload, {
    brand: data.brand.trim(),
    productType: data.productType.trim(),
    material: (data.material ?? "").trim(),
    ...(data.labelOcrRaw?.trim()
      ? { labelOcrRaw: data.labelOcrRaw.trim() }
      : {}),
  });
}
