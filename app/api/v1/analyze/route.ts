import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { getUserId } from "@/lib/auth";
import { consumeScan, refundScan } from "@/lib/scan-limit";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

// urutan percobaan, pisahkan dengan koma
const MODELS = (
  process.env.GEMINI_MODELS ?? "gemini-3.8-flash,gemini-3.5-flash-lite"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const PROMPT =
  "Identifikasi semua makanan di foto. Untuk tiap item, estimasi porsi (gram) " +
  "dan nilai gizinya. Isi confidence dengan angka 0 sampai 1 (1 = sangat yakin).";

const CONFIG = {
  responseMimeType: "application/json",
  responseSchema: {
    type: Type.OBJECT,
    properties: {
      items: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            grams: { type: Type.NUMBER },
            calories: { type: Type.NUMBER },
            protein_g: { type: Type.NUMBER },
            fat_g: { type: Type.NUMBER },
            carbs_g: { type: Type.NUMBER },
            confidence: { type: Type.NUMBER },
          },
          required: ["name", "grams", "calories", "protein_g", "fat_g"],
        },
      },
    },
    required: ["items"],
  },
};

async function generateWithFallback(imageBase64: string, mimeType: string) {
  let lastError: unknown;

  for (const model of MODELS) {
    try {
      return await ai.models.generateContent({
        model,
        contents: [
          { inlineData: { data: imageBase64, mimeType } },
          { text: PROMPT },
        ],
        config: CONFIG,
      });
    } catch (e: any) {
      lastError = e;
      console.error(`[analyze] ${model} gagal:`, e?.status);
      // hanya lanjut ke model berikutnya untuk error "model tidak ada / kuota / penuh"
      if (![404, 429, 503].includes(e?.status)) throw e;
    }
  }
  throw lastError;
}

export async function POST(req: NextRequest) {
  let userId: string | null = null;
  let takenDate: string | null = null; // tanggal jatah yang diambil, untuk refund

  try {
    userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, status: 401, message: "Unauthorized!" },
        { status: 401 },
      );
    }

    const { imageBase64, mimeType } = await req.json().catch(() => ({}));
    if (!imageBase64 || !mimeType) {
      return NextResponse.json(
        {
          success: false,
          status: 400,
          message: "imageBase64 dan mimeType wajib diisi",
        },
        { status: 400 },
      );
    }

    const gate = await consumeScan(userId);
    if (!gate.ok) {
      const message =
        gate.reason === "USER"
          ? `Batas scan harian (${gate.limit}x) sudah tercapai. Upgrade ke Pro untuk scan tanpa batas, atau catat manual.`
          : "Layanan analisis sedang penuh hari ini. Coba lagi besok, atau catat manual.";
      return NextResponse.json(
        { success: false, status: 402, message },
        { status: 402 },
      );
    }
    takenDate = gate.date; // null untuk Pro tanpa batas → tidak ada yang perlu di-refund

    const result = await generateWithFallback(imageBase64, mimeType);
    const data = JSON.parse(result.text ?? '{"items":[]}');

    return NextResponse.json(
      { success: true, status: 200, message: "Success", data },
      { status: 200 },
    );
  } catch (e: any) {
    // analisis gagal → jatah dikembalikan
    if (userId && takenDate) {
      await refundScan(userId, takenDate).catch((err) =>
        console.error("[refund]", err),
      );
    }

    // semua model kena batas kuota free tier
    if (e?.status === 429) {
      return NextResponse.json(
        {
          success: false,
          status: 402,
          message: "Kuota analisis habis, coba lagi nanti",
        },
        { status: 402 },
      );
    }
    console.error(e);
    return NextResponse.json(
      { success: false, status: 500, message: "Internal server error" },
      { status: 500 },
    );
  }
}
