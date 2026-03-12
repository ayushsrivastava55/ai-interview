export interface Resume {
  id: string;
  fileName: string;
  rawText: string;
  extractedData: ResumeExtractedData | null;
  createdAt: string;
}

export interface ResumeExtractedData {
  name: string;
  skills: string[];
  experience: ResumeExperience[];
  education: ResumeEducation[];
  summary: string;
}

export interface ResumeExperience {
  title: string;
  company: string;
  duration: string;
  highlights: string[];
}

export interface ResumeEducation {
  degree: string;
  institution: string;
  year: string;
}
