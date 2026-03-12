"use client";

import { Card, CardContent } from "@/components/ui/card";
import { BarChart3, Clock, Target, TrendingUp } from "lucide-react";

interface StatsOverviewProps {
  totalInterviews: number;
  averageScore: number;
  totalDuration: number;
  completedCount: number;
}

export function StatsOverview({
  totalInterviews,
  averageScore,
  totalDuration,
  completedCount,
}: StatsOverviewProps) {
  const hours = Math.floor(totalDuration / 3600);
  const minutes = Math.floor((totalDuration % 3600) / 60);

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Card>
        <CardContent className="flex items-center gap-3 pt-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <BarChart3 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-2xl font-bold">{totalInterviews}</p>
            <p className="text-xs text-muted-foreground">Total Interviews</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex items-center gap-3 pt-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
            <Target className="h-5 w-5 text-green-500" />
          </div>
          <div>
            <p className="text-2xl font-bold">
              {averageScore > 0 ? Math.round(averageScore) : "—"}
            </p>
            <p className="text-xs text-muted-foreground">Average Score</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex items-center gap-3 pt-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
            <Clock className="h-5 w-5 text-blue-500" />
          </div>
          <div>
            <p className="text-2xl font-bold">
              {hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`}
            </p>
            <p className="text-xs text-muted-foreground">Practice Time</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex items-center gap-3 pt-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-500/10">
            <TrendingUp className="h-5 w-5 text-yellow-500" />
          </div>
          <div>
            <p className="text-2xl font-bold">{completedCount}</p>
            <p className="text-xs text-muted-foreground">Completed</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
