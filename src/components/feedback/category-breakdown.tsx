"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { CategoryScore } from "@/types/feedback";

interface CategoryBreakdownProps {
  categoryScores: CategoryScore[];
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-green-500";
  if (score >= 60) return "text-yellow-500";
  return "text-red-500";
}

export function CategoryBreakdown({ categoryScores }: CategoryBreakdownProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Category Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {categoryScores.map((cs) => (
          <div key={cs.category} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{cs.category}</span>
              <span className={`text-sm font-bold ${getScoreColor(cs.score)}`}>
                {cs.score}/100
              </span>
            </div>
            <Progress value={cs.score} className="h-2" />
            <p className="text-xs text-muted-foreground">{cs.feedback}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
