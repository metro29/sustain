/** Structured output from `/api/ocr-label` (Gemini vision). */
export type LabelOcrResult = {
  rawText: string;
  brand: string | null;
  productType: string | null;
  material: string | null;
  countryOfOrigin: string | null;
  /** Short bullets: RN numbers, care text, size line, etc. */
  otherLabels: string[];
};

export function emptyLabelOcr(): LabelOcrResult {
  return {
    rawText: "",
    brand: null,
    productType: null,
    material: null,
    countryOfOrigin: null,
    otherLabels: [],
  };
}
