"use client";

import { useState, useEffect, use } from "react";
import { JDForm } from "@/components/admin/jd-form";
import { Loader2 } from "lucide-react";
import type { JobDescription } from "@/types/job-description";

export default function EditJDPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [jd, setJd] = useState<JobDescription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/admin/jd/${id}`)
      .then((res) => res.json())
      .then(setJd)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!jd) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        Job description not found.
      </div>
    );
  }

  return <JDForm initialData={jd} />;
}
