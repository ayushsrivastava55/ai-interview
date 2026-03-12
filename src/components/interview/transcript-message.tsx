"use client";

import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface TranscriptMessageProps {
  role: "assistant" | "user";
  content: string;
}

export function TranscriptMessage({ role, content }: TranscriptMessageProps) {
  const isAssistant = role === "assistant";

  return (
    <div
      className={cn(
        "flex gap-3 px-4 py-3",
        isAssistant ? "bg-muted/30" : ""
      )}
    >
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          isAssistant ? "bg-primary/10 text-primary" : "bg-secondary text-secondary-foreground"
        )}
      >
        {isAssistant ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
      </div>
      <div className="flex-1 space-y-1">
        <p className="text-xs font-medium text-muted-foreground">
          {isAssistant ? "Interviewer" : "You"}
        </p>
        <p className="text-sm leading-relaxed">
          {content || (
            <span className="inline-flex gap-1">
              <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40 [animation-delay:0ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40 [animation-delay:150ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40 [animation-delay:300ms]" />
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
