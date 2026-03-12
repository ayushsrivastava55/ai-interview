import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { extractTextFromPDF } from "@/lib/pdf";
import { extractResumeData } from "@/lib/extraction";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF files are supported" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const rawText = await extractTextFromPDF(buffer);
    const extractedData = await extractResumeData(rawText);

    const resume = await prisma.resume.create({
      data: {
        fileName: file.name,
        rawText,
        extractedData: JSON.stringify(extractedData),
      },
    });

    return NextResponse.json({
      id: resume.id,
      fileName: resume.fileName,
      extractedData,
    });
  } catch (error) {
    console.error("Resume upload error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to process resume";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
