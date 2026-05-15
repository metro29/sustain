import { NextResponse } from "next/server";
import type { LaborRisk } from "@/lib/analysis-types";
import { parseAnalyzeResult } from "@/lib/analysis-types";

type Body = {
  brand?: string;
  productType?: string;
  material?: string;
};

function hashSeed(parts: string): number {
  let h = 0;
  for (let i = 0; i < parts.length; i += 1) {
    h = (h * 31 + parts.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function mockAnalysisCore(input: {
  brand: string;
  productType: string;
  material: string;
}): Record<string, unknown> {
  const seed = hashSeed(
    `${input.brand}|${input.productType}|${input.material}`,
  );
  const sustainabilityScore = 36 + (seed % 52);
  const laborRisk: LaborRisk =
    sustainabilityScore > 74 ? "low" : sustainabilityScore > 50 ? "medium" : "high";
  const waterUsageLiters = Math.round(180 + (seed % 2400) / 6);
  const carbonEmissionKg = Math.round((6.5 + (seed % 85) / 10) * 10) / 10;
  const durabilityScore = 38 + (seed % 48);
  const lowerMat = input.material.toLowerCase();
  const recyclability = lowerMat.includes("poly") && lowerMat.includes("cotton")
    ? "Split streams — polyester/cotton blends are hard to recycle cleanly."
    : lowerMat.includes("poly")
      ? "Limited — prioritize mechanical recycling where infrastructure exists."
      : input.material
        ? "Moderate — natural fibers often compost or recycle with correct sorting."
        : "Unknown — add fiber composition to improve recyclability routing.";

  const summary = `${input.brand} ${input.productType} maps to a ${laborRisk === "low" ? "stronger" : laborRisk === "medium" ? "balanced" : "stressed"} labor-risk band on this rapid readout. ${input.material ? `Declared materials anchor water and chemistry signals around ${input.material}.` : "Add material detail to tighten water, chemistry, and end-of-life estimates."}`;

  return {
    sustainabilityScore,
    waterUsageLiters,
    carbonEmissionKg,
    laborRisk,
    recyclability,
    durabilityScore,
    summary,
  };
}

async function analyzeWithGemini(input: {
  brand: string;
  productType: string;
  material: string;
}): Promise<unknown | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  const model = process.env.GEMINI_MODEL ?? "gemini-2.0-flash";
  const prompt = `You are S.U.S.T.A.I.N., a sustainability analyst for apparel.

Inputs:
- brand: ${input.brand}
- productType: ${input.productType}
- material: ${input.material || "unspecified"}

Return ONLY JSON (no markdown) with exactly these keys:
- sustainabilityScore: integer 0-100
- waterUsageLiters: positive number (estimated lifecycle water indicator in liters for this garment class)
- carbonEmissionKg: positive number (kg CO2e, cradle-to-gate style estimate)
- laborRisk: exactly one of "low", "medium", "high"
- recyclability: short phrase (max 120 chars)
- durabilityScore: integer 0-100
- summary: max 2 sentences, plain text
- confidencePct: integer 0-100 reflecting how certain you are given input completeness
- scoreExplanation: max 2 sentences explaining why the headline score landed where it did
- uncertaintyNotes: 1-2 sentences listing estimation caveats (missing brand, missing fiber, etc.)
- scoreBreakdown: object with waterIndex, carbonIndex, laborIndex, recyclIndex (each integer 0-100 sub-indices for weighted display: water 40%, carbon 30%, labor 20%, recyclability 10%)
- alternatives: array (length 3) of objects with title, materialFocus, whyBetter (max 200 chars), scoreDelta (integer, plausible points gained if user switched), waterDeltaPct (integer 0-60 estimated % water signal improvement), carbonDeltaPct (integer 0-60 estimated % carbon signal improvement)
- aiReasoning: max 3 sentences describing how you weighted materials vs garment class vs labor`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.35,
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

  if (!brand || !productType) {
    return NextResponse.json(
      { error: "Brand and product type are required." },
      { status: 400 },
    );
  }

  const input = { brand, productType, material };

  const aiRaw = await analyzeWithGemini(input).catch(() => null);
  const raw = aiRaw ?? mockAnalysisCore(input);

  try {
    const result = parseAnalyzeResult(raw, input);
    return NextResponse.json(result);
  } catch {
    const result = parseAnalyzeResult(mockAnalysisCore(input), input);
    return NextResponse.json(result);
  }
}
