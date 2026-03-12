import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { openai, AI_MODEL } from "@/lib/openai";
import { getInterviewSystemPrompt } from "@/lib/prompts";
import { loadInterviewContexts } from "@/lib/interview-context";

export async function POST(request: Request) {
  try {
    const { type, role, level, topics, jobDescriptionId, resumeId } = await request.json();

    if (!type || !role || !level || !topics?.length) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    console.log("[Create] Creating interview in DB...");
    const interview = await prisma.interview.create({
      data: {
        type,
        role,
        level,
        topics: JSON.stringify(topics),
        status: "in_progress",
        jobDescriptionId: jobDescriptionId || null,
        resumeId: resumeId || null,
      },
    });
    console.log("[Create] Interview created:", interview.id);

    const { jdContext, resumeContext } = await loadInterviewContexts(jobDescriptionId, resumeId);

    const systemPrompt = getInterviewSystemPrompt(type, role, level, topics, jdContext, resumeContext);

    console.log("[Create] Calling OpenAI...");
    const completion = await openai.chat.completions.create({
      model: AI_MODEL,
      messages: [{ role: "system", content: systemPrompt }],
      max_completion_tokens: 1024,
    });
    console.log("[Create] OpenAI response received");

    const firstMessage = completion.choices[0]?.message?.content || "Hello! Let's begin the interview.";

    console.log("[Create] Saving first message...");
    await prisma.message.create({
      data: {
        interviewId: interview.id,
        role: "assistant",
        content: firstMessage,
      },
    });
    console.log("[Create] Done");

    return NextResponse.json({
      id: interview.id,
      firstMessage,
    });
  } catch (error) {
    console.error("Create interview error:", error instanceof Error ? error.message : error);
    console.error("Error stack:", error instanceof Error ? error.stack : "no stack");
    return NextResponse.json(
      { error: "Failed to create interview" },
      { status: 500 }
    );
  }
}
