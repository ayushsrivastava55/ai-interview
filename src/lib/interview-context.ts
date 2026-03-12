import { prisma } from "@/lib/prisma";
import type { JDContext, ResumeContext } from "@/lib/prompts";

export async function loadInterviewContexts(
  jobDescriptionId?: string | null,
  resumeId?: string | null
): Promise<{ jdContext?: JDContext; resumeContext?: ResumeContext }> {
  let jdContext: JDContext | undefined;
  let resumeContext: ResumeContext | undefined;

  if (jobDescriptionId) {
    const jd = await prisma.jobDescription.findUnique({
      where: { id: jobDescriptionId },
    });
    if (jd) {
      jdContext = {
        title: jd.title,
        company: jd.company,
        description: jd.description,
        extractedData: jd.extractedData ? JSON.parse(jd.extractedData) : null,
      };
    }
  }

  if (resumeId) {
    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
    });
    if (resume) {
      resumeContext = {
        extractedData: resume.extractedData
          ? JSON.parse(resume.extractedData)
          : null,
      };
    }
  }

  return { jdContext, resumeContext };
}
