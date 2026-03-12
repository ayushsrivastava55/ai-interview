"use client";

import { useAudioStore } from "@/stores/audio-store";
import { useInterviewStore } from "@/stores/interview-store";

export function CallVisualizer() {
  const { audioLevel, isRecording } = useAudioStore();
  const { isAiSpeaking } = useInterviewStore();

  const bars = 5;
  const isActive = isRecording || isAiSpeaking;

  return (
    <div className="flex items-center justify-center gap-1.5 h-12">
      {Array.from({ length: bars }).map((_, i) => {
        const delay = i * 0.1;
        const baseHeight = isActive ? 12 : 4;
        const dynamicHeight = isActive
          ? Math.max(8, Math.min(48, audioLevel * 200 + Math.sin(Date.now() / 200 + i) * 12))
          : baseHeight;

        return (
          <div
            key={i}
            className="w-1.5 rounded-full transition-all duration-150"
            style={{
              height: `${dynamicHeight}px`,
              backgroundColor: isAiSpeaking
                ? "hsl(var(--primary))"
                : isRecording
                  ? "hsl(142 76% 36%)"
                  : "hsl(var(--muted-foreground))",
              transitionDelay: `${delay}s`,
            }}
          />
        );
      })}
    </div>
  );
}
