import Link from "next/link";
import { ArrowRight, Mic, Brain, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-muted px-4 py-1.5 text-sm text-muted-foreground">
            <Brain className="h-4 w-4" />
            AI-Powered Interview Practice
          </div>
          <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-6xl">
            Ace Your Next Interview with{" "}
            <span className="text-primary">AI Coaching</span>
          </h1>
          <p className="mb-10 text-lg text-muted-foreground sm:text-xl">
            Practice technical and behavioral interviews with a realistic AI
            interviewer. Get instant voice conversations and detailed feedback
            to improve your skills.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" asChild>
              <Link href="/setup">
                Start Practicing
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/dashboard">View Dashboard</Link>
            </Button>
          </div>
        </div>

        <div className="mx-auto mt-16 grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="flex flex-col items-center gap-3 rounded-lg border bg-card p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Mic className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold">Voice Conversations</h3>
            <p className="text-sm text-muted-foreground">
              Natural voice-based interviews just like the real thing
            </p>
          </div>
          <div className="flex flex-col items-center gap-3 rounded-lg border bg-card p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Brain className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold">Smart AI Interviewer</h3>
            <p className="text-sm text-muted-foreground">
              Adaptive questions based on your role and experience level
            </p>
          </div>
          <div className="flex flex-col items-center gap-3 rounded-lg border bg-card p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold">Detailed Feedback</h3>
            <p className="text-sm text-muted-foreground">
              Scores, strengths, and actionable improvement tips
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
