import { Settings, Mic, BarChart3 } from "lucide-react";

const steps = [
  {
    icon: Settings,
    step: "1",
    title: "Configure Your Interview",
    description: "Choose your interview type, target role, experience level, and topics you want to practice.",
  },
  {
    icon: Mic,
    step: "2",
    title: "Start the Conversation",
    description: "Talk naturally with the AI interviewer using your microphone. It responds with voice too.",
  },
  {
    icon: BarChart3,
    step: "3",
    title: "Get Detailed Feedback",
    description: "Receive scores across multiple categories with specific tips on what to improve.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight">
            How It Works
          </h2>
          <p className="text-muted-foreground">
            Three simple steps to start improving your interview skills today.
          </p>
        </div>
        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-8 sm:grid-cols-3">
          {steps.map((step) => (
            <div key={step.step} className="relative flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-primary bg-primary/10">
                <step.icon className="h-7 w-7 text-primary" />
              </div>
              <div className="mb-2 text-sm font-medium text-primary">
                Step {step.step}
              </div>
              <h3 className="mb-2 font-semibold">{step.title}</h3>
              <p className="text-sm text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
