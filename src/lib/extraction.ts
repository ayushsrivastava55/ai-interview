import { openai, AI_MODEL } from "@/lib/openai";
import type { ResumeExtractedData } from "@/types/resume";
import type { JDExtractedData } from "@/types/job-description";

export async function extractResumeData(
  rawText: string
): Promise<ResumeExtractedData> {
  const completion = await openai.chat.completions.create({
    model: AI_MODEL,
    messages: [
      {
        role: "system",
        content: `You are a resume parser. Extract structured data from the resume text provided. Return a JSON object with this exact structure:
{
  "name": "candidate's full name",
  "skills": ["skill1", "skill2", ...],
  "experience": [
    {
      "title": "job title",
      "company": "company name",
      "duration": "e.g. Jan 2020 - Present",
      "highlights": ["key achievement 1", "key achievement 2"]
    }
  ],
  "education": [
    {
      "degree": "degree name",
      "institution": "school name",
      "year": "graduation year or range"
    }
  ],
  "summary": "2-3 sentence professional summary of the candidate"
}

Return ONLY valid JSON, no markdown.`,
      },
      {
        role: "user",
        content: rawText,
      },
    ],
    max_completion_tokens: 2048,
    response_format: { type: "json_object" },
  });

  const text = completion.choices[0]?.message?.content || "{}";
  return JSON.parse(text) as ResumeExtractedData;
}

export async function extractJDData(
  description: string
): Promise<JDExtractedData> {
  const completion = await openai.chat.completions.create({
    model: AI_MODEL,
    messages: [
      {
        role: "system",
        content: `You are a job description parser. Extract structured data from the job description text provided. Return a JSON object with this exact structure:
{
  "roleSummary": "1-2 sentence summary of the role",
  "keyResponsibilities": ["responsibility 1", "responsibility 2", ...],
  "requiredQualifications": ["qualification 1", "qualification 2", ...],
  "techStack": ["technology 1", "technology 2", ...]
}

Return ONLY valid JSON, no markdown.`,
      },
      {
        role: "user",
        content: description,
      },
    ],
    max_completion_tokens: 2048,
    response_format: { type: "json_object" },
  });

  const text = completion.choices[0]?.message?.content || "{}";
  return JSON.parse(text) as JDExtractedData;
}
