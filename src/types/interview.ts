export type InterviewType = "technical" | "behavioral";
export type InterviewStatus = "in_progress" | "completed";
export type InterviewLevel = "junior" | "mid" | "senior" | "lead";
export type MessageRole = "assistant" | "user";

export interface Interview {
  id: string;
  type: InterviewType;
  role: string;
  level: string;
  topics: string[];
  status: InterviewStatus;
  startedAt: string;
  completedAt: string | null;
  durationSeconds: number | null;
  messages: Message[];
}

export interface Message {
  id: string;
  interviewId: string;
  role: MessageRole;
  content: string;
  timestamp: string;
}

export interface InterviewConfig {
  type: InterviewType;
  role: string;
  level: InterviewLevel;
  topics: string[];
  jobDescriptionId?: string;
  resumeId?: string;
}
