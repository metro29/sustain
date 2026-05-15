/**
 * Resize and compress an image in-browser for OCR upload (keeps payload reasonable).
 */
export async function fileToResizedJpegBase64(
  file: File,
  opts?: { maxEdge?: number; quality?: number },
): Promise<{ base64: string; mimeType: "image/jpeg" }> {
  const maxEdge = opts?.maxEdge ?? 1600;
  const quality = opts?.quality ?? 0.82;

  const bitmap = await createImageBitmap(file);
  try {
    let { width, height } = bitmap;
    const scale = Math.min(1, maxEdge / Math.max(width, height));
    width = Math.round(width * scale);
    height = Math.round(height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas is not available in this browser.");
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    const comma = dataUrl.indexOf(",");
    if (comma < 0) throw new Error("Could not read image data.");
    const base64 = dataUrl.slice(comma + 1);
    return { base64, mimeType: "image/jpeg" };
  } finally {
    bitmap.close();
  }
}
