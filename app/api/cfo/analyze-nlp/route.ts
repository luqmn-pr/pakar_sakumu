import { NextResponse } from "next/server";
import { processNLP } from "@/lib/nlp/processor";
import { runCFOEngine, type CFOPayload } from "@/lib/expert-system/cfo-engine";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { totalKas, totalHutang, trendLaba, userText } = body;

    if (
      totalKas === undefined ||
      totalHutang === undefined ||
      trendLaba === undefined ||
      userText === undefined
    ) {
      return NextResponse.json(
        { error: "Missing required fields in payload" },
        { status: 400 }
      );
    }

    // 1. Jalankan NLP Pipeline pada text input
    const nlpResult = processNLP(userText);

    // 2. Gabungkan hasil ekstraksi NLP dengan fakta kuantitatif
    // Jika NLP gagal mengekstrak (unknown), berikan default value atau throw error.
    // Untuk demo UMKM, kita set default aman.
    const kondisiStok = nlpResult.kondisiStok !== "unknown" ? nlpResult.kondisiStok : "slow";
    const rencanaEkspansi = nlpResult.rencanaEkspansi !== "unknown" ? nlpResult.rencanaEkspansi : false;
    const masalahPiutang = nlpResult.masalahPiutang !== "unknown" ? nlpResult.masalahPiutang : false;
    const persainganPasar = nlpResult.persainganPasar !== "unknown" ? nlpResult.persainganPasar : "aman";
    const masalahSDM = nlpResult.masalahSDM !== "unknown" ? nlpResult.masalahSDM : false;

    const payload: CFOPayload = {
      totalKas: Number(totalKas),
      totalHutang: Number(totalHutang),
      trendLaba: trendLaba as "naik" | "turun",
      kondisiStok: kondisiStok,
      rencanaEkspansi: rencanaEkspansi,
      masalahPiutang: masalahPiutang as boolean,
      persainganPasar: persainganPasar as "ketat" | "aman",
      masalahSDM: masalahSDM as boolean
    };

    // 3. Jalankan Expert System Rule Engine (Forward Chaining)
    const diagnosis = runCFOEngine(payload);

    // 4. Return kombinasi data transparansi NLP dan Hasil Diagnosis
    return NextResponse.json(
      {
        success: true,
        nlpDetails: nlpResult,
        diagnosis: diagnosis,
        extractedFacts: {
          kondisiStok,
          rencanaEkspansi,
          masalahPiutang,
          persainganPasar,
          masalahSDM
        }
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("CFO Analysis Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
