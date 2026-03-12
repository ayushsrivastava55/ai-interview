"use client";

import { useInterviewStore } from "@/stores/interview-store";
import { useAudioStore } from "@/stores/audio-store";

export function CallStatus() {
  const { isAiSpeaking, isProcessing } = useInterviewStore();
  const { isRecording } = useAudioStore();

  let status = "Listening...";
  let dotColor = "bg-green-500";

  if (isProcessing) {
    status = "AI is thinking...";
    dotColor = "bg-yellow-500";
  } else if (isAiSpeaking) {
    status = "AI is speaking...";
    dotColor = "bg-primary";
  } else if (isRecording) {
    status = "Recording your voice...";
    dotColor = "bg-green-500";
  }

  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <div className={`h-2 w-2 rounded-full ${dotColor} animate-pulse`} />
      <span>{status}</span>
    </div>
  );
}
