"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/shared/header";
import { Footer } from "@/components/landing/footer";
import { ScoreOverview } from "@/components/feedback/score-overview";
import { ScoreRadarChart } from "@/components/feedback/radar-chart";
import { CategoryBreakdown } from "@/components/feedback/category-breakdown";
import { ImprovementTips } from "@/components/feedback/improvement-tips";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, RotateCcw } from "lucide-react";
import type { Feedback } from "@/types/feedback";

interface InterviewData {
  type: string;
  role: string;
  level: string;
}

export default function FeedbackPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [interview, setInterview] = useState<InterviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        // Load interview data
        const interviewRes = await fetch(`/api/interview/${id}`);
        if (interviewRes.ok) {
          const data = await interviewRes.json();
          setInterview({ type: data.type, role: data.role, level: data.level });
        }

        // Try to get existing feedback
        const feedbackRes = await fetch(`/api/feedback/${id}`);
        if (feedbackRes.ok) {
          const data = await feedbackRes.json();
          setFeedback(data);
          setLoading(false);
          return;
        }

        // Generate feedback if it doesn't exist
        setGenerating(true);
        const generateRes = await fetch(`/api/feedback/${id}`, {
          method: "POST",
        });
        if (generateRes.ok) {
          const data = await generateRes.json();
          setFeedback(data);
        }
      } catch (error) {
        console.error("Load feedback error:", error);
      } finally {
        setLoading(false);
        setGenerating(false);
      }
    }

    load();
  }, [id]);

  if (loading || generating) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 flex-col items-center justify-center gap-4">
          <LoadingSpinner className="h-8 w-8" />
          <p className="text-muted-foreground">
            {generating ? "Generating your feedback..." : "Loading..."}
          </p>
        </main>
      </div>
    );
  }

  if (!feedback) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 flex-col items-center justify-center gap-4">
          <p className="text-muted-foreground">Failed to load feedback.</p>
          <Button onClick={() => router.push("/dashboard")}>
            Go to Dashboard
          </Button>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-8">
        <div className="container mx-auto max-w-5xl space-y-6 px-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" asChild>
              <Link href="/dashboard">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Dashboard
              </Link>
            </Button>
            <Button asChild>
              <Link href="/setup">
                <RotateCcw className="mr-2 h-4 w-4" />
                New Interview
              </Link>
            </Button>
          </div>

          <ScoreOverview
            overallScore={feedback.overallScore}
            summary={feedback.summary}
            interviewType={interview?.type || ""}
            role={interview?.role || ""}
          />

          <div className="grid gap-6 lg:grid-cols-2">
            <ScoreRadarChart categoryScores={feedback.categoryScores} />
            <CategoryBreakdown categoryScores={feedback.categoryScores} />
          </div>

          <ImprovementTips
            strengths={feedback.strengths}
            improvements={feedback.improvements}
          />

          {feedback.detailedFeedback && (
            <Card>
              <CardHeader>
                <CardTitle>Detailed Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {feedback.detailedFeedback}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
