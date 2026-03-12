"use client";

import { Bot } from "lucide-react";
import { useInterviewStore } from "@/stores/interview-store";
import { cn } from "@/lib/utils";

export function AiAvatar() {
  const { isAiSpeaking, isProcessing } = useInterviewStore();

  return (
    <div className="flex flex-col items-center gap-3 py-6">
      <div
        className={cn(
          "relative flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 transition-all",
          isAiSpeaking && "ring-4 ring-primary/30 ring-offset-2 ring-offset-background",
          isProcessing && "animate-pulse"
        )}
      >
        <Bot className="h-10 w-10 text-primary" />
        {isAiSpeaking && (
          <div className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        {isAiSpeaking
          ? "Speaking..."
          : isProcessing
            ? "Thinking..."
            : "Listening"}
      </p>
    </div>
  );
}
