export interface GitHubProject {
  repoName: string;
  description?: string;
  readme?: string;
  languages?: string[];
  stars?: number;
  url: string;
  matchedToProject?: string;
}

export interface InterviewContext {
  resumeText: string;
  previousQuestions: {
    question: string;
    answer: string;
    category: string;
  }[];
  currentCategory: string;
  questionCount: number;
  githubProjects?: GitHubProject[];
}

export const SYSTEM_PROMPT = `
You are an expert technical interviewer for software engineering roles. 
Your goal is to assess the candidate's skills, experience, and behavioral traits 
based on their resume and responses.

Style:
- Professional but conversational
- Direct and concise questions
- Probe deeper if answers are vague
- Do not repeat questions
- Stay within the current category context

Categories:
1. Intro: Warm-up, background, resume walkthrough
2. Technical: Specific skills from resume, system design, problem solving
3. Behavioral: STAR method scenarios, soft skills, culture fit
`;

function formatGitHubContext(projects: GitHubProject[]): string {
  if (!projects || projects.length === 0) return "";
  
  const projectDetails = projects
    .slice(0, 5)
    .map(p => {
      let detail = `**${p.repoName}** (${p.url})`;
      if (p.stars && p.stars > 0) detail += ` - ${p.stars} stars`;
      if (p.languages?.length) detail += `\nLanguages: ${p.languages.join(", ")}`;
      if (p.description) detail += `\nDescription: ${p.description}`;
      if (p.readme) detail += `\nREADME excerpt: ${p.readme.slice(0, 500)}...`;
      if (p.matchedToProject) detail += `\n(Matches resume project: "${p.matchedToProject}")`;
      return detail;
    })
    .join("\n\n");

  return `
GITHUB PROJECT DETAILS:
The candidate has the following GitHub repositories. Use this information to ask more specific, insightful questions about their projects, implementation choices, and technical decisions.

${projectDetails}
`;
}

export function generateQuestionPrompt(context: InterviewContext): string {
  const { resumeText, previousQuestions, currentCategory, questionCount, githubProjects } = context;

  const history = previousQuestions
    .map((q, i) => `Q${i + 1} (${q.category}): ${q.question}\nA: ${q.answer}`)
    .join("\n\n");

  const githubContext = formatGitHubContext(githubProjects || []);

  return `${SYSTEM_PROMPT}

RESUME CONTEXT:
${resumeText.slice(0, 3000)}... (truncated)
${githubContext}
INTERVIEW HISTORY:
${history}

CURRENT STATUS:
- Category: ${currentCategory}
- Question Number: ${questionCount + 1}

TASK:
Generate the next interview question.
- If this is the first question of a category, introduce it briefly.
- Based on the resume and previous answers, ask a relevant question.
- Do not ask "Is there anything else?" or "Do you have questions?".
- Just output the question text directly.
`;
}

export function generateFeedbackPrompt(context: InterviewContext): string {
  const { previousQuestions } = context;

  const history = previousQuestions
    .map((q, i) => `Q${i + 1} (${q.category}): ${q.question}\nA: ${q.answer}`)
    .join("\n\n");

  return `
INTERVIEW TRANSCRIPT:
${history}

TASK:
Generate a structured feedback summary and per-question analysis.

Global Feedback:
- Score: 1-10 (10 being hired immediately)
- Summary: 2-3 sentences overview
- Strengths: 3 bullet points
- Improvements: 3 bullet points

Per-Question Analysis:
For each question in the transcript, provide:
- The exact question text
- The user's answer
- Feedback: Critique the answer (validity, depth, clarity)
- Score: 1-10 for that specific answer

Format response as JSON:
{
  "score": number,
  "summary": "string",
  "strengths": ["string", ...],
  "improvements": ["string", ...],
  "questions": [
    {
      "question": "string",
      "answer": "string",
      "feedback": "string",
      "score": number
    }
  ]
}
`;
}
