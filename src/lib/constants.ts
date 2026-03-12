export const INTERVIEW_TYPES = [
  { value: "technical", label: "Technical Interview", description: "Coding problems, system design, and technical concepts" },
  { value: "behavioral", label: "Behavioral Interview", description: "STAR method questions about experience and soft skills" },
] as const;

export const ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Scientist",
  "Machine Learning Engineer",
  "DevOps Engineer",
  "Mobile Developer",
  "Product Manager",
  "Software Architect",
  "QA Engineer",
] as const;

export const LEVELS = [
  { value: "junior", label: "Junior", description: "0-2 years experience" },
  { value: "mid", label: "Mid-Level", description: "2-5 years experience" },
  { value: "senior", label: "Senior", description: "5+ years experience" },
  { value: "lead", label: "Lead / Staff", description: "8+ years experience" },
] as const;

export const TECHNICAL_TOPICS = [
  "Data Structures & Algorithms",
  "System Design",
  "JavaScript / TypeScript",
  "React",
  "Node.js",
  "Python",
  "SQL & Databases",
  "API Design",
  "Cloud & Infrastructure",
  "Testing",
] as const;

export const BEHAVIORAL_TOPICS = [
  "Leadership",
  "Teamwork & Collaboration",
  "Conflict Resolution",
  "Problem Solving",
  "Communication",
  "Time Management",
  "Adaptability",
  "Project Management",
  "Career Goals",
  "Work Ethics",
] as const;

export const FEEDBACK_CATEGORIES = {
  technical: [
    "Problem Solving",
    "Code Quality",
    "Technical Knowledge",
    "Communication",
    "Edge Cases",
  ],
  behavioral: [
    "STAR Method",
    "Specificity",
    "Self-Awareness",
    "Communication",
    "Relevance",
  ],
} as const;
