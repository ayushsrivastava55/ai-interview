"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/shared/header";
import { Footer } from "@/components/landing/footer";
import { StatsOverview } from "@/components/dashboard/stats-overview";
import { InterviewCard } from "@/components/dashboard/interview-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { LoadingSpinner } from "@/components/shared/loading-spinner";

interface InterviewItem {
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

export default function DashboardPage() {
  const [interviews, setInterviews] = useState<InterviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/interview/list");
        if (res.ok) {
          const data = await res.json();
          setInterviews(data);
        }
      } catch (error) {
        console.error("Load interviews error:", error);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const completedInterviews = interviews.filter((i) => i.status === "completed");
  const scores = completedInterviews
    .map((i) => i.overallScore)
    .filter((s): s is number => s !== null);
  const averageScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  const totalDuration = interviews.reduce((acc, i) => acc + (i.durationSeconds || 0), 0);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-8">
        <div className="container mx-auto max-w-4xl space-y-6 px-4">
          <h1 className="text-3xl font-bold">Dashboard</h1>

          {loading ? (
            <div className="flex justify-center py-16">
              <LoadingSpinner className="h-8 w-8" />
            </div>
          ) : interviews.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <StatsOverview
                totalInterviews={interviews.length}
                averageScore={averageScore}
                totalDuration={totalDuration}
                completedCount={completedInterviews.length}
              />

              <div className="space-y-3">
                <h2 className="text-lg font-semibold">Interview History</h2>
                {interviews.map((interview) => (
                  <InterviewCard key={interview.id} {...interview} />
                ))}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
