"use client";

import { Brain } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { InterviewTimer } from "./interview-timer";
import { useInterviewStore } from "@/stores/interview-store";

interface InterviewHeaderProps {
  formatted: string;
}

export function InterviewHeader({ formatted }: InterviewHeaderProps) {
  const { type, role, level } = useInterviewStore();

  return (
    <div className="flex items-center justify-between border-b bg-background px-4 py-3">
      <div className="flex items-center gap-3">
        <Brain className="h-5 w-5 text-primary" />
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{type}</Badge>
          <span className="text-sm font-medium">{role}</span>
          <Badge variant="outline">{level}</Badge>
        </div>
      </div>
      <InterviewTimer formatted={formatted} />
    </div>
  );
}
