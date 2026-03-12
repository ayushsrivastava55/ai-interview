import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const interviews = await prisma.interview.findMany({
      orderBy: { startedAt: "desc" },
      include: {
        feedback: { select: { overallScore: true } },
        _count: { select: { messages: true } },
      },
    });

    const result = interviews.map((interview) => ({
      ...interview,
      topics: JSON.parse(interview.topics),
      messageCount: interview._count.messages,
      overallScore: interview.feedback?.overallScore ?? null,
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("List interviews error:", error);
    return NextResponse.json(
      { error: "Failed to list interviews" },
      { status: 500 }
    );
  }
}
