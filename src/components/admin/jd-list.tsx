"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, Eye, EyeOff, Loader2, Plus } from "lucide-react";
import type { JobDescription } from "@/types/job-description";

export function JDList() {
  const [jds, setJds] = useState<JobDescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

  const fetchJDs = async () => {
    try {
      const res = await fetch("/api/admin/jd");
      if (res.ok) {
        setJds(await res.json());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJDs();
  }, []);

  const toggleActive = async (jd: JobDescription) => {
    setActionId(jd.id);
    try {
      await fetch(`/api/admin/jd/${jd.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !jd.isActive }),
      });
      await fetchJDs();
    } finally {
      setActionId(null);
    }
  };

  const deleteJD = async (id: string) => {
    if (!confirm("Are you sure you want to delete this job description?"))
      return;
    setActionId(id);
    try {
      await fetch(`/api/admin/jd/${id}`, { method: "DELETE" });
      await fetchJDs();
    } finally {
      setActionId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (jds.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <p className="mb-4 text-muted-foreground">
            No job descriptions yet.
          </p>
          <Button asChild>
            <Link href="/admin/jd/new">
              <Plus className="mr-1 h-4 w-4" />
              Create First JD
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {jds.map((jd) => (
        <Card key={jd.id}>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-lg">{jd.title}</CardTitle>
                <CardDescription>{jd.company}</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={jd.isActive ? "default" : "secondary"}>
                  {jd.isActive ? "Active" : "Inactive"}
                </Badge>
                <Badge variant="outline">{jd.experienceLevel}</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {jd.requiredSkills.map((skill) => (
                <Badge key={skill} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
            </div>
            <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">
              {jd.description}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => toggleActive(jd)}
                disabled={actionId === jd.id}
              >
                {actionId === jd.id ? (
                  <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                ) : jd.isActive ? (
                  <EyeOff className="mr-1 h-3 w-3" />
                ) : (
                  <Eye className="mr-1 h-3 w-3" />
                )}
                {jd.isActive ? "Deactivate" : "Activate"}
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/admin/jd/${jd.id}/edit`}>
                  <Pencil className="mr-1 h-3 w-3" />
                  Edit
                </Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => deleteJD(jd.id)}
                disabled={actionId === jd.id}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="mr-1 h-3 w-3" />
                Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
