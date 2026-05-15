import type { WardrobeItemRow } from "@/lib/wardrobe-types";
import { isEcoFriendly } from "@/lib/wardrobe-types";

export type WardrobeAnalytics = {
  totalGarments: number;
  avgSustainability: number;
  totalWater: number;
  totalCarbon: number;
  ecoPct: number;
  best: WardrobeItemRow | null;
  worst: WardrobeItemRow | null;
};

export function computeWardrobeAnalytics(
  items: WardrobeItemRow[],
): WardrobeAnalytics {
  const active = items.filter((i) => !i.archived_at);
  if (!active.length) {
    return {
      totalGarments: 0,
      avgSustainability: 0,
      totalWater: 0,
      totalCarbon: 0,
      ecoPct: 0,
      best: null,
      worst: null,
    };
  }

  const sumScore = active.reduce((a, i) => a + i.sustainability_score, 0);
  const totalWater = active.reduce((a, i) => a + i.water_usage, 0);
  const totalCarbon = active.reduce((a, i) => a + i.carbon_emission, 0);
  const ecoCount = active.filter((i) => isEcoFriendly(i.sustainability_score)).length;

  const sorted = [...active].sort(
    (a, b) => b.sustainability_score - a.sustainability_score,
  );
  const best = sorted[0] ?? null;
  const worst = sorted[sorted.length - 1] ?? null;

  return {
    totalGarments: active.length,
    avgSustainability: Math.round((sumScore / active.length) * 10) / 10,
    totalWater,
    totalCarbon,
    ecoPct: Math.round((ecoCount / active.length) * 1000) / 10,
    best,
    worst,
  };
}
