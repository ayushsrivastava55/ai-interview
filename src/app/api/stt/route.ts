import { NextResponse } from "next/server";
import { speechToText } from "@/lib/sarvam";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio") as Blob;

    if (!audioFile) {
      return NextResponse.json(
        { error: "No audio file provided" },
        { status: 400 }
      );
    }

    const result = await speechToText(audioFile);

    return NextResponse.json({
      transcript: result.transcript,
      languageCode: result.languageCode,
    });
  } catch (error) {
    console.error("STT error:", error);
    return NextResponse.json(
      { error: "Failed to transcribe audio" },
      { status: 500 }
    );
  }
}
