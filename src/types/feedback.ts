export interface CategoryScore {
  category: string;
  score: number;
  feedback: string;
}

export interface Feedback {
  id: string;
  interviewId: string;
  overallScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  categoryScores: CategoryScore[];
  detailedFeedback: string;
}
