"use client";

import { useCallback, useRef, useEffect } from "react";
import { useInterviewStore } from "@/stores/interview-store";
import { useAudioStore } from "@/stores/audio-store";
import { useSpeechRecognition } from "./use-speech-recognition";
import { useTimer } from "./use-timer";

export function useInterview() {
  const {
    interviewId,
    messages,
    isProcessing,
    isAiSpeaking,
    addMessage,
    updateLastAssistantMessage,
    setIsProcessing,
    setIsAiSpeaking,
    setStatus,
  } = useInterviewStore();

  const { isMicEnabled } = useAudioStore();
  const { startListening, stopListening, cleanup } = useSpeechRecognition();
  const timer = useTimer();
  const isCallActiveRef = useRef(false);
  const processingRef = useRef(false);
  const audioQueueRef = useRef<string[]>([]);
  const isPlayingAudioRef = useRef(false);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  // Sequential audio player
  const playNextAudio = useCallback(() => {
    if (audioQueueRef.current.length === 0) {
      isPlayingAudioRef.current = false;
      setIsAiSpeaking(false);
      return;
    }

    isPlayingAudioRef.current = true;
    setIsAiSpeaking(true);

    const base64 = audioQueueRef.current.shift()!;
    const audio = new Audio(`data:audio/mp3;base64,${base64}`);
    currentAudioRef.current = audio;

    audio.onended = () => {
      currentAudioRef.current = null;
      playNextAudio();
    };
    audio.onerror = () => {
      currentAudioRef.current = null;
      playNextAudio();
    };
    audio.play().catch(() => {
      currentAudioRef.current = null;
      playNextAudio();
    });
  }, [setIsAiSpeaking]);

  const enqueueAudio = useCallback(
    (base64: string) => {
      audioQueueRef.current.push(base64);
      if (!isPlayingAudioRef.current) {
        playNextAudio();
      }
    },
    [playNextAudio]
  );

  const clearAudio = useCallback(() => {
    audioQueueRef.current = [];
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    isPlayingAudioRef.current = false;
    setIsAiSpeaking(false);
  }, [setIsAiSpeaking]);

  // Send message using the combined stream endpoint (text + audio in one SSE)
  const sendMessage = useCallback(
    async (content: string) => {
      if (!interviewId || !content.trim() || processingRef.current) return;
      processingRef.current = true;

      addMessage({
        id: Date.now().toString(),
        interviewId,
        role: "user",
        content,
        timestamp: new Date().toISOString(),
      });

      setIsProcessing(true);

      // Placeholder for AI response
      addMessage({
        id: (Date.now() + 1).toString(),
        interviewId,
        role: "assistant",
        content: "",
        timestamp: new Date().toISOString(),
      });

      try {
        const response = await fetch(
          `/api/interview/${interviewId}/stream`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content }),
          }
        );

        if (!response.ok) throw new Error("Failed to send message");

        const reader = response.body?.getReader();
        if (!reader) throw new Error("No response body");

        const decoder = new TextDecoder();
        let fullText = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;

            try {
              const parsed = JSON.parse(line.slice(6));

              if (parsed.type === "text") {
                fullText += parsed.data;
                updateLastAssistantMessage(fullText);
              } else if (parsed.type === "audio") {
                enqueueAudio(parsed.data);
              } else if (parsed.type === "done") {
                break;
              }
            } catch {
              // Incomplete JSON chunk
            }
          }
        }
      } catch (error) {
        console.error("Send message error:", error);
      } finally {
        setIsProcessing(false);
        processingRef.current = false;
      }
    },
    [
      interviewId,
      addMessage,
      updateLastAssistantMessage,
      setIsProcessing,
      enqueueAudio,
    ]
  );

  // Auto-restart listening when AI finishes speaking
  useEffect(() => {
    if (
      isCallActiveRef.current &&
      !isAiSpeaking &&
      !isProcessing &&
      isMicEnabled
    ) {
      const timeout = setTimeout(() => {
        if (isCallActiveRef.current && !processingRef.current) {
          startListening((transcript) => {
            sendMessage(transcript);
          });
        }
      }, 200); // reduced from 300ms
      return () => clearTimeout(timeout);
    }

    if (isAiSpeaking || isProcessing) {
      stopListening();
    }
  }, [isAiSpeaking, isProcessing, isMicEnabled, startListening, stopListening, sendMessage]);

  const startCall = useCallback(async () => {
    isCallActiveRef.current = true;
    timer.start();

    // Play initial AI greeting via TTS
    const firstMessage = messages.find((m) => m.role === "assistant");
    if (firstMessage?.content) {
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: firstMessage.content }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.audio) enqueueAudio(data.audio);
        }
      } catch {
        // Greeting TTS failed — not critical
      }
    }
  }, [timer, messages, enqueueAudio]);

  const endCall = useCallback(async () => {
    isCallActiveRef.current = false;
    cleanup(); // full teardown of mic stream + AudioContext
    clearAudio();
    timer.stop();

    if (!interviewId) return;

    try {
      await fetch(`/api/interview/${interviewId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "completed",
          completedAt: new Date().toISOString(),
          durationSeconds: timer.seconds,
        }),
      });
      setStatus("completed");
    } catch (error) {
      console.error("End call error:", error);
    }
  }, [interviewId, cleanup, clearAudio, timer, setStatus]);

  return {
    messages,
    isProcessing,
    timer,
    sendMessage,
    startCall,
    endCall,
  };
}
