export const PROMPT_CONFIG = {
  maxResumeLength: 5000,
  categories: {
    intro: {
      description: "Warm-up and background",
      focus: ["Introduction", "Resume walkthrough", "Career goals"],
    },
    technical: {
      description: "Hard skills and problem solving",
      focus: ["Language proficiency", "System design", "Technical challenges", "Code quality"],
    },
    behavioral: {
      description: "Soft skills and culture fit",
      focus: ["Conflict resolution", "Leadership", "Teamwork", "Adaptability"],
    },
  },
  limits: {
    maxHistoryQuestions: 10,
  },
};
