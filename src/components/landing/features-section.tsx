import { Code, MessageSquare, Timer, Target, Lightbulb, TrendingUp } from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "Behavioral Interviews",
    description: "Practice STAR method responses with AI-generated situational questions tailored to your role.",
  },
  {
    icon: Code,
    title: "Technical Interviews",
    description: "Solve coding problems with a built-in code editor while discussing your approach with the AI.",
  },
  {
    icon: Timer,
    title: "Timed Sessions",
    description: "Practice under realistic time constraints to build confidence and improve pacing.",
  },
  {
    icon: Target,
    title: "Role-Specific Questions",
    description: "Questions tailored to your target role, from frontend to data science and beyond.",
  },
  {
    icon: Lightbulb,
    title: "Instant Feedback",
    description: "Get detailed scores and actionable tips immediately after each interview session.",
  },
  {
    icon: TrendingUp,
    title: "Track Progress",
    description: "Monitor your improvement over time with a dashboard of all your practice sessions.",
  },
];

export function FeaturesSection() {
  return (
    <section className="border-t bg-muted/50 py-24">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight">
            Everything You Need to Prepare
          </h2>
          <p className="text-muted-foreground">
            A comprehensive platform designed to simulate real interview
            experiences and help you improve.
          </p>
        </div>
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <feature.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="mb-1 font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
