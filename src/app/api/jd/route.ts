import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const jds = await prisma.jobDescription.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        company: true,
        description: true,
        requiredSkills: true,
        experienceLevel: true,
        extractedData: true,
      },
    });

    return NextResponse.json(
      jds.map((jd) => ({
        ...jd,
        requiredSkills: JSON.parse(jd.requiredSkills),
        extractedData: jd.extractedData ? JSON.parse(jd.extractedData) : null,
      }))
    );
  } catch (error) {
    console.error("List active JDs error:", error);
    return NextResponse.json(
      { error: "Failed to list job descriptions" },
      { status: 500 }
    );
  }
}
