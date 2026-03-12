import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const jd = await prisma.jobDescription.findFirst({
      where: { id, isActive: true },
    });

    if (!jd) {
      return NextResponse.json(
        { error: "Job description not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ...jd,
      requiredSkills: JSON.parse(jd.requiredSkills),
      extractedData: jd.extractedData ? JSON.parse(jd.extractedData) : null,
    });
  } catch (error) {
    console.error("Get JD error:", error);
    return NextResponse.json(
      { error: "Failed to get job description" },
      { status: 500 }
    );
  }
}
