"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SkillTagInput } from "./skill-tag-input";
import { Loader2 } from "lucide-react";
import type { JobDescription } from "@/types/job-description";

interface JDFormProps {
  initialData?: JobDescription;
}

export function JDForm({ initialData }: JDFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [title, setTitle] = useState(initialData?.title || "");
  const [company, setCompany] = useState(initialData?.company || "");
  const [description, setDescription] = useState(
    initialData?.description || ""
  );
  const [requiredSkills, setRequiredSkills] = useState<string[]>(
    initialData?.requiredSkills || []
  );
  const [experienceLevel, setExperienceLevel] = useState(
    initialData?.experienceLevel || "mid"
  );

  const isEditing = !!initialData;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !company || !description || !experienceLevel) return;

    setIsLoading(true);
    try {
      const url = isEditing
        ? `/api/admin/jd/${initialData.id}`
        : "/api/admin/jd";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          company,
          description,
          requiredSkills,
          experienceLevel,
        }),
      });

      if (!res.ok) throw new Error("Failed to save");

      router.push("/admin");
      router.refresh();
    } catch (error) {
      console.error("Save JD error:", error);
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? "Edit" : "Create"} Job Description</CardTitle>
          <CardDescription>
            {isEditing
              ? "Update the job description details"
              : "Fill in the job description details. The description text will be automatically analyzed."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Job Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Senior Frontend Engineer"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="company">Company</Label>
            <Input
              id="company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Acme Corp"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Full Job Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste the full job description here..."
              rows={10}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Required Skills</Label>
            <SkillTagInput
              skills={requiredSkills}
              onChange={setRequiredSkills}
            />
          </div>

          <div className="space-y-2">
            <Label>Experience Level</Label>
            <Select
              value={experienceLevel}
              onValueChange={setExperienceLevel}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="junior">Junior</SelectItem>
                <SelectItem value="mid">Mid-Level</SelectItem>
                <SelectItem value="senior">Senior</SelectItem>
                <SelectItem value="lead">Lead</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin")}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading} className="flex-1">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {isEditing ? "Updating..." : "Creating..."}
            </>
          ) : isEditing ? (
            "Update Job Description"
          ) : (
            "Create Job Description"
          )}
        </Button>
      </div>
    </form>
  );
}
