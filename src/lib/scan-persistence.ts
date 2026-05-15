import type { AnalyzeResult } from "@/lib/analysis-types";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase";

/** Context used for both scan logs and wardrobe rows (declared garment fields). */
export type ScanPersistenceContext = {
  barcode: string | null;
  brand: string;
  productType: string;
  material: string;
  countryOfOrigin?: string | null;
  labelOcrText?: string | null;
  source?: "barcode" | "manual" | "label_ocr";
};

function normalizeMaterial(value: string): string | null {
  const t = value.trim();
  return t.length ? t : null;
}

function mapPostgrestToUserMessage(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("row-level security") || m.includes("rls")) {
    return "Save was blocked by database rules. Ensure you are signed in and migrations are applied.";
  }
  if (m.includes("jwt") || m.includes("invalid api key")) {
    return "Storage credentials failed. Check NEXT_PUBLIC_SUPABASE_ANON_KEY.";
  }
  if (m.includes("network") || m.includes("fetch")) {
    return "Network error while talking to storage. Check your connection and try again.";
  }
  if (m.includes("violates") && m.includes("constraint")) {
    return "This row could not be stored because a required field or constraint failed.";
  }
  if (message.length > 0 && message.length < 220) {
    return message;
  }
  return "Could not complete the storage request. Please try again.";
}

/**
 * Persists a completed analysis to scanned_items (timeline + trend).
 */
export async function recordAnalyzedScan(
  ctx: ScanPersistenceContext,
  result: AnalyzeResult,
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase.from("scanned_items").insert({
    user_id: user.id,
    barcode: ctx.barcode,
    brand: ctx.brand,
    product_type: ctx.productType,
    material: normalizeMaterial(ctx.material),
    sustainability_score: result.sustainabilityScore,
    analysis_snapshot: result,
  });

  if (error) {
    /* Non-blocking */
  }
}

export type WardrobeSaveInput = ScanPersistenceContext & {
  result: AnalyzeResult;
};

export type WardrobeSaveOutcome =
  | { ok: true }
  | { ok: false; message: string };

/**
 * Persists AI analysis into wardrobe_items for the signed-in user.
 */
export async function insertWardrobeItemRow(
  input: WardrobeSaveInput,
): Promise<WardrobeSaveOutcome> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message:
        "Cloud storage is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return {
      ok: false,
      message: "Storage client is unavailable. Refresh the page and try again.",
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      ok: false,
      message: "Sign in to save garments to your digital wardrobe.",
    };
  }

  const material =
    normalizeMaterial(input.material) ?? "Unknown";

  const { error } = await supabase.from("wardrobe_items").insert({
    user_id: user.id,
    barcode: input.barcode,
    brand: input.brand,
    product_type: input.productType,
    material,
    sustainability_score: input.result.sustainabilityScore,
    carbon_emission: input.result.carbonEmissionKg,
    water_usage: input.result.waterUsageLiters,
    labor_risk: input.result.laborRisk,
    recyclability: input.result.recyclability,
    durability_score: input.result.durabilityScore,
    summary: input.result.summary,
    analysis_extras: input.result,
  });

  if (error) {
    return { ok: false, message: mapPostgrestToUserMessage(error.message) };
  }
  return { ok: true };
}
