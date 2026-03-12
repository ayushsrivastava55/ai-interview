"use client";

import { useState, useCallback } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Upload, FileText, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ResumeExtractedData } from "@/types/resume";

interface ResumeUploadProps {
  onUpload: (data: {
    id: string;
    fileName: string;
    extractedData: ResumeExtractedData;
  }) => void;
  onClear: () => void;
  uploadedResume: {
    id: string;
    fileName: string;
    extractedData: ResumeExtractedData;
  } | null;
}

export function ResumeUpload({
  onUpload,
  onClear,
  uploadedResume,
}: ResumeUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = useCallback(
    async (file: File) => {
      if (file.type !== "application/pdf") {
        setError("Only PDF files are supported");
        return;
      }

      setError(null);
      setIsUploading(true);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/resume/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to upload resume");
        }

        onUpload(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
      } finally {
        setIsUploading(false);
      }
    },
    [onUpload]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  if (uploadedResume) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-base">Resume Uploaded</CardTitle>
              <CardDescription className="flex items-center gap-1">
                <FileText className="h-3 w-3" />
                {uploadedResume.fileName}
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onClear}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <ResumePreview data={uploadedResume.extractedData} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Upload Resume</CardTitle>
        <CardDescription>
          Upload your resume (PDF) to personalize the interview
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors ${
            dragActive
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-muted-foreground/50"
          }`}
        >
          {isUploading ? (
            <>
              <Loader2 className="mb-2 h-8 w-8 animate-spin text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Uploading and analyzing...
              </p>
            </>
          ) : (
            <>
              <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
              <p className="mb-1 text-sm font-medium">
                Drop your PDF here or click to browse
              </p>
              <p className="text-xs text-muted-foreground">
                PDF files only, max 10MB
              </p>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleInputChange}
                className="absolute inset-0 cursor-pointer opacity-0"
                style={{ position: "absolute" }}
              />
            </>
          )}
        </div>
        {/* Wrap the input properly */}
        {!isUploading && (
          <label className="relative mt-3 block cursor-pointer">
            <Button variant="outline" className="w-full" asChild>
              <span>Choose File</span>
            </Button>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleInputChange}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>
        )}
        {error && (
          <p className="mt-2 text-sm text-destructive">{error}</p>
        )}
      </CardContent>
    </Card>
  );
}

function ResumePreview({ data }: { data: ResumeExtractedData }) {
  return (
    <div className="space-y-3 text-sm">
      {data.name && (
        <div>
          <span className="font-medium">Name:</span> {data.name}
        </div>
      )}
      {data.summary && (
        <div>
          <span className="font-medium">Summary:</span>{" "}
          <span className="text-muted-foreground">{data.summary}</span>
        </div>
      )}
      {data.skills?.length > 0 && (
        <div>
          <span className="mb-1 block font-medium">Skills:</span>
          <div className="flex flex-wrap gap-1">
            {data.skills.map((skill) => (
              <span
                key={skill}
                className="rounded bg-muted px-1.5 py-0.5 text-xs"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
      {data.experience?.length > 0 && (
        <div>
          <span className="mb-1 block font-medium">Experience:</span>
          {data.experience.slice(0, 3).map((exp, i) => (
            <div key={i} className="text-xs text-muted-foreground">
              {exp.title} at {exp.company} ({exp.duration})
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
