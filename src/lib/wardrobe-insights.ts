import type { AnalyzeResult, EcoAlternative } from "@/lib/analysis-types";
import { buildDefaultAlternatives } from "@/lib/analysis-types";
import type { WardrobeItemRow } from "@/lib/wardrobe-types";
import { impactTone } from "@/lib/wardrobe-types";

export type WardrobeInsights = {
  whyImpact: string;
  whatBetter: string;
  ecoAlternative: string;
  alternatives: EcoAlternative[];
};

function isUnknownBrand(brand: string) {
  return brand.trim().toLowerCase() === "unknown";
}

export function getWardrobeInsights(row: WardrobeItemRow): WardrobeInsights {
  const extras = row.analysis_extras as Partial<AnalyzeResult> | null | undefined;
  if (extras?.alternatives?.length) {
    return {
      whyImpact:
        (extras.scoreExplanation || row.summary || "").slice(0, 320) ||
        "Signals are anchored to the saved analysis snapshot for this garment.",
      whatBetter:
        (extras.uncertaintyNotes || "").slice(0, 280) ||
        "Re-scan with richer label data or swap materials to tighten the estimate.",
      ecoAlternative: extras.alternatives[0]?.whyBetter ?? "",
      alternatives: extras.alternatives as EcoAlternative[],
    };
  }

  const mat = (row.material ?? "").toLowerCase();
  const tone = impactTone(row.sustainability_score);
  const poly = mat.includes("poly");
  const why =
    tone === "low"
      ? "This piece sits in a lower-impact band for your archive—still monitor wash chemistry and end-of-life routing."
      : poly
        ? "Polyester-heavy constructions often carry higher microplastic and fossil feedstock signals, which drags the composite score."
        : "Water and chemistry signals from this garment class push the composite score into a more exposed band.";

  const what =
    poly
      ? "Shift toward recycled or bio-based synthetics where durability requirements allow, and consolidate trims for recyclability."
      : "Add verified fiber percentages, prefer certified natural fibers or lower-impact blends, and document care to extend useful life.";

  const alternatives = buildDefaultAlternatives({
    brand: row.brand,
    productType: row.product_type,
    material: row.material ?? "",
    score: row.sustainability_score,
  });

  const ecoAlt =
    alternatives[0]?.whyBetter ??
    "A verified mono-material build with certified lower-impact fibers is the fastest way to improve this score band.";

  return {
    whyImpact: why + (isUnknownBrand(row.brand) ? " Brand trace is incomplete, widening uncertainty." : ""),
    whatBetter: what,
    ecoAlternative: ecoAlt,
    alternatives,
  };
}
