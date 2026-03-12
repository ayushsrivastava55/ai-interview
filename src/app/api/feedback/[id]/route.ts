import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { openai, AI_MODEL } from "@/lib/openai";
import { getFeedbackSystemPrompt } from "@/lib/prompts";
import { loadInterviewContexts } from "@/lib/interview-context";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const interview = await prisma.interview.findUnique({
      where: { id },
      include: { messages: { orderBy: { timestamp: "asc" } } },
    });

    if (!interview) {
      return NextResponse.json(
        { error: "Interview not found" },
        { status: 404 }
      );
    }

    // Check if feedback already exists
    const existingFeedback = await prisma.feedback.findUnique({
      where: { interviewId: id },
    });

    if (existingFeedback) {
      return NextResponse.json({
        ...existingFeedback,
        strengths: JSON.parse(existingFeedback.strengths),
        improvements: JSON.parse(existingFeedback.improvements),
        categoryScores: JSON.parse(existingFeedback.categoryScores),
      });
    }

    const transcript = interview.messages
      .map((m) => `${m.role === "assistant" ? "Interviewer" : "Candidate"}: ${m.content}`)
      .join("\n\n");

    const { jdContext, resumeContext } = await loadInterviewContexts(
      interview.jobDescriptionId,
      interview.resumeId
    );
    const systemPrompt = getFeedbackSystemPrompt(interview.type, jdContext, resumeContext);

    const completion = await openai.chat.completions.create({
      model: AI_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Here is the interview transcript:\n\n${transcript}` },
      ],
      max_completion_tokens: 4096,
      response_format: { type: "json_object" },
    });

    const feedbackText = completion.choices[0]?.message?.content || "{}";
    const feedbackData = JSON.parse(feedbackText);

    // Mark interview as completed
    await prisma.interview.update({
      where: { id },
      data: {
        status: "completed",
        completedAt: new Date(),
      },
    });

    const feedback = await prisma.feedback.create({
      data: {
        interviewId: id,
        overallScore: feedbackData.overallScore || 0,
        summary: feedbackData.summary || "",
        strengths: JSON.stringify(feedbackData.strengths || []),
        improvements: JSON.stringify(feedbackData.improvements || []),
        categoryScores: JSON.stringify(feedbackData.categoryScores || []),
        detailedFeedback: feedbackData.detailedFeedback || "",
      },
    });

    return NextResponse.json({
      ...feedback,
      strengths: feedbackData.strengths,
      improvements: feedbackData.improvements,
      categoryScores: feedbackData.categoryScores,
    });
  } catch (error) {
    console.error("Feedback error:", error);
    return NextResponse.json(
      { error: "Failed to generate feedback" },
      { status: 500 }
    );
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const feedback = await prisma.feedback.findUnique({
      where: { interviewId: id },
    });

    if (!feedback) {
      return NextResponse.json(
        { error: "Feedback not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ...feedback,
      strengths: JSON.parse(feedback.strengths),
      improvements: JSON.parse(feedback.improvements),
      categoryScores: JSON.parse(feedback.categoryScores),
    });
  } catch (error) {
    console.error("Get feedback error:", error);
    return NextResponse.json(
      { error: "Failed to get feedback" },
      { status: 500 }
    );
  }
}
