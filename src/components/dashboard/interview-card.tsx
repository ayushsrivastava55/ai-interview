"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, MessageSquare, ArrowRight } from "lucide-react";

interface InterviewCardProps {
  id: string;
  type: string;
  role: string;
  level: string;
  status: string;
  startedAt: string;
  durationSeconds: number | null;
  messageCount: number;
  overallScore: number | null;
}

export function InterviewCard({
  id,
  type,
  role,
  level,
  status,
  startedAt,
  durationSeconds,
  messageCount,
  overallScore,
}: InterviewCardProps) {
  const date = new Date(startedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const duration = durationSeconds
    ? `${Math.floor(durationSeconds / 60)}m ${durationSeconds % 60}s`
    : "—";

  const isCompleted = status === "completed";

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="flex items-center justify-between p-4">
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-medium">{role}</span>
            <Badge variant="secondary" className="text-xs">
              {type}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {level}
            </Badge>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>{date}</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {duration}
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {messageCount} messages
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {overallScore !== null && (
            <div className="text-right">
              <div className="text-lg font-bold">{overallScore}</div>
              <div className="text-xs text-muted-foreground">Score</div>
            </div>
          )}
          <Button variant="ghost" size="icon" asChild>
            <Link href={isCompleted ? `/feedback/${id}` : `/interview/${id}`}>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
