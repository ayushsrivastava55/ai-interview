"use client";

import { Mic, MicOff, PhoneOff, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAudioStore } from "@/stores/audio-store";
import { cn } from "@/lib/utils";

interface CallControlsProps {
  onEndCall: () => void;
  onToggleTranscript: () => void;
  showTranscript: boolean;
}

export function CallControls({
  onEndCall,
  onToggleTranscript,
  showTranscript,
}: CallControlsProps) {
  const { isMicEnabled, setIsMicEnabled, isRecording } = useAudioStore();

  return (
    <div className="flex items-center justify-center gap-6">
      {/* Toggle transcript */}
      <Button
        variant="outline"
        size="icon"
        onClick={onToggleTranscript}
        className={cn(
          "h-14 w-14 rounded-full border-2",
          showTranscript && "bg-secondary"
        )}
      >
        <MessageSquare className="h-5 w-5" />
      </Button>

      {/* Mute / Unmute */}
      <Button
        variant="outline"
        size="icon"
        onClick={() => setIsMicEnabled(!isMicEnabled)}
        className={cn(
          "h-14 w-14 rounded-full border-2 transition-colors",
          !isMicEnabled && "bg-destructive/10 border-destructive text-destructive",
          isRecording && isMicEnabled && "border-green-500 text-green-500"
        )}
      >
        {isMicEnabled ? (
          <Mic className="h-5 w-5" />
        ) : (
          <MicOff className="h-5 w-5" />
        )}
      </Button>

      {/* End call */}
      <Button
        size="icon"
        onClick={onEndCall}
        className="h-14 w-14 rounded-full bg-destructive hover:bg-destructive/90"
      >
        <PhoneOff className="h-5 w-5" />
      </Button>
    </div>
  );
}
