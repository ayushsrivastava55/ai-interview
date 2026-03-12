import { NextResponse } from "next/server";
import { textToSpeech } from "@/lib/sarvam";

// REST-based TTS for one-off requests (e.g. initial greeting)
export async function POST(request: Request) {
  try {
    const { text, targetLanguageCode = "en-IN", speaker = "arya" } =
      await request.json();

    if (!text) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 });
    }

    const audio = await textToSpeech(text, targetLanguageCode, speaker);

    if (audio) {
      return NextResponse.json({ audio });
    }

    return NextResponse.json({ error: "TTS produced no audio" }, { status: 500 });
  } catch (error) {
    console.error("TTS error:", error);
    return NextResponse.json(
      { error: "Failed to synthesize speech" },
      { status: 500 }
    );
  }
}
