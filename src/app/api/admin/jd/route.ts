import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { extractJDData } from "@/lib/extraction";

export async function GET() {
  try {
    const jds = await prisma.jobDescription.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      jds.map((jd) => ({
        ...jd,
        requiredSkills: JSON.parse(jd.requiredSkills),
        extractedData: jd.extractedData ? JSON.parse(jd.extractedData) : null,
      }))
    );
  } catch (error) {
    console.error("List JDs error:", error);
    return NextResponse.json(
      { error: "Failed to list job descriptions" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { title, company, description, requiredSkills, experienceLevel } =
      await request.json();

    if (!title || !company || !description || !experienceLevel) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const extractedData = await extractJDData(description);

    const jd = await prisma.jobDescription.create({
      data: {
        title,
        company,
        description,
        requiredSkills: JSON.stringify(requiredSkills || []),
        experienceLevel,
        extractedData: JSON.stringify(extractedData),
      },
    });

    return NextResponse.json({
      ...jd,
      requiredSkills: JSON.parse(jd.requiredSkills),
      extractedData,
    });
  } catch (error) {
    console.error("Create JD error:", error);
    return NextResponse.json(
      { error: "Failed to create job description" },
      { status: 500 }
    );
  }
}
