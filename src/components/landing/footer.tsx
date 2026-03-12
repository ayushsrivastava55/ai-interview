import { Brain } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t py-8">
      <div className="container mx-auto flex flex-col items-center gap-4 px-4 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Brain className="h-4 w-4" />
          <span>InterviewAI</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Built with Next.js, OpenAI, and Sarvam AI
        </p>
      </div>
    </footer>
  );
}
