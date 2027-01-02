// MR-BODY — الضغط التلقائي لصور الواجبات إلى WebP قبل الرفع (Zero-Bloat Storage)
// يعمل بالكامل داخل متصفح الطالب: تصغير الأبعاد + تحويل الصيغة + تقليل الحجم.

export interface CompressedImage {
  blob: Blob;
  mime: string;
  width: number;
  height: number;
  originalBytes: number;
  compressedBytes: number;
  savingsPct: number;
}

const MAX_DIMENSION = 1600;
const TARGET_QUALITY = 0.72;

export async function compressImageToWebP(file: File): Promise<CompressedImage> {
  const originalBytes = file.size;
  const bitmap = await createImageBitmap(file).catch(() => null);

  let width = 0;
  let height = 0;
  let blob: Blob | null = null;
  let mime = "image/webp";

  if (bitmap) {
    width = bitmap.width;
    height = bitmap.height;
    const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(bitmap, 0, 0, w, h);
      blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", TARGET_QUALITY));
      if (!blob) {
        // متصفح لا يدعم WebP — نرجع إلى JPEG كبديل آمن
        mime = "image/jpeg";
        blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", TARGET_QUALITY));
      }
    }
    bitmap.close?.();
  }

  if (!blob) {
    // بديل أخير: استخدام الملف الأصلي كما هو
    blob = file;
    mime = file.type || "image/jpeg";
  }

  const compressedBytes = blob.size;
  const savingsPct = originalBytes > 0 ? Math.max(0, Math.round((1 - compressedBytes / originalBytes) * 100)) : 0;

  return { blob, mime, width, height, originalBytes, compressedBytes, savingsPct };
}

export async function blobToDataUrl(blob: Blob): Promise<string> {
  // يعمل في المتصفح والخادم (Node.js) — arrayBuffer + base64
  const buffer = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < buffer.length; i += chunk) {
    binary += String.fromCharCode(...buffer.subarray(i, i + chunk));
  }
  const base64 =
    typeof btoa === "function"
      ? btoa(binary)
      : Buffer.from(binary, "binary").toString("base64");
  return `data:${blob.type || "image/webp"};base64,${base64}`;
}
