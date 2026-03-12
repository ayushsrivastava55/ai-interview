"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useInterviewStore } from "@/stores/interview-store";
import { useInterview } from "@/hooks/use-interview";
import { CallControls } from "./call-controls";
import { CallVisualizer } from "./call-visualizer";
import { CallStatus } from "./call-status";
import { TranscriptPanel } from "./transcript-panel";
import { CodeEditorPanel } from "./code-editor-panel";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Bot, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface InterviewRoomProps {
  interviewId: string;
}

export function InterviewRoom({ interviewId }: InterviewRoomProps) {
  const router = useRouter();
  const { setInterview, type, role, level, status, isAiSpeaking } =
    useInterviewStore();
  const { startCall, endCall, timer } = useInterview();
  const [loading, setLoading] = useState(true);
  const [callStarted, setCallStarted] = useState(false);
  const [showEndDialog, setShowEndDialog] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    async function loadInterview() {
      try {
        const res = await fetch(`/api/interview/${interviewId}`);
        if (!res.ok) throw new Error("Failed to load interview");
        const data = await res.json();

        setInterview({
          id: data.id,
          type: data.type,
          role: data.role,
          level: data.level,
          topics: data.topics,
          messages: data.messages,
        });
      } catch (error) {
        console.error("Load interview error:", error);
        router.push("/setup");
      } finally {
        setLoading(false);
      }
    }

    loadInterview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interviewId]);

  const handleStartCall = useCallback(async () => {
    setCallStarted(true);
    await startCall();
  }, [startCall]);

  const handleEndCall = async () => {
    setShowEndDialog(false);
    await endCall();
    router.push(`/feedback/${interviewId}`);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <LoadingSpinner className="h-8 w-8" />
      </div>
    );
  }

  if (status === "completed") {
    router.push(`/feedback/${interviewId}`);
    return null;
  }

  // Pre-call screen — "ready to start"
  if (!callStarted) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-8 bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
            <Bot className="h-12 w-12 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">Interview Ready</h1>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{type}</Badge>
            <span className="text-muted-foreground">{role}</span>
            <Badge variant="outline">{level}</Badge>
          </div>
          <p className="max-w-sm text-center text-sm text-muted-foreground">
            Your AI interviewer is ready. The interview will be conducted as a
            voice call. Make sure your microphone is working.
          </p>
        </div>
        <Button size="lg" className="px-8" onClick={handleStartCall}>
          Start Call
        </Button>
      </div>
    );
  }

  // Active call screen
  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Top bar — minimal info */}
      <div className="flex items-center justify-between px-6 py-3 border-b">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            {type}
          </Badge>
          <span className="text-sm font-medium">{role}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span className="font-mono">{timer.formatted}</span>
        </div>
      </div>

      {/* Main call area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Call center */}
        <div className="flex flex-1 flex-col items-center justify-center gap-8">
          {/* AI Avatar */}
          <div className="flex flex-col items-center gap-6">
            <div
              className={cn(
                "relative flex h-32 w-32 items-center justify-center rounded-full transition-all duration-300",
                isAiSpeaking
                  ? "bg-primary/20 ring-4 ring-primary/40 ring-offset-4 ring-offset-background"
                  : "bg-primary/10"
              )}
            >
              <Bot className="h-16 w-16 text-primary" />
              {isAiSpeaking && (
                <>
                  <div className="absolute inset-0 animate-ping rounded-full bg-primary/10" />
                  <div className="absolute -inset-2 animate-pulse rounded-full border-2 border-primary/20" />
                </>
              )}
            </div>

            <div className="text-center">
              <h2 className="text-lg font-semibold">AI Interviewer</h2>
              <CallStatus />
            </div>
          </div>

          {/* Waveform */}
          <CallVisualizer />

          {/* Controls */}
          <div className="pb-8">
            <CallControls
              onEndCall={() => setShowEndDialog(true)}
              onToggleTranscript={() => setShowTranscript(!showTranscript)}
              showTranscript={showTranscript}
            />
          </div>
        </div>

        {/* Transcript side panel (togglable) */}
        {showTranscript && (
          <div className="w-96 border-l flex flex-col bg-muted/30">
            <div className="border-b px-4 py-3">
              <h3 className="text-sm font-semibold">Transcript</h3>
            </div>
            <TranscriptPanel />
          </div>
        )}

        {/* Code editor for technical interviews */}
        {type === "technical" && (
          <div className="hidden w-[45%] lg:block">
            <CodeEditorPanel />
          </div>
        )}
      </div>

      {/* End Call Dialog */}
      <Dialog open={showEndDialog} onOpenChange={setShowEndDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>End Interview Call?</DialogTitle>
            <DialogDescription>
              This will end the interview and generate your feedback report.
              Duration: {timer.formatted}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEndDialog(false)}>
              Continue
            </Button>
            <Button variant="destructive" onClick={handleEndCall}>
              End Call & Get Feedback
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
