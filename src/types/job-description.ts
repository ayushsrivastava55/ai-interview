export interface JobDescription {
  id: string;
  title: string;
  company: string;
  description: string;
  requiredSkills: string[];
  experienceLevel: string;
  extractedData: JDExtractedData | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface JDExtractedData {
  roleSummary: string;
  keyResponsibilities: string[];
  requiredQualifications: string[];
  techStack: string[];
}

export interface CreateJDInput {
  title: string;
  company: string;
  description: string;
  requiredSkills: string[];
  experienceLevel: string;
}
