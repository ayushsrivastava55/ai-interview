"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy } from "lucide-react";

interface ScoreOverviewProps {
  overallScore: number;
  summary: string;
  interviewType: string;
  role: string;
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-green-500";
  if (score >= 60) return "text-yellow-500";
  return "text-red-500";
}

function getScoreLabel(score: number): string {
  if (score >= 90) return "Excellent";
  if (score >= 80) return "Great";
  if (score >= 70) return "Good";
  if (score >= 60) return "Fair";
  return "Needs Work";
}

export function ScoreOverview({ overallScore, summary, interviewType, role }: ScoreOverviewProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Interview Results
          </CardTitle>
          <div className="flex gap-2">
            <Badge variant="secondary">{interviewType}</Badge>
            <Badge variant="outline">{role}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="flex flex-col items-center">
            <div className={`text-5xl font-bold ${getScoreColor(overallScore)}`}>
              {overallScore}
            </div>
            <div className="text-sm text-muted-foreground">out of 100</div>
            <Badge className="mt-1" variant="secondary">
              {getScoreLabel(overallScore)}
            </Badge>
          </div>
          <div className="flex-1">
            <p className="text-sm leading-relaxed text-muted-foreground">{summary}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
