import type { LaborRisk } from "@/lib/analysis-types";

/** Row shape for `wardrobe_items` (snake_case from PostgREST). */
export type WardrobeItemRow = {
  id: string;
  user_id: string;
  brand: string;
  product_type: string;
  material: string | null;
  sustainability_score: number;
  carbon_emission: number;
  water_usage: number;
  labor_risk: LaborRisk | string;
  recyclability: string;
  durability_score: number;
  summary: string;
  is_favorite: boolean;
  archived_at: string | null;
  barcode: string | null;
  created_at: string;
  updated_at: string | null;
  /** Full analysis payload when saved from scan (optional). */
  analysis_extras?: Record<string, unknown> | null;
};

export type ProfileRow = {
  id: string;
  email: string | null;
  username: string | null;
  sustainability_score: number;
  total_items_scanned: number;
  city: string;
  created_at: string;
};

export function isEcoFriendly(score: number): boolean {
  return score >= 70;
}

export function impactTone(score: number): "low" | "moderate" | "high" {
  if (score >= 70) return "low";
  if (score >= 45) return "moderate";
  return "high";
}
