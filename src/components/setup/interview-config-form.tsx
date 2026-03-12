"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, Code, MessageSquare, Loader2, Briefcase } from "lucide-react";
import { INTERVIEW_TYPES, ROLES, LEVELS, TECHNICAL_TOPICS, BEHAVIORAL_TOPICS } from "@/lib/constants";
import { JDCard } from "./jd-card";
import { ResumeUpload } from "./resume-upload";
import type { InterviewType, InterviewLevel } from "@/types/interview";
import type { JobDescription } from "@/types/job-description";
import type { ResumeExtractedData } from "@/types/resume";

export function InterviewConfigForm() {
  const router = useRouter();
  const [type, setType] = useState<InterviewType>("technical");
  const [role, setRole] = useState("");
  const [level, setLevel] = useState<InterviewLevel>("mid");
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Job-based interview state
  const [jds, setJds] = useState<JobDescription[]>([]);
  const [jdsLoading, setJdsLoading] = useState(false);
  const [selectedJD, setSelectedJD] = useState<JobDescription | null>(null);
  const [uploadedResume, setUploadedResume] = useState<{
    id: string;
    fileName: string;
    extractedData: ResumeExtractedData;
  } | null>(null);

  const topics = type === "technical" ? TECHNICAL_TOPICS : BEHAVIORAL_TOPICS;

  useEffect(() => {
    setJdsLoading(true);
    fetch("/api/jd")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setJds(data);
      })
      .catch(() => {})
      .finally(() => setJdsLoading(false));
  }, []);

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic)
        ? prev.filter((t) => t !== topic)
        : [...prev, topic]
    );
  };

  const handleCustomSubmit = async () => {
    if (!role || selectedTopics.length === 0) return;

    setIsLoading(true);
    try {
      const res = await fetch("/api/interview/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, role, level, topics: selectedTopics }),
      });

      if (!res.ok) throw new Error("Failed to create interview");

      const data = await res.json();
      router.push(`/interview/${data.id}`);
    } catch {
      setIsLoading(false);
    }
  };

  const handleJDSubmit = async () => {
    if (!selectedJD) return;

    setIsLoading(true);
    try {
      const jdSkills = selectedJD.requiredSkills;
      const inferredType: InterviewType = "technical";
      const inferredRole = selectedJD.title;
      const inferredLevel = selectedJD.experienceLevel as InterviewLevel;
      const inferredTopics = jdSkills.length > 0 ? jdSkills : ["General"];

      const res = await fetch("/api/interview/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: inferredType,
          role: inferredRole,
          level: inferredLevel,
          topics: inferredTopics,
          jobDescriptionId: selectedJD.id,
          resumeId: uploadedResume?.id,
        }),
      });

      if (!res.ok) throw new Error("Failed to create interview");

      const data = await res.json();
      router.push(`/interview/${data.id}`);
    } catch {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Tabs defaultValue="custom" className="space-y-6">
        <TabsList className="w-full">
          <TabsTrigger value="custom" className="flex-1">
            Custom Interview
          </TabsTrigger>
          <TabsTrigger value="jd" className="flex-1">
            <Briefcase className="mr-1 h-4 w-4" />
            Job-Based Interview
          </TabsTrigger>
        </TabsList>

        {/* Custom Interview Tab */}
        <TabsContent value="custom" className="space-y-6">
          {/* Interview Type */}
          <Card>
            <CardHeader>
              <CardTitle>Interview Type</CardTitle>
              <CardDescription>Choose the type of interview you want to practice</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {INTERVIEW_TYPES.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => {
                      setType(t.value as InterviewType);
                      setSelectedTopics([]);
                    }}
                    className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
                      type === t.value
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    {t.value === "technical" ? (
                      <Code className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    ) : (
                      <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    )}
                    <div>
                      <div className="font-medium">{t.label}</div>
                      <div className="text-sm text-muted-foreground">{t.description}</div>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Role & Level */}
          <Card>
            <CardHeader>
              <CardTitle>Role & Experience</CardTitle>
              <CardDescription>Select your target role and experience level</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Target Role</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Experience Level</Label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {LEVELS.map((l) => (
                    <button
                      key={l.value}
                      onClick={() => setLevel(l.value as InterviewLevel)}
                      className={`rounded-lg border p-3 text-center transition-colors ${
                        level === l.value
                          ? "border-primary bg-primary/5"
                          : "hover:bg-muted/50"
                      }`}
                    >
                      <div className="text-sm font-medium">{l.label}</div>
                      <div className="text-xs text-muted-foreground">{l.description}</div>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Topics */}
          <Card>
            <CardHeader>
              <CardTitle>Topics</CardTitle>
              <CardDescription>Select the topics you want to focus on (at least 1)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {topics.map((topic) => (
                  <Badge
                    key={topic}
                    variant={selectedTopics.includes(topic) ? "default" : "outline"}
                    className="cursor-pointer text-sm"
                    onClick={() => toggleTopic(topic)}
                  >
                    {topic}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
          <Button
            size="lg"
            className="w-full"
            disabled={!role || selectedTopics.length === 0 || isLoading}
            onClick={handleCustomSubmit}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Interview...
              </>
            ) : (
              <>
                Start Interview
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </TabsContent>

        {/* Job-Based Interview Tab */}
        <TabsContent value="jd" className="space-y-6">
          {/* Select JD */}
          <Card>
            <CardHeader>
              <CardTitle>Select a Job Description</CardTitle>
              <CardDescription>
                Choose a job to practice interviewing for
              </CardDescription>
            </CardHeader>
            <CardContent>
              {jdsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : jds.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No job descriptions available. Ask an admin to create one.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {jds.map((jd) => (
                    <JDCard
                      key={jd.id}
                      jd={jd}
                      selected={selectedJD?.id === jd.id}
                      onSelect={() =>
                        setSelectedJD(selectedJD?.id === jd.id ? null : jd)
                      }
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Resume Upload */}
          <ResumeUpload
            onUpload={setUploadedResume}
            onClear={() => setUploadedResume(null)}
            uploadedResume={uploadedResume}
          />

          {/* Submit */}
          <Button
            size="lg"
            className="w-full"
            disabled={!selectedJD || isLoading}
            onClick={handleJDSubmit}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Interview...
              </>
            ) : (
              <>
                Start Interview
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}
