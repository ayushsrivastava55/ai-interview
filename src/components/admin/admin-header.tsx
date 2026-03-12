"use client";

import Link from "next/link";
import { Brain, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export function AdminHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Brain className="h-6 w-6 text-primary" />
            <span>InterviewAI</span>
          </Link>
          <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
            Admin
          </span>
        </div>
        <nav className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/admin">All JDs</Link>
          </Button>
          <Button asChild>
            <Link href="/admin/jd/new">
              <Plus className="mr-1 h-4 w-4" />
              New JD
            </Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/setup">Back to App</Link>
          </Button>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
