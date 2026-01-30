import { describe, it, expect } from 'vitest';
import { generateQuestionPrompt, generateFeedbackPrompt, InterviewContext } from '@/lib/prompts';

describe('Prompt Engineering', () => {
  const mockContext: InterviewContext = {
    resumeText: "Experienced React Developer with 5 years exp...",
    previousQuestions: [
      { question: "Tell me about yourself", answer: "I am a dev...", category: "intro" }
    ],
    currentCategory: "technical",
    questionCount: 1,
  };

  it('generates question prompt with context', () => {
    const prompt = generateQuestionPrompt(mockContext);
    expect(prompt).toContain("RESUME CONTEXT");
    expect(prompt).toContain("React Developer");
    expect(prompt).toContain("Category: technical");
  });

  it('generates feedback prompt with history', () => {
    const prompt = generateFeedbackPrompt(mockContext);
    expect(prompt).toContain("INTERVIEW TRANSCRIPT");
    expect(prompt).toContain("Tell me about yourself");
    expect(prompt).toContain("Format response as JSON");
  });
});
