export type ResaleEstimate = {
  lowUsd: number;
  highUsd: number;
  note: string;
};

export function buildResaleEstimate(input: {
  sustainabilityScore: number;
  durabilityScore: number;
  brand: string;
  productType: string;
}): ResaleEstimate {
  let base = 20;
  const hay = `${input.productType} ${input.brand}`.toLowerCase();
  if (/(jacket|parka|coat|shell)/i.test(hay)) base = 48;
  else if (/(jean|denim)/i.test(hay)) base = 30;
  else if (/(shoe|sneaker|boot)/i.test(hay)) base = 38;
  else if (/(dress|suit)/i.test(hay)) base = 36;

  const scoreAdj = 0.55 + input.sustainabilityScore / 200;
  const durAdj = 0.88 + input.durabilityScore / 400;
  const low = Math.round(base * scoreAdj * durAdj * 0.65);
  const high = Math.round(base * scoreAdj * durAdj * 1.25);
  return {
    lowUsd: Math.max(6, low),
    highUsd: Math.max(low + 10, high),
    note: "Peer resale range (modeled; not a buy offer).",
  };
}

export function parseResaleFromUnknown(raw: unknown): ResaleEstimate | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const low = Number(r.lowUsd);
  const high = Number(r.highUsd);
  const note = String(r.note ?? "").trim();
  if (!Number.isFinite(low) || !Number.isFinite(high) || low < 0 || high < low) {
    return undefined;
  }
  return {
    lowUsd: Math.round(low),
    highUsd: Math.round(high),
    note: note || "Peer resale range (modeled).",
  };
}
