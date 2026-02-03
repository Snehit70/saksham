export interface InterviewContext {
  resumeText: string;
  previousQuestions: {
    question: string;
    answer: string;
    category: string;
  }[];
  currentCategory: string;
  questionCount: number;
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

export function generateQuestionPrompt(context: InterviewContext): string {
  const { resumeText, previousQuestions, currentCategory, questionCount } = context;

  const history = previousQuestions
    .map((q, i) => `Q${i + 1} (${q.category}): ${q.question}\nA: ${q.answer}`)
    .join("\n\n");

  return `${SYSTEM_PROMPT}

RESUME CONTEXT:
${resumeText.slice(0, 3000)}... (truncated)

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
