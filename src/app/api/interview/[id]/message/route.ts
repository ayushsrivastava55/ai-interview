import { prisma } from "@/lib/prisma";
import { openai, AI_MODEL } from "@/lib/openai";
import { getInterviewSystemPrompt } from "@/lib/prompts";
import { loadInterviewContexts } from "@/lib/interview-context";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { content } = await request.json();

    if (!content) {
      return new Response(JSON.stringify({ error: "Missing content" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const interview = await prisma.interview.findUnique({
      where: { id },
      include: { messages: { orderBy: { timestamp: "asc" } } },
    });

    if (!interview) {
      return new Response(JSON.stringify({ error: "Interview not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Save user message
    await prisma.message.create({
      data: {
        interviewId: id,
        role: "user",
        content,
      },
    });

    const topics = JSON.parse(interview.topics);
    const { jdContext, resumeContext } = await loadInterviewContexts(
      interview.jobDescriptionId,
      interview.resumeId
    );
    const systemPrompt = getInterviewSystemPrompt(
      interview.type,
      interview.role,
      interview.level,
      topics,
      jdContext,
      resumeContext
    );

    const messages: { role: "system" | "assistant" | "user"; content: string }[] = [
      { role: "system", content: systemPrompt },
      ...interview.messages.map((m) => ({
        role: m.role as "assistant" | "user",
        content: m.content,
      })),
      { role: "user" as const, content },
    ];

    const stream = await openai.chat.completions.create({
      model: AI_MODEL,
      messages,
      stream: true,
      max_completion_tokens: 1024,
    });

    const encoder = new TextEncoder();
    let fullResponse = "";

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const text = chunk.choices[0]?.delta?.content || "";
            if (text) {
              fullResponse += text;
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ text })}\n\n`)
              );
            }
          }

          // Save complete assistant message
          await prisma.message.create({
            data: {
              interviewId: id,
              role: "assistant",
              content: fullResponse,
            },
          });

          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`)
          );
          controller.close();
        } catch (error) {
          console.error("Stream error:", error);
          controller.error(error);
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Message error:", error);
    return new Response(JSON.stringify({ error: "Failed to process message" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
