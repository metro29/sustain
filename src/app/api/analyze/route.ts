import { NextResponse } from "next/server";
import type { LaborRisk } from "@/lib/analysis-types";
import { parseAnalyzeResult } from "@/lib/analysis-types";
import { buildResaleEstimate } from "@/lib/resale-estimate";

type Body = {
  brand?: string;
  productType?: string;
  material?: string;
  barcode?: string;
  countryOfOrigin?: string;
  labelOcrRaw?: string;
};

type AnalyzeInput = {
  brand: string;
  productType: string;
  material: string;
  barcode: string;
  countryOfOrigin: string;
  labelOcrRaw: string;
};

function hashSeed(parts: string): number {
  let h = 0;
  for (let i = 0; i < parts.length; i += 1) {
    h = (h * 31 + parts.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function mockAnalysisCore(input: AnalyzeInput): Record<string, unknown> {
  const seed = hashSeed(
    `${input.brand}|${input.productType}|${input.material}|${input.labelOcrRaw}|${input.countryOfOrigin}|${input.barcode}`,
  );
  const sustainabilityScore = 36 + (seed % 52);
  const laborRisk: LaborRisk =
    sustainabilityScore > 74 ? "low" : sustainabilityScore > 50 ? "medium" : "high";
  const waterUsageLiters = Math.round(180 + (seed % 2400) / 6);
  const carbonEmissionKg = Math.round((6.5 + (seed % 85) / 10) * 10) / 10;
  const durabilityScore = 38 + (seed % 48);
  const lowerMat = input.material.toLowerCase();
  const recyclability =
    lowerMat.includes("poly") && lowerMat.includes("cotton")
      ? "Split streams — polyester/cotton blends are hard to recycle cleanly."
      : lowerMat.includes("poly")
        ? "Limited — prioritize mechanical recycling where infrastructure exists."
        : input.material
          ? "Moderate — natural fibers often compost or recycle with correct sorting."
          : "Unknown — add fiber composition to improve recyclability routing.";

  const summary = `${input.brand} ${input.productType} maps to a ${laborRisk === "low" ? "stronger" : laborRisk === "medium" ? "balanced" : "stressed"} labor-risk band on this rapid readout. ${input.material ? `Declared materials anchor water and chemistry signals around ${input.material}.` : "Add material detail to tighten water, chemistry, and end-of-life estimates."}`;

  const resaleEstimate = buildResaleEstimate({
    sustainabilityScore,
    durabilityScore,
    brand: input.brand,
    productType: input.productType,
  });

  return {
    sustainabilityScore,
    waterUsageLiters,
    carbonEmissionKg,
    laborRisk,
    recyclability,
    durabilityScore,
    summary,
    resaleEstimate,
  };
}

function buildGeminiPrompt(input: AnalyzeInput): string {
  const lines = [
    `You are S.U.S.T.A.I.N., a rigorous sustainability analyst for apparel.`,
    ``,
    `Structured fields (use as primary facts):`,
    `- brand: ${input.brand}`,
    `- productType: ${input.productType}`,
    `- material / fiber composition: ${input.material || "unspecified"}`,
    `- countryOfOrigin (if stated): ${input.countryOfOrigin || "not provided"}`,
    `- barcode / GTIN (if provided): ${input.barcode || "none"}`,
  ];
  if (input.labelOcrRaw.trim()) {
    lines.push(
      ``,
      `Verbatim label / hang-tag transcription (OCR — may contain errors; cross-check with structured fields above):`,
      `"""`,
      input.labelOcrRaw.slice(0, 12_000),
      `"""`,
      ``,
      `Instructions: Weight real fiber content, percentages, and country-of-origin clues from the transcription heavily. Penalize likely virgin synthetics where declared; credit certified organic / recycled content when stated. If transcription conflicts with structured fields, prefer explicit percentages in the transcription for material interpretation. Keep estimates physically plausible for a single garment.`,
    );
  }
  lines.push(
    ``,
    `Return ONLY JSON (no markdown) with exactly these keys:`,
    `- sustainabilityScore: integer 0-100`,
    `- waterUsageLiters: positive number (estimated lifecycle water indicator in liters for this garment class)`,
    `- carbonEmissionKg: positive number (kg CO2e, cradle-to-gate style estimate)`,
    `- laborRisk: exactly one of "low", "medium", "high"`,
    `- recyclability: short phrase (max 120 chars)`,
    `- durabilityScore: integer 0-100`,
    `- summary: max 2 sentences, plain text`,
    `- confidencePct: integer 0-100 reflecting how certain you are given input completeness`,
    `- scoreExplanation: max 2 sentences explaining why the headline score landed where it did`,
    `- uncertaintyNotes: 1-2 sentences listing estimation caveats (missing brand, missing fiber, OCR noise, etc.)`,
    `- scoreBreakdown: object with waterIndex, carbonIndex, laborIndex, recyclIndex (each integer 0-100 sub-indices for weighted display: water 40%, carbon 30%, labor 20%, recyclability 10%)`,
    `- alternatives: array (length 3) of objects with title, materialFocus, whyBetter (max 200 chars), scoreDelta (integer, plausible points gained if user switched), waterDeltaPct (integer 0-60 estimated % water signal improvement), carbonDeltaPct (integer 0-60 estimated % carbon signal improvement)`,
    `- aiReasoning: max 3 sentences describing how you weighted materials vs garment class vs labor and origin`,
    `- resaleEstimate: object with lowUsd (integer), highUsd (integer >= lowUsd), note (short string) for modeled peer-to-peer resale in USD based on category, brand tier, durability, and sustainability score`,
  );
  return lines.join("\n");
}

async function analyzeWithGemini(input: AnalyzeInput): Promise<unknown | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  const model = process.env.GEMINI_MODEL ?? "gemini-2.0-flash";
  const prompt = buildGeminiPrompt(input);
  const temperature = input.labelOcrRaw.trim() ? 0.22 : 0.32;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature,
        responseMimeType: "application/json",
      },
    }),
    signal: AbortSignal.timeout(55_000),
  });

  if (!res.ok) return null;

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text || typeof text !== "string") return null;

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const brand = String(body.brand ?? "").trim();
  const productType = String(body.productType ?? "").trim();
  const material = String(body.material ?? "").trim();
  const barcode = String(body.barcode ?? "").trim();
  const countryOfOrigin = String(body.countryOfOrigin ?? "").trim();
  const labelOcrRaw = String(body.labelOcrRaw ?? "").trim();

  if (!brand || !productType) {
    return NextResponse.json(
      { error: "Brand and product type are required." },
      { status: 400 },
    );
  }

  const input: AnalyzeInput = {
    brand,
    productType,
    material,
    barcode,
    countryOfOrigin,
    labelOcrRaw,
  };

  const parseCtx = {
    brand,
    productType,
    material,
    ...(labelOcrRaw ? { labelOcrRaw } : {}),
  };

  const aiRaw = await analyzeWithGemini(input).catch(() => null);
  const raw = aiRaw ?? mockAnalysisCore(input);

  try {
    const result = parseAnalyzeResult(raw, parseCtx);
    return NextResponse.json(result);
  } catch {
    const result = parseAnalyzeResult(mockAnalysisCore(input), parseCtx);
    return NextResponse.json(result);
  }
}
