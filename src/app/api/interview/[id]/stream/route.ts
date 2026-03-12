import { prisma } from "@/lib/prisma";
import { openai, AI_MODEL } from "@/lib/openai";
import { getInterviewSystemPrompt } from "@/lib/prompts";
import { textToSpeech } from "@/lib/sarvam";
import { loadInterviewContexts } from "@/lib/interview-context";

// Combined endpoint: LLM text + TTS audio in one SSE stream
// Events: { type: "text", data: "..." } | { type: "audio", data: "<base64>" } | { type: "done" }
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
      data: { interviewId: id, role: "user", content },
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

    const messages: {
      role: "system" | "assistant" | "user";
      content: string;
    }[] = [
      { role: "system", content: systemPrompt },
      ...interview.messages.map((m) => ({
        role: m.role as "assistant" | "user",
        content: m.content,
      })),
      { role: "user", content },
    ];

    const llmStream = await openai.chat.completions.create({
      model: AI_MODEL,
      messages,
      stream: true,
      max_completion_tokens: 1024,
    });

    const encoder = new TextEncoder();

    const readable = new ReadableStream({
      async start(controller) {
        let fullResponse = "";
        let sentenceBuffer = "";

        const sendEvent = (type: string, data: string) => {
          try {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ type, data })}\n\n`)
            );
          } catch {
            // Controller may be closed
          }
        };

        // Concurrent TTS with ordered output:
        // Each sentence fires a REST TTS request immediately (concurrent),
        // but a promise chain ensures audio events are sent in order.
        let ttsChain = Promise.resolve();

        const queueSentenceTTS = (sentence: string) => {
          // Start TTS fetch immediately (runs concurrently)
          const audioPromise = textToSpeech(sentence).catch((err) => {
            console.error("[TTS] Error for sentence:", err.message);
            return null;
          });

          // Chain ensures ordered output
          ttsChain = ttsChain.then(async () => {
            const audio = await audioPromise;
            if (audio) {
              sendEvent("audio", audio);
            }
          });
        };

        try {
          // Stream LLM tokens
          for await (const chunk of llmStream) {
            const text = chunk.choices[0]?.delta?.content || "";
            if (!text) continue;

            fullResponse += text;
            sentenceBuffer += text;

            // Send text token to client immediately
            sendEvent("text", text);

            // Detect sentence boundaries → fire TTS request
            const match = sentenceBuffer.match(/^(.*?[.!?]+\s*)/);
            if (match) {
              const sentence = match[1].trim();
              if (sentence.length > 3) {
                queueSentenceTTS(sentence);
              }
              sentenceBuffer = sentenceBuffer.slice(match[0].length);
            }
          }

          // Flush remaining text to TTS
          const remaining = sentenceBuffer.trim();
          if (remaining.length > 3) {
            queueSentenceTTS(remaining);
          }

          // Save the full assistant message (don't block on this)
          prisma.message.create({
            data: {
              interviewId: id,
              role: "assistant",
              content: fullResponse,
            },
          }).catch((err) => console.error("[DB] Save message error:", err));

          // Wait for all TTS to finish, then close
          await ttsChain;
          sendEvent("done", "");
          try {
            controller.close();
          } catch {
            // Already closed
          }
        } catch (error) {
          console.error("Stream error:", error);
          try {
            controller.error(error);
          } catch {
            // Already closed
          }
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
    console.error("Stream error:", error);
    return new Response(JSON.stringify({ error: "Failed" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
