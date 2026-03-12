"use client";

import { Clock } from "lucide-react";

interface InterviewTimerProps {
  formatted: string;
}

export function InterviewTimer({ formatted }: InterviewTimerProps) {
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <Clock className="h-4 w-4" />
      <span className="font-mono">{formatted}</span>
    </div>
  );
}
