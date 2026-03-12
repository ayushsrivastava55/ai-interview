import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { extractJDData } from "@/lib/extraction";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const jd = await prisma.jobDescription.findUnique({ where: { id } });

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

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const data: Record<string, unknown> = {};

    if (body.title !== undefined) data.title = body.title;
    if (body.company !== undefined) data.company = body.company;
    if (body.description !== undefined) data.description = body.description;
    if (body.requiredSkills !== undefined)
      data.requiredSkills = JSON.stringify(body.requiredSkills);
    if (body.experienceLevel !== undefined)
      data.experienceLevel = body.experienceLevel;
    if (body.isActive !== undefined) data.isActive = body.isActive;

    // Re-extract if description changed
    if (body.description !== undefined) {
      const extractedData = await extractJDData(body.description);
      data.extractedData = JSON.stringify(extractedData);
    }

    const jd = await prisma.jobDescription.update({
      where: { id },
      data,
    });

    return NextResponse.json({
      ...jd,
      requiredSkills: JSON.parse(jd.requiredSkills),
      extractedData: jd.extractedData ? JSON.parse(jd.extractedData) : null,
    });
  } catch (error) {
    console.error("Update JD error:", error);
    return NextResponse.json(
      { error: "Failed to update job description" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.jobDescription.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete JD error:", error);
    return NextResponse.json(
      { error: "Failed to delete job description" },
      { status: 500 }
    );
  }
}
