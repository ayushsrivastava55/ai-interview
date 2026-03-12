import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Brain, ArrowRight } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Brain className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold">No interviews yet</h3>
      <p className="max-w-sm text-center text-sm text-muted-foreground">
        Start your first AI-powered interview practice session to see your
        results here.
      </p>
      <Button asChild>
        <Link href="/setup">
          Start Your First Interview
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}
