"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, CheckCircle } from "lucide-react";
import type { JobDescription } from "@/types/job-description";

interface JDCardProps {
  jd: JobDescription;
  selected: boolean;
  onSelect: () => void;
}

export function JDCard({ jd, selected, onSelect }: JDCardProps) {
  return (
    <Card
      className={`cursor-pointer transition-colors ${
        selected ? "border-primary bg-primary/5" : "hover:bg-muted/50"
      }`}
      onClick={onSelect}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-base">{jd.title}</CardTitle>
            <CardDescription className="flex items-center gap-1">
              <Building2 className="h-3 w-3" />
              {jd.company}
            </CardDescription>
          </div>
          {selected && (
            <CheckCircle className="h-5 w-5 shrink-0 text-primary" />
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-2 flex flex-wrap gap-1">
          <Badge variant="outline" className="text-xs">
            {jd.experienceLevel}
          </Badge>
          {jd.requiredSkills.slice(0, 3).map((skill) => (
            <Badge key={skill} variant="secondary" className="text-xs">
              {skill}
            </Badge>
          ))}
          {jd.requiredSkills.length > 3 && (
            <Badge variant="secondary" className="text-xs">
              +{jd.requiredSkills.length - 3}
            </Badge>
          )}
        </div>
        <p className="line-clamp-2 text-xs text-muted-foreground">
          {jd.description}
        </p>
      </CardContent>
    </Card>
  );
}
