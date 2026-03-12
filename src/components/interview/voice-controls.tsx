"use client";

import { Mic, MicOff, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAudioStore } from "@/stores/audio-store";
import { useInterviewStore } from "@/stores/interview-store";
import { cn } from "@/lib/utils";

interface VoiceControlsProps {
  onMicPress: () => void;
  onMicRelease: () => void;
  onEndInterview: () => void;
}

export function VoiceControls({
  onMicPress,
  onMicRelease,
  onEndInterview,
}: VoiceControlsProps) {
  const { isRecording, isMicEnabled, setIsMicEnabled } = useAudioStore();
  const { isProcessing, isAiSpeaking } = useInterviewStore();

  const canRecord = !isProcessing && !isAiSpeaking && isMicEnabled;

  return (
    <div className="flex items-center justify-center gap-4 border-t bg-background p-4">
      <Button
        variant="outline"
        size="icon"
        onClick={() => setIsMicEnabled(!isMicEnabled)}
        className="h-10 w-10"
      >
        {isMicEnabled ? (
          <Mic className="h-4 w-4" />
        ) : (
          <MicOff className="h-4 w-4 text-destructive" />
        )}
      </Button>

      <Button
        size="lg"
        className={cn(
          "h-16 w-16 rounded-full transition-all",
          isRecording
            ? "bg-destructive hover:bg-destructive/90 scale-110"
            : canRecord
              ? "bg-primary hover:bg-primary/90"
              : "bg-muted text-muted-foreground"
        )}
        disabled={!canRecord && !isRecording}
        onMouseDown={() => {
          if (canRecord) onMicPress();
        }}
        onMouseUp={() => {
          if (isRecording) onMicRelease();
        }}
        onTouchStart={() => {
          if (canRecord) onMicPress();
        }}
        onTouchEnd={() => {
          if (isRecording) onMicRelease();
        }}
      >
        <Mic className={cn("h-6 w-6", isRecording && "animate-pulse")} />
      </Button>

      <Button
        variant="destructive"
        size="icon"
        onClick={onEndInterview}
        className="h-10 w-10"
      >
        <Square className="h-4 w-4" />
      </Button>
    </div>
  );
}
