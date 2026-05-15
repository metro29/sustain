import { NextResponse } from "next/server";
import type { LabelOcrResult } from "@/lib/label-ocr-types";

const MAX_BYTES = 6 * 1024 * 1024;

type Body = {
  imageBase64?: string;
  mimeType?: string;
};

const OCR_PROMPT = `You are reading a photograph of a clothing label, care label, hang tag, or printed garment information.

Tasks:
1) Transcribe every legible line of text exactly as it appears (preserve line order), including symbols spelled out if needed (e.g. "30°C").
2) Extract structured fields when present:
   - brand: fashion brand / trademark (not RN number alone)
   - productType: garment class (e.g. Hoodie, T-shirt, Jeans, Jacket). If only style code, infer best short class or use "Apparel".
   - material: fiber composition (shell/lining/main fabric). Join multiple lines with commas if needed.
   - countryOfOrigin: from phrases like "Made in", "Hecho en", "Fabriqué au", etc.
3) otherLabels: short bullet strings for RN#, CA#, style/SKU, size, care summary lines not already in material.

Return ONLY JSON (no markdown) with keys:
- rawText: string (full transcription, lines separated by newline)
- brand: string or null
- productType: string or null
- material: string or null
- countryOfOrigin: string or null
- otherLabels: array of strings (can be empty)

Do not invent a barcode or URL. If unsure, use null for that field.`;

function parseLabelJson(text: string): LabelOcrResult {
  const raw = JSON.parse(text) as Record<string, unknown>;
  const other = Array.isArray(raw.otherLabels)
    ? (raw.otherLabels as unknown[])
        .map((x) => String(x ?? "").trim())
        .filter(Boolean)
    : [];
  return {
    rawText: String(raw.rawText ?? "").trim(),
    brand: raw.brand == null ? null : String(raw.brand).trim() || null,
    productType:
      raw.productType == null ? null : String(raw.productType).trim() || null,
    material: raw.material == null ? null : String(raw.material).trim() || null,
    countryOfOrigin:
      raw.countryOfOrigin == null
        ? null
        : String(raw.countryOfOrigin).trim() || null,
    otherLabels: other.slice(0, 12),
  };
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const b64 = String(body.imageBase64 ?? "").replace(/\s/g, "");
  if (!b64) {
    return NextResponse.json({ error: "imageBase64 is required." }, { status: 400 });
  }

  const approxBytes = (b64.length * 3) / 4;
  if (approxBytes > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image is too large. Try a smaller photo or lower resolution." },
      { status: 400 },
    );
  }

  let mime = String(body.mimeType ?? "image/jpeg").toLowerCase();
  if (!/^image\/(jpeg|jpg|png|webp)$/i.test(mime)) {
    mime = "image/jpeg";
  }
  if (mime === "image/jpg") mime = "image/jpeg";

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Label OCR is not configured (missing GEMINI_API_KEY)." },
      { status: 503 },
    );
  }

  const model = process.env.GEMINI_MODEL ?? "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            { text: OCR_PROMPT },
            {
              inline_data: {
                mime_type: mime,
                data: b64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.15,
        responseMimeType: "application/json",
      },
    }),
    signal: AbortSignal.timeout(90_000),
  });

  if (!res.ok) {
    const t = await res.text().catch(() => "");
    return NextResponse.json(
      { error: "OCR service returned an error.", detail: t.slice(0, 200) },
      { status: 502 },
    );
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text || typeof text !== "string") {
    return NextResponse.json(
      { error: "No OCR result returned from the model." },
      { status: 502 },
    );
  }

  try {
    const parsed = parseLabelJson(text);
    if (!parsed.rawText && !parsed.brand && !parsed.material) {
      return NextResponse.json(
        {
          error:
            "Could not read text from this image. Try a closer, well-lit photo.",
        },
        { status: 422 },
      );
    }
    return NextResponse.json(parsed);
  } catch {
    return NextResponse.json(
      { error: "Could not parse OCR response. Try again." },
      { status: 502 },
    );
  }
}
