"use client";

import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TranscriptMessage } from "./transcript-message";
import { useInterviewStore } from "@/stores/interview-store";

export function TranscriptPanel() {
  const messages = useInterviewStore((s) => s.messages);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <ScrollArea className="flex-1" ref={scrollRef}>
      <div className="divide-y">
        {messages.map((message) => (
          <TranscriptMessage
            key={message.id}
            role={message.role as "assistant" | "user"}
            content={message.content}
          />
        ))}
      </div>
    </ScrollArea>
  );
}
